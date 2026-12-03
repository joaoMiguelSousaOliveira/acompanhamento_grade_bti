import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { createReadStream } from 'node:fs';
import { parse } from 'csv-parse';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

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
  nome: string;
  ch_total: string;
  modalidade: string;
  equivalencia: string;
  pre_requisito: string;
  co_requisito: string;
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

function parseRelationField(raw: string): string[][] {
  const cleaned = raw.trim();
  if (!cleaned) return [];

  const grupos = cleaned.split('OU').map(g => g.trim());
  return grupos.map(grupo => {
    const codigos = grupo.split('E').map(c => cleanCode(c)).filter(c => c);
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
  const rows = await readCsv(join(__dirname, '../../../seed/estruturas-curriculares.csv')) as EstruturaRow[];
  console.log(`   Total de linhas: ${rows.length}`);

  const data = rows.map(row => {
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
      nomeMatriz: nomeMatriz || `Estrutura ${row.id_curriculo}`,
      semestreConclusaoIdeal,
      anoEntradaVigor,
      chTotalMinima,
      chOptativasMinima,
      idCurso,
      nomeCurso,
    };
  });

  console.log('💾 Inserindo estruturas curriculares...');
  await prisma.estruturaCurricular.createMany({ data, skipDuplicates: true });
  console.log(`✅ Estruturas curriculares inseridas: ${data.length}`);
}

async function seedComponentes() {
  console.log('📥 Lendo CSVs...');
  const [presenciais, ead] = await Promise.all([
    readCsv(join(__dirname, '../../../seed/componentes-curriculares-presenciais.csv')) as Promise<ComponenteRow[]>,
    readCsv(join(__dirname, '../../../seed/componentes-curriculares-ead.csv')) as Promise<ComponenteRow[]>,
  ]);

  const allRows = [...presenciais, ...ead];
  console.log(`   Total de linhas: ${allRows.length}`);

  console.log('🔧 Preparando dados...');
  const componentesData = allRows.map(row => ({
    idComponente: BigInt(row.id_componente),
    codigo: row.codigo.trim().slice(0, 10),
    nome: row.nome.trim().slice(0, 120),
    chTotal: parseChTotal(row.ch_total),
    modalidade: parseModalidade(row.modalidade),
    ativo: true,
  }));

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
  return allRows;
}

function buildCodigoMap(rows: ComponenteRow[]): Map<string, bigint> {
  const map = new Map<string, bigint>();
  for (const row of rows) {
    const codigo = row.codigo.trim();
    const id = BigInt(row.id_componente);
    if (!map.has(codigo)) {
      map.set(codigo, id);
    }
  }
  return map;
}

async function seedPreRequisitos(codigoMap: Map<string, bigint>, rows: ComponenteRow[]) {
  console.log('🔗 Inserindo pré-requisitos...');
  let count = 0;
  const batch: Array<{ idComponente: bigint; idExigido: bigint; grupoAlternativa: number }> = [];

  for (const row of rows) {
    const idComponente = BigInt(row.id_componente);
    const grupos = parseRelationField(row.pre_requisito);

    for (let g = 0; g < grupos.length; g++) {
      const grupoAlternativa = g + 1;
      for (const codigoExigido of grupos[g]) {
        const idExigido = codigoMap.get(codigoExigido);
        if (idExigido && idExigido !== idComponente) {
          batch.push({ idComponente, idExigido, grupoAlternativa });
          count++;
        }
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
    const grupos = parseRelationField(row.equivalencia);

    for (let g = 0; g < grupos.length; g++) {
      const grupoAlternativa = g + 1;
      for (const codigoEquiv of grupos[g]) {
        const idEquivalente = codigoMap.get(codigoEquiv);
        if (idEquivalente && idEquivalente !== idComponente) {
          batch.push({ idComponente, idEquivalente, grupoAlternativa });
          count++;
        }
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

async function seedCoRequisitos(codigoMap: Map<string, bigint>, rows: ComponenteRow[]) {
  console.log('🤝 Inserindo co-requisitos...');
  let count = 0;
  const batch: Array<{ idComponente: bigint; idExigido: bigint; grupoAlternativa: number }> = [];

  for (const row of rows) {
    const idComponente = BigInt(row.id_componente);
    const grupos = parseRelationField(row.co_requisito);

    for (let g = 0; g < grupos.length; g++) {
      const grupoAlternativa = g + 1;
      for (const codigoCo of grupos[g]) {
        const idCo = codigoMap.get(codigoCo);
        if (idCo && idCo !== idComponente) {
          batch.push({ idComponente, idExigido: idCo, grupoAlternativa });
          count++;
        }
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
  console.log(`✅ Co-requisitos inseridos (na tabela pre_requisito): ${count}`);
}

async function main() {
  try {
    await seedEstruturas();
    const allRows = await seedComponentes();

    const codigoMap = buildCodigoMap(allRows);
    console.log(`🗺️ Mapa código → id: ${codigoMap.size} entradas`);

    await seedPreRequisitos(codigoMap, allRows);
    await seedEquivalencias(codigoMap, allRows);
    await seedCoRequisitos(codigoMap, allRows);

    console.log('🎉 Seed completo!');
  } catch (e) {
    console.error('❌ Erro no seed:', e);
    throw e;
  } finally {
    await prisma.$disconnect();
  }
}

main();