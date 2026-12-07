var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var HistoricoService_1;
import { Injectable, Logger } from '@nestjs/common';
import { PrismaClient } from '../../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { PdfExtractorService } from './pdf-extractor.service.js';
import { RecomendacaoService } from './recomendacao.service.js';
import { AlunoService } from '../../aluno/aluno.service.js';
let HistoricoService = HistoricoService_1 = class HistoricoService {
    pdfExtractor;
    recomendacaoService;
    alunoService;
    logger = new Logger(HistoricoService_1.name);
    prisma;
    constructor(pdfExtractor, recomendacaoService, alunoService) {
        this.pdfExtractor = pdfExtractor;
        this.recomendacaoService = recomendacaoService;
        this.alunoService = alunoService;
        const connectionString = process.env.DATABASE_URL;
        const pool = new Pool({ connectionString });
        const adapter = new PrismaPg(pool);
        this.prisma = new PrismaClient({ adapter });
    }
    async processarHistorico(pdfBuffer) {
        this.logger.log('Extraindo texto do PDF...');
        const parsed = await this.pdfExtractor.extractFromBuffer(pdfBuffer);
        this.logger.log(`PDF parseado: ${parsed.nome} (${parsed.matricula}) - ${parsed.componentes.length} componentes`);
        this.logger.log('Fazendo match com componentes do banco...');
        const matches = await this.pdfExtractor.matchComponentesWithBanco(parsed, this.buscarComponentePorCodigo.bind(this));
        const matchesValidos = matches.filter((m) => m.match);
        const componentesNaoEncontrados = matches
            .filter(m => !m.match)
            .map(m => m.componenteHistorico.codigo);
        this.logger.log(`${matchesValidos.length} componentes encontrados, ${componentesNaoEncontrados.length} não encontrados`);
        const concluidos = this.pdfExtractor.filtrarConcluidos(matches);
        const componentesIgnorados = this.pdfExtractor.getComponentesIgnorados(matches);
        this.logger.log(`${concluidos.length} componentes concluídos com aproveitamento`);
        const componentesParaRecomendacao = concluidos.map(m => ({
            idComponente: m.componenteBanco.idComponente,
            chTotal: m.componenteBanco.chTotal,
        }));
        let idEstrutura = 0n;
        if (parsed.curriculoCodigo !== '00') {
            const estrutura = await this.recomendacaoService.buscarEstruturaPorCodigo(parsed.curriculoCodigo);
            if (estrutura)
                idEstrutura = estrutura.idEstrutura;
        }
        const aluno = await this.alunoService.upsertAluno({
            matricula: parsed.matricula,
            nome: parsed.nome,
            email: parsed.email ?? `${parsed.matricula}@ufrn.br`,
            idEstrutura,
        });
        this.logger.log(`Aluno ${aluno.matricula} upsertado`);
        await this.alunoService.createConcluiuBulk(aluno.matricula, concluidos.map((m) => ({
            idComponente: m.componenteBanco.idComponente,
            semestreConclusao: m.componenteHistorico.semestre,
        })));
        this.logger.log('Registros Concluidos criados');
        const { principal, alternativas } = await this.recomendacaoService.calcularRecomendacao(aluno.matricula, componentesParaRecomendacao);
        await this.prisma.aluno.update({
            where: { matricula: aluno.matricula },
            data: { idEstrutura: BigInt(principal.idEstrutura) },
        });
        await this.criarAcompanha(aluno.matricula, BigInt(principal.idEstrutura));
        this.logger.log('Acompanha criado/atualizado');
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
    async buscarComponentePorCodigo(codigo) {
        return this.prisma.componente.findFirst({
            where: { codigo },
            select: { idComponente: true, codigo: true, nome: true, chTotal: true },
        });
    }
    async criarAcompanha(matricula, idEstrutura) {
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
};
HistoricoService = HistoricoService_1 = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PdfExtractorService,
        RecomendacaoService,
        AlunoService])
], HistoricoService);
export { HistoricoService };
//# sourceMappingURL=historico.service.js.map