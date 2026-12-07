import { Injectable, Logger } from '@nestjs/common';
import { PrismaClient } from '../../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { PdfExtractorService } from './pdf-extractor.service.js';
import { RecomendacaoService } from './recomendacao.service.js';
import { AlunoService } from '../../aluno/aluno.service.js';
import { ComponenteMatch } from '../interfaces/historico-parsed.interface.js';
import { RecomendacaoResponseDto, EstruturaRecomendadaDto } from '../dto/historico-response.dto.js';

@Injectable()
export class HistoricoService {
  private readonly logger = new Logger(HistoricoService.name);
  private prisma: PrismaClient;

  constructor(
    private readonly pdfExtractor: PdfExtractorService,
    private readonly recomendacaoService: RecomendacaoService,
    private readonly alunoService: AlunoService,
  ) {
    const connectionString = process.env.DATABASE_URL;
    const pool = new Pool({ connectionString });
    const adapter = new PrismaPg(pool);
    this.prisma = new PrismaClient({ adapter });
  }

  async processarHistorico(pdfBuffer: Buffer): Promise<RecomendacaoResponseDto> {
    // 1. Extrai dados do PDF
    this.logger.log('Extraindo texto do PDF...');
    const parsed = await this.pdfExtractor.extractFromBuffer(pdfBuffer);
    this.logger.log(`PDF parseado: ${parsed.nome} (${parsed.matricula}) - ${parsed.componentes.length} componentes`);

    // 2. Match componentes com banco
    this.logger.log('Fazendo match com componentes do banco...');
    const matches = await this.pdfExtractor.matchComponentesWithBanco(
      parsed,
      this.buscarComponentePorCodigo.bind(this)
    );

    const matchesValidos = matches.filter((m): m is ComponenteMatch & { componenteBanco: NonNullable<ComponenteMatch['componenteBanco']> } => m.match);
    const componentesNaoEncontrados = matches
      .filter(m => !m.match)
      .map(m => m.componenteHistorico.codigo);

    this.logger.log(`${matchesValidos.length} componentes encontrados, ${componentesNaoEncontrados.length} não encontrados`);

    // 3. Filtra apenas concluídos (APR, APRN, DISP, TRANS, INCORP, CUMP)
    const concluidos = this.pdfExtractor.filtrarConcluidos(matches);
    const componentesIgnorados = this.pdfExtractor.getComponentesIgnorados(matches);

    this.logger.log(`${concluidos.length} componentes concluídos com aproveitamento`);

    // 4. Prepara dados para recomendação (idComponente + chTotal)
    const componentesParaRecomendacao = concluidos.map(m => ({
      idComponente: m.componenteBanco!.idComponente,
      chTotal: m.componenteBanco!.chTotal,
    }));

    // 4b. Resolve estrutura pelo código do currículo do PDF
    let idEstrutura: bigint = 0n;
    if (parsed.curriculoCodigo !== '00') {
      const estrutura = await this.recomendacaoService.buscarEstruturaPorCodigo(parsed.curriculoCodigo);
      if (estrutura) idEstrutura = estrutura.idEstrutura;
    }

    // 5. Upsert Aluno (cria ou atualiza)
    const aluno = await this.alunoService.upsertAluno({
      matricula: parsed.matricula,
      nome: parsed.nome,
      email: parsed.email ?? `${parsed.matricula}@ufrn.br`,
      idEstrutura,
    });
    this.logger.log(`Aluno ${aluno.matricula} upsertado`);

    // 6. Cria registros Concluiu (bulk, skip duplicados)
    await this.alunoService.createConcluiuBulk(aluno.matricula, concluidos.map((m: ComponenteMatch) => ({
      idComponente: m.componenteBanco!.idComponente,
      semestreConclusao: m.componenteHistorico.semestre,
    })));
    this.logger.log('Registros Concluidos criados');

    // 7. Calcula recomendação
    const { principal, alternativas } = await this.recomendacaoService.calcularRecomendacao(
      aluno.matricula,
      componentesParaRecomendacao
    );

    // 8. Atualiza Aluno com estrutura recomendada
    await this.prisma.aluno.update({
      where: { matricula: aluno.matricula },
      data: { idEstrutura: BigInt(principal.idEstrutura) },
    });

    // 9. Cria/atualiza Acompanha
    await this.criarAcompanha(aluno.matricula, BigInt(principal.idEstrutura));
    this.logger.log('Acompanha criado/atualizado');

    // 10. Retorna resposta (converte BigInt para string para serialização JSON)
    return {
      aluno: { matricula: aluno.matricula, nome: aluno.nome, email: aluno.email },
      recomendacaoPrincipal: {
        ...principal,
        idEstrutura: principal.idEstrutura.toString(),
      },
      alternativas: alternativas.map(a => ({
        ...a,
        idEstrutura: a.idEstrutura.toString(),
      })),
      componentesNaoEncontrados,
      componentesIgnorados,
    };
  }

  private async buscarComponentePorCodigo(codigo: string) {
    return this.prisma.componente.findFirst({
      where: { codigo },
      select: { idComponente: true, codigo: true, nome: true, chTotal: true },
    });
  }

  private async criarAcompanha(matricula: string, idEstrutura: bigint) {
    await this.prisma.acompanha.upsert({
      where: {
        matricula_idEstrutura_dataInicio: { matricula, idEstrutura, dataInicio: new Date() },
      },
      update: { dataInicio: new Date() },
      create: {
        matricula,
        idEstrutura,
        dataInicio: new Date(),
      },
    });
  }
}