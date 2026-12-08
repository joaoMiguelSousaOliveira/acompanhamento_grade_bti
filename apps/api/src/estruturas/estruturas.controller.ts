import { Controller, Get, Param, Query } from '@nestjs/common';
import { PrismaClient } from '../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

export interface Estrutura {
  id_estrutura: string;
  codigo: string | null;
  nome_matriz: string;
  ano_entrada_vigor: number | null;
}

export interface ComponenteGrade {
  id_componente: string;
  codigo: string;
  nome: string;
  ch_total: number;
  tipo: string;
  modalidade: string;
  semestre_oferta: number;
  pre_requisitos: string | null;
  equivalentes: string | null;
}

function toJsonSafe(obj: any): any {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj === 'bigint') return obj.toString();
  if (Array.isArray(obj)) return obj.map(toJsonSafe);
  if (typeof obj === 'object') {
    const result: any = {};
    for (const key of Object.keys(obj)) {
      result[key] = toJsonSafe(obj[key]);
    }
    return result;
  }
  return obj;
}

@Controller('estruturas')
export class EstruturasController {
  private prisma: PrismaClient;

  constructor() {
    const connectionString = process.env.DATABASE_URL;
    const pool = new Pool({ connectionString });
    const adapter = new PrismaPg(pool);
    this.prisma = new PrismaClient({ adapter });
  }

  // F01 - Listar estruturas curriculares
  @Get()
  async listarEstruturas(): Promise<Estrutura[]> {
    const result = await this.prisma.$queryRawUnsafe(
      'SELECT * FROM f01_listar_estruturas()',
    );
    return toJsonSafe(result) as Estrutura[];
  }

  // F02 - Listar grade de uma estrutura
  @Get(':id/grade')
  async listarGrade(
    @Param('id') idEstrutura: string,
    @Query('tipo') tipo: string = 'TODOS',
  ): Promise<ComponenteGrade[]> {
    const result = await this.prisma.$queryRawUnsafe(
      'SELECT * FROM f02_listar_grade_estrutura($1::bigint, $2::text)',
      BigInt(idEstrutura),
      tipo,
    );
    return toJsonSafe(result) as ComponenteGrade[];
  }
}
