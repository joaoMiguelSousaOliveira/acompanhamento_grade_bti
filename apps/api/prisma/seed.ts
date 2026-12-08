import { PrismaPg } from '@prisma/adapter-pg';
import { parse } from 'csv-parse';
import 'dotenv/config';
import { createReadStream } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Pool } from 'pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL não definido no .env');
}
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const BATCH_SIZE = 5000;

interface ComponenteRow {
  id_componente: string;
  codigo: string;
  nivel: string;
  nome: string;
  ch_total: string;
  modalidade: string;
  equivalencia: string;
  pre_requisito: string;
  co_requisito: string;
}

interface EstruturaComponenteRow {
  id_curriculo_componente: string;
  id_curriculo: string;
  id_componente_curricular: string;
  semestre_oferta: string;
  tipo_vinculo_componente: string;
  nivel_ensino: string;
}

function parseModalidade(raw: string): 'PRESENCIAL' | 'EAD' {
  const m = raw.trim().toLowerCase();
  if (m === 'presencial') return 'PRESENCIAL';
  if (m === 'a distância' || m === 'ead' || m === 'a distancia') return 'EAD';
  return 'PRESENCIAL';
}

function parseChTotal(raw: string): number {
  const n = parseInt(raw.trim(), 10);
  return isNaN(n) ? 0 : n;
}

function cleanCode(raw: string): string {
  return raw.trim().replace(/[()]/g, '').trim();
}

// o CSV traz 'OBRIGATÓRIO' com acento; o banco usa 'OBRIGATORIO'
function semAcento(texto: string): string {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function parseRelationField(raw: string): string[][] {
  const cleaned = raw.trim();
  if (!cleaned) return [];

  const grupos = cleaned.split(/\s+OU\s+/).map(g => g.trim());
  return grupos.map(grupo => {
    const codigos = grupo.split(/\s+E\s+/).map(c => cleanCode(c)).filter(c => c);
    return codigos;
  });
}

async function readCsv(filePath: string): Promise<Record<string, string>[]> {
  return new Promise((resolve, reject) => {
    const rows: Record<string, string>[] = [];
    createReadStream(filePath)
      .pipe(parse({ delimiter: ';', columns: true, trim: true, skip_empty_lines: true }))
      .on('data', (row: Record<string, string>) => rows.push(row))
      .on('end', () => resolve(rows))
      .on('error', reject);
  });
}

interface EstruturaRow {
  id_curriculo: string;
  codigo: string;
  nome_matriz: string;
  semestre_conclusao_ideal: string;
  ano_entrada_vigor: string;
  ch_total_minima: string;
  ch_optativas_minima: string;
  id_curso: string;
  nome_curso: string;
}

async function seedEstruturas() {
  console.log('📥 Lendo estruturas curriculares...');
  const rows = await readCsv(join(__dirname, '../../../seed/estruturas-curriculares.csv')) as unknown as EstruturaRow[];
  console.log(`   Total de linhas: ${rows.length}`);

  const data = rows
    .map(row => {
      const nomeMatriz = row.nome_matriz.trim();
      const chTotalMinima = parseInt(row.ch_total_minima, 10) || 0;
      const chOptativasMinima = parseInt(row.ch_optativas_minima, 10) || 0;
      const semestreConclusaoIdeal = row.semestre_conclusao_ideal ? parseInt(row.semestre_conclusao_ideal, 10) : null;
      const anoEntradaVigor = row.ano_entrada_vigor ? parseInt(row.ano_entrada_vigor, 10) : null;
      const idCurso = row.id_curso.trim() ? BigInt(row.id_curso.trim()) : null;
      const nomeCurso = row.nome_curso.trim() || null;
      
      return {
        idEstrutura: BigInt(row.id_curriculo),
        codigo: row.codigo.trim().slice(0, 10),
        nomeMatriz,
        semestreConclusaoIdeal,
        anoEntradaVigor,
        chTotalMinima,
        chOptativasMinima,
        idCurso,
        nomeCurso,
      };
    })
    // linhas sem nome da matriz ou com carga horária zero são rejeitadas (relatório 4.3)
    .filter(row => row.chTotalMinima > 0 && row.nomeMatriz !== '');

  console.log(`   Válidas (ch_total_minima > 0): ${data.length}`);
  
  console.log('💾 Inserindo estruturas curriculares...');
  await prisma.estruturaCurricular.createMany({ data, skipDuplicates: true });
  console.log(`✅ Estruturas curriculares inseridas: ${data.length}`);
}

async function seedComponentes() {
  console.log('📥 Lendo CSVs...');
  const [presenciais, ead] = await Promise.all([
    readCsv(join(__dirname, '../../../seed/componentes-curriculares-presenciais.csv')) as unknown as ComponenteRow[],
    readCsv(join(__dirname, '../../../seed/componentes-curriculares-ead.csv')) as unknown as ComponenteRow[],
  ]);

  // só graduação (nivel = G): fora dela o mesmo código se repete em
  // outros níveis e o pré-requisito poderia apontar para o componente errado
  const todas = [...presenciais, ...ead];
  const allRows = todas.filter(row => row.nivel?.trim() === 'G');
  console.log(`   Total de linhas: ${todas.length} (graduação: ${allRows.length})`);

  console.log('🔧 Preparando dados...');
  const componentesData = allRows
    .map(row => ({
      idComponente: BigInt(row.id_componente),
      codigo: row.codigo.trim().slice(0, 10),
      nome: row.nome.trim().slice(0, 120),
      chTotal: parseChTotal(row.ch_total),
      modalidade: parseModalidade(row.modalidade),
      ativo: true,
    }))
    .filter(row => row.chTotal > 0 && row.nome.length >= 3); // CHECKs de ch_total e nome

  console.log(`   Válidos (ch_total > 0): ${componentesData.length}`);

  console.log('💾 Inserindo componentes (batches)...');
  for (let i = 0; i < componentesData.length; i += BATCH_SIZE) {
    const batch = componentesData.slice(i, i + BATCH_SIZE);
    await prisma.componente.createMany({
      data: batch,
      skipDuplicates: true,
    });
    console.log(`   Inseridos ${Math.min(i + BATCH_SIZE, componentesData.length)}/${componentesData.length}`);
  }
  console.log('✅ Componentes inseridos');
  // Build set of actually inserted component IDs for FK validation
  const insertedComponentIds = new Set(componentesData.map(r => r.idComponente));
  return { allRows, insertedComponentIds };
}

async function seedEstruturaComponente(componentIds: Set<bigint>, estruturaIds: Set<bigint>) {
  console.log('📥 Lendo relacionamentos estrutura-componente (graduação)...');
  const rows = await readCsv(join(__dirname, '../../../seed/curriculo-componente-graduacao.csv')) as unknown as EstruturaComponenteRow[];
  console.log(`   Total de linhas: ${rows.length}`);

  // Filtrar só GRADUAÇÃO e onde ambos os IDs existem no nosso banco
  const validRows = rows.filter(row => {
    const nivel = row.nivel_ensino?.trim();
    const idEstrutura = BigInt(row.id_curriculo);
    const idComponente = BigInt(row.id_componente_curricular);
    const semestreOferta = parseInt(row.semestre_oferta, 10);
    const tipoVinculo = semAcento(row.tipo_vinculo_componente?.trim().toUpperCase() ?? '');

    return nivel === 'GRADUAÇÃO'
      && estruturaIds.has(idEstrutura)
      && componentIds.has(idComponente)
      && !isNaN(semestreOferta)
      && semestreOferta >= 0
      && (tipoVinculo === 'OBRIGATORIO' || tipoVinculo === 'OPTATIVO');
  });

  console.log(`   Válidas (graduação + IDs existentes): ${validRows.length}`);

  const data = validRows.map(row => ({
    idEstrutura: BigInt(row.id_curriculo),
    idComponente: BigInt(row.id_componente_curricular),
    semestreOferta: parseInt(row.semestre_oferta, 10),
    tipoVinculo: semAcento(row.tipo_vinculo_componente.trim().toUpperCase()),
  }));

  console.log('💾 Inserindo estrutura_componente (batches)...');
  let inserted = 0;
  for (let i = 0; i < data.length; i += BATCH_SIZE) {
    const batch = data.slice(i, i + BATCH_SIZE);
    await prisma.estruturaComponente.createMany({
      data: batch,
      skipDuplicates: true,
    });
    inserted += batch.length;
    console.log(`   Inseridos ${Math.min(i + BATCH_SIZE, data.length)}/${data.length}`);
  }
  console.log(`✅ Estrutura-Componente inseridos: ${inserted}`);
}

function buildCodigoMap(rows: ComponenteRow[], insertedComponentIds: Set<bigint>): Map<string, bigint> {
  const map = new Map<string, bigint>();
  for (const row of rows) {
    const id = BigInt(row.id_componente);
    if (!insertedComponentIds.has(id)) continue; // só componentes efetivamente inseridos
    const codigo = row.codigo.trim();
    if (!map.has(codigo)) {
      map.set(codigo, id);
    }
  }
  return map;
}

let gruposDescartados = 0;

// Converte a expressão em grupos de ids. Se algum código do grupo não existir
// (ou for o próprio componente), descarta o GRUPO inteiro: ignorar só o termo
// faria a F04 liberar o componente indevidamente (relatório 4.3b).
function resolverGrupos(raw: string, codigoMap: Map<string, bigint>, idComponente: bigint): bigint[][] {
  const resolvidos: bigint[][] = [];
  for (const grupo of parseRelationField(raw)) {
    const ids = grupo.map(codigo => codigoMap.get(codigo));
    if (ids.length === 0 || ids.some(id => id === undefined || id === idComponente)) {
      gruposDescartados++;
      continue;
    }
    resolvidos.push(ids as bigint[]);
  }
  return resolvidos;
}

async function seedPreRequisitos(codigoMap: Map<string, bigint>, rows: ComponenteRow[]) {
  console.log('🔗 Inserindo pré-requisitos...');
  let count = 0;
  const batch: Array<{ idComponente: bigint; idExigido: bigint; grupoAlternativa: number }> = [];

  for (const row of rows) {
    const idComponente = BigInt(row.id_componente);
    const grupos = resolverGrupos(row.pre_requisito, codigoMap, idComponente);

    for (let g = 0; g < grupos.length; g++) {
      const grupoAlternativa = g + 1;
      for (const idExigido of grupos[g]) {
        batch.push({ idComponente, idExigido, grupoAlternativa });
        count++;
      }
    }

    if (batch.length >= BATCH_SIZE) {
      await prisma.preRequisito.createMany({ data: batch, skipDuplicates: true });
      batch.length = 0;
    }
  }

  if (batch.length > 0) {
    await prisma.preRequisito.createMany({ data: batch, skipDuplicates: true });
  }
  console.log(`✅ Pré-requisitos inseridos: ${count}`);
}

async function seedEquivalencias(codigoMap: Map<string, bigint>, rows: ComponenteRow[]) {
  console.log('🔄 Inserindo equivalências...');
  let count = 0;
  const batch: Array<{ idComponente: bigint; idEquivalente: bigint; grupoAlternativa: number }> = [];

  for (const row of rows) {
    const idComponente = BigInt(row.id_componente);
    const grupos = resolverGrupos(row.equivalencia, codigoMap, idComponente);

    for (let g = 0; g < grupos.length; g++) {
      const grupoAlternativa = g + 1;
      for (const idEquivalente of grupos[g]) {
        batch.push({ idComponente, idEquivalente, grupoAlternativa });
        count++;
      }
    }

    if (batch.length >= BATCH_SIZE) {
      await prisma.equivalencia.createMany({ data: batch, skipDuplicates: true });
      batch.length = 0;
    }
  }

  if (batch.length > 0) {
    await prisma.equivalencia.createMany({ data: batch, skipDuplicates: true });
  }
  console.log(`✅ Equivalências inseridas: ${count}`);
}

async function main() {
  try {
    await seedEstruturas();
    const { allRows, insertedComponentIds } = await seedComponentes();

    // Build sets of valid IDs for filtering
    const componentIds = insertedComponentIds;
    const estruturaRows = await readCsv(join(__dirname, '../../../seed/estruturas-curriculares.csv')) as unknown as EstruturaRow[];
    const estruturaIds = new Set(estruturaRows.map(r => BigInt(r.id_curriculo)));

    await seedEstruturaComponente(componentIds, estruturaIds);

    // Filtrar allRows para só componentes efetivamente inseridos (para pre_req/equivalencia)
    const insertedRows = allRows.filter(r => insertedComponentIds.has(BigInt(r.id_componente)));

    const codigoMap = buildCodigoMap(allRows, insertedComponentIds);
    console.log(`🗺️ Mapa código → id: ${codigoMap.size} entradas`);

    await seedPreRequisitos(codigoMap, insertedRows);
    await seedEquivalencias(codigoMap, insertedRows);
    // co-requisitos ficam fora do escopo (relatório 2.1d)
    console.log(`⚠️ Grupos descartados por código inexistente: ${gruposDescartados}`);

    console.log('🎉 Seed completo!');
  } catch (e) {
    console.error('❌ Erro no seed:', e);
    throw e;
  } finally {
    await prisma.$disconnect();
  }
}

main();