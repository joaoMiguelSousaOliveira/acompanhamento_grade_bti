import { BadRequestException, Injectable, Logger } from '@nestjs/common';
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

    // 4b. Resolve a estrutura que o aluno segue (R3) pelo currículo E pelo curso do PDF:
    //     o código sozinho ("03") existe em dezenas de estruturas da UFRN
    const idEstrutura = await this.resolverEstrutura(parsed.curriculoCodigo, parsed.curso);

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

    // 8. A estrutura seguida é a do PDF (R3); a recomendada é só sugestão.
    // 9. Acompanhamento: a estrutura do PDF fica como a ativa (R10)
    await this.criarAcompanha(aluno.matricula, idEstrutura);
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

  // Escolhe a estrutura do PDF: mesmo código de currículo, mesmo curso e mesmo turno.
  private async resolverEstrutura(curriculoCodigo: string, curso: string): Promise<bigint> {
    const candidatas = await this.prisma.estruturaCurricular.findMany({
      where: { codigo: curriculoCodigo },
      select: { idEstrutura: true, nomeMatriz: true, nomeCurso: true },
      orderBy: { idEstrutura: 'asc' },
    });
    const cursoPdf = curso.toUpperCase();
    const turno = cursoPdf.match(/-\s*(MT|M|T|N|MTN)\s*$/)?.[1];
    const doCurso = candidatas.filter(e => e.nomeCurso && cursoPdf.startsWith(e.nomeCurso.toUpperCase()));
    const doTurno = turno ? doCurso.filter(e => e.nomeMatriz.toUpperCase().includes(` - ${turno} - `)) : [];
    const escolhida = doTurno[0] ?? doCurso[0];
    if (!escolhida) {
      throw new BadRequestException(
        `Currículo ${curriculoCodigo || '(não lido)'} do curso "${curso}" não encontrado na base`);
    }
    return escolhida.idEstrutura;
  }

  // Fecha a estrutura ativa, se for outra, e abre a do PDF (no máximo uma ativa, R10).
  private async criarAcompanha(matricula: string, idEstrutura: bigint) {
    const ativa = await this.prisma.acompanha.findFirst({ where: { matricula, dataFim: null } });
    if (ativa && ativa.idEstrutura === idEstrutura) return;
    const agora = new Date();
    const hoje = new Date(Date.UTC(agora.getFullYear(), agora.getMonth(), agora.getDate())); // data local
    await this.prisma.$transaction([
      this.prisma.acompanha.updateMany({ where: { matricula, dataFim: null }, data: { dataFim: hoje } }),
      this.prisma.acompanha.upsert({
        where: { matricula_idEstrutura_dataInicio: { matricula, idEstrutura, dataInicio: hoje } },
        update: { dataFim: null },
        create: { matricula, idEstrutura, dataInicio: hoje },
      }),
    ]);
  }
}