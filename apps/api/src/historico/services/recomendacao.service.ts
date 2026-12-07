import { Injectable } from '@nestjs/common';
import { PrismaClient } from '../../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { EstruturaRecomendadaDto } from '../dto/historico-response.dto.js';

@Injectable()
export class RecomendacaoService {
  private prisma: PrismaClient;

  constructor() {
    const connectionString = process.env.DATABASE_URL;
    const pool = new Pool({ connectionString });
    const adapter = new PrismaPg(pool);
    this.prisma = new PrismaClient({ adapter });
  }

  async buscarEstruturaPorCodigo(codigo: string) {
    return this.prisma.estruturaCurricular.findFirst({
      where: { codigo },
      select: { idEstrutura: true, codigo: true, nomeMatriz: true },
    });
  }

  async calcularRecomendacao(
    matricula: string,
    componentesValidos: Array<{ idComponente: bigint; chTotal: number }>,
  ): Promise<{ principal: EstruturaRecomendadaDto; alternativas: EstruturaRecomendadaDto[] }> {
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
}