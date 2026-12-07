var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable } from '@nestjs/common';
import { PrismaClient } from '../../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
let RecomendacaoService = class RecomendacaoService {
    prisma;
    constructor() {
        const connectionString = process.env.DATABASE_URL;
        const pool = new Pool({ connectionString });
        const adapter = new PrismaPg(pool);
        this.prisma = new PrismaClient({ adapter });
    }
    async buscarEstruturaPorCodigo(codigo) {
        return this.prisma.estruturaCurricular.findFirst({
            where: { codigo },
            select: { idEstrutura: true, codigo: true, nomeMatriz: true },
        });
    }
    async calcularRecomendacao(matricula, componentesValidos) {
        const estruturas = await this.prisma.estruturaCurricular.findMany({
            where: {
                estruturaComponentes: {
                    some: { tipoVinculo: 'OBRIGATORIO' }
                }
            },
            include: {
                estruturaComponentes: {
                    where: { tipoVinculo: 'OBRIGATORIO' },
                    include: { componente: true }
                }
            }
        });
        const idsConcluidos = new Set(componentesValidos.map(c => c.idComponente));
        const chPorComponente = new Map(componentesValidos.map(c => [c.idComponente, c.chTotal]));
        const resultados = estruturas.map(estrutura => {
            const obrigatorios = estrutura.estruturaComponentes;
            let chConcluida = 0;
            for (const ec of obrigatorios) {
                if (idsConcluidos.has(ec.idComponente)) {
                    chConcluida += chPorComponente.get(ec.idComponente) || ec.componente.chTotal;
                }
            }
            const pct = estrutura.chTotalMinima > 0
                ? (chConcluida / estrutura.chTotalMinima) * 100
                : 0;
            return {
                idEstrutura: estrutura.idEstrutura.toString(),
                codigo: estrutura.codigo || '',
                nomeMatriz: estrutura.nomeMatriz,
                chTotalMinima: estrutura.chTotalMinima,
                chConcluida,
                pctConcluido: Math.round(pct * 100) / 100,
            };
        });
        resultados.sort((a, b) => b.pctConcluido - a.pctConcluido || b.chTotalMinima - a.chTotalMinima);
        return {
            principal: resultados[0],
            alternativas: resultados.slice(1, 6),
        };
    }
};
RecomendacaoService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [])
], RecomendacaoService);
export { RecomendacaoService };
//# sourceMappingURL=recomendacao.service.js.map