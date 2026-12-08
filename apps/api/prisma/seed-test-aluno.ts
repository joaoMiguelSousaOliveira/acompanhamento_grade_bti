import { PrismaPg } from '@prisma/adapter-pg';
import 'dotenv/config';
import { Pool } from 'pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL não definido no .env');
}
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// Dados de um aluno de teste realista (BTI/UFRN)
const ALUNO_TESTE = {
  matricula: '20240038645', // 11 dígitos
  nome: 'João Miguel Silva',
  email: 'joao.miguel@ufrn.br',
  idEstrutura: 133804382n, // uma estrutura existente
};

// Componentes obrigatórios típicos do BTI para marcar como concluídos
// (códigos reais do banco - ajustar conforme necessário)
const COMPONENTES_CONCLUIDOS = [
  { codigo: 'IMD0401', semestre: '2024.1' }, // Introdução à Computação
  { codigo: 'IMD0028', semestre: '2024.1' }, // Cálculo I
  { codigo: 'IMD0030', semestre: '2024.1' }, // Álgebra Linear
  { codigo: 'IMD0402', semestre: '2024.2' }, // Programação I
  { codigo: 'IMD0403', semestre: '2024.2' }, // Lógica para Computação
  { codigo: 'IMD0404', semestre: '2024.2' }, // Arquitetura de Computadores
  { codigo: 'IMD0405', semestre: '2025.1' }, // Programação II
  { codigo: 'IMD0406', semestre: '2025.1' }, // Estrutura de Dados
  { codigo: 'IMD0407', semestre: '2025.1' }, // Banco de Dados I
];

async function main() {
  try {
    console.log('🔍 Verificando estrutura...');
    const estrutura = await prisma.estruturaCurricular.findUnique({
      where: { idEstrutura: ALUNO_TESTE.idEstrutura },
    });
    if (!estrutura) {
      throw new Error(`Estrutura ${ALUNO_TESTE.idEstrutura} não encontrada`);
    }
    console.log(`   Estrutura: ${estrutura.nomeMatriz} (${estrutura.codigo})`);

    console.log('🔍 Buscando IDs dos componentes pelo código...');
    const componentes = await prisma.componente.findMany({
      where: { codigo: { in: COMPONENTES_CONCLUIDOS.map(c => c.codigo) } },
      select: { idComponente: true, codigo: true, nome: true },
    });
    console.log(`   Encontrados: ${componentes.length}/${COMPONENTES_CONCLUIDOS.length}`);

    const codigoParaId = new Map(componentes.map(c => [c.codigo, c.idComponente]));
    const naoEncontrados = COMPONENTES_CONCLUIDOS.filter(c => !codigoParaId.has(c.codigo));
    if (naoEncontrados.length > 0) {
      console.log(`   ⚠️ Não encontrados: ${naoEncontrados.map(c => c.codigo).join(', ')}`);
    }

    console.log('👤 Criando/atualizando aluno de teste...');
    await prisma.aluno.upsert({
      where: { matricula: ALUNO_TESTE.matricula },
      update: {
        nome: ALUNO_TESTE.nome,
        email: ALUNO_TESTE.email,
        idEstrutura: ALUNO_TESTE.idEstrutura,
      },
      create: ALUNO_TESTE,
    });
    console.log(`   Aluno: ${ALUNO_TESTE.nome} (${ALUNO_TESTE.matricula})`);

    console.log('📝 Registrando conclusões...');
    let inseridas = 0;
    for (const comp of COMPONENTES_CONCLUIDOS) {
      const idComponente = codigoParaId.get(comp.codigo);
      if (!idComponente) continue;

      await prisma.concluiu.upsert({
        where: {
          matricula_idComponente: {
            matricula: ALUNO_TESTE.matricula,
            idComponente,
          },
        },
        update: { semestreConclusao: comp.semestre },
        create: {
          matricula: ALUNO_TESTE.matricula,
          idComponente,
          semestreConclusao: comp.semestre,
        },
      });
      inseridas++;
    }
    console.log(`   Conclusões inseridas: ${inseridas}`);

    console.log('📋 Iniciando acompanhamento da estrutura...');
    await prisma.acompanha.upsert({
      where: {
        matricula_idEstrutura_dataInicio: {
          matricula: ALUNO_TESTE.matricula,
          idEstrutura: ALUNO_TESTE.idEstrutura,
          dataInicio: new Date('2024-01-01'),
        },
      },
      update: {},
      create: {
        matricula: ALUNO_TESTE.matricula,
        idEstrutura: ALUNO_TESTE.idEstrutura,
        dataInicio: new Date('2024-01-01'),
      },
    });
    console.log('   Acompanhamento registrado');

    console.log('✅ Seed de teste concluído!');
    console.log(`   Matrícula para testar: ${ALUNO_TESTE.matricula}`);
  } catch (e) {
    console.error('❌ Erro:', e);
    throw e;
  } finally {
    await prisma.$disconnect();
  }
}

main();