import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaClient } from '../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { CreateAlunoDto } from './dto/create-aluno.dto.js';
import { UpdateAlunoDto } from './dto/update-aluno.dto.js';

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

@Injectable()
export class AlunoService {
  private prisma: PrismaClient;

  constructor() {
    const connectionString = process.env.DATABASE_URL;
    const pool = new Pool({ connectionString });
    const adapter = new PrismaPg(pool);
    this.prisma = new PrismaClient({ adapter });
  }

  async create(dto: CreateAlunoDto) {
    try {
      return await this.prisma.aluno.create({
        data: {
          matricula: dto.matricula,
          nome: dto.nome,
          email: dto.email,
          idEstrutura: dto.idEstrutura ?? 0n,
        },
      });
    } catch (error: unknown) {
      const err = error as { code?: string };
      if (err.code === 'P2002') {
        throw new ConflictException('Matrícula ou email já cadastrados');
      }
      throw error;
    }
  }

  async findAll() {
    return this.prisma.aluno.findMany({
      include: {
        estrutura: true,
      },
      orderBy: { nome: 'asc' },
    });
  }

  async findOne(matricula: string) {
    const aluno = await this.prisma.aluno.findUnique({
      where: { matricula },
      include: {
        estrutura: true,
        concluidos: { include: { componente: true } },
        acompanhamentos: { include: { estrutura: true } },
      },
    });
    if (!aluno) {
      throw new NotFoundException(`Aluno com matrícula ${matricula} não encontrado`);
    }
    return aluno;
  }

  async update(matricula: string, dto: UpdateAlunoDto) {
    await this.findOne(matricula);
    try {
      return await this.prisma.aluno.update({
        where: { matricula },
        data: {
          nome: dto.nome,
          email: dto.email,
          idEstrutura: dto.idEstrutura,
        },
      });
    } catch (error: unknown) {
      const err = error as { code?: string };
      if (err.code === 'P2002') {
        throw new ConflictException('Email já cadastrado');
      }
      throw error;
    }
  }

  async remove(matricula: string) {
    await this.findOne(matricula);
    return this.prisma.aluno.delete({ where: { matricula } });
  }

  async upsertAluno(data: {
    matricula: string;
    nome: string;
    email: string;
    idEstrutura: bigint;
  }) {
    return this.prisma.aluno.upsert({
      where: { matricula: data.matricula },
      update: {
        nome: data.nome,
        email: data.email,
        idEstrutura: data.idEstrutura,
      },
      create: {
        matricula: data.matricula,
        nome: data.nome,
        email: data.email,
        idEstrutura: data.idEstrutura,
      },
    });
  }

  async createConcluiuBulk(
    matricula: string,
    concluidos: Array<{ idComponente: bigint; semestreConclusao: string }>,
  ) {
    const data = concluidos.map(c => ({
      matricula,
      idComponente: c.idComponente,
      semestreConclusao: c.semestreConclusao,
    }));

    return this.prisma.concluiu.createMany({
      data,
      skipDuplicates: true,
    });
  }

  // F03 - Progresso da estrutura
  async progressoEstrutura(matricula: string, idEstrutura: bigint) {
    const result: any[] = await this.prisma.$queryRawUnsafe(
      'SELECT * FROM f03_progresso_estrutura($1::char(11), $2::bigint)',
      matricula,
      idEstrutura,
    );
    return toJsonSafe(result[0]);
  }

  // F04 - Componentes liberados
  async componentesLiberados(matricula: string, idEstrutura: bigint) {
    const result: any[] = await this.prisma.$queryRawUnsafe(
      'SELECT * FROM f04_componentes_liberados($1::char(11), $2::bigint)',
      matricula,
      idEstrutura,
    );
    return toJsonSafe(result);
  }

  // F05 - Equivalências aproveitadas
  async equivalenciasAproveitadas(matricula: string, idEstrutura: bigint) {
    const result: any[] = await this.prisma.$queryRawUnsafe(
      'SELECT * FROM f05_equivalencias_aproveitadas($1::char(11), $2::bigint)',
      matricula,
      idEstrutura,
    );
    return toJsonSafe(result);
  }

  // F06 - Comparar estruturas
  async compararEstruturas(matricula: string) {
    const result: any[] = await this.prisma.$queryRawUnsafe(
      'SELECT * FROM f06_comparar_estruturas($1::char(11))',
      matricula,
    );
    return toJsonSafe(result);
  }

  // F07 - Progresso do curso
  async progressoCurso(matricula: string) {
    const result: any[] = await this.prisma.$queryRawUnsafe(
      'SELECT * FROM f07_progresso_curso($1::char(11))',
      matricula,
    );
    return toJsonSafe(result[0]);
  }

  // F09 - Acompanhar estrutura
  async acompanharEstrutura(
    matricula: string,
    idEstrutura: bigint,
    acao: string,
  ) {
    const result: any[] = await this.prisma.$queryRawUnsafe(
      'SELECT * FROM f09_acompanhar_estrutura($1::char(11), $2::bigint, $3::text)',
      matricula,
      idEstrutura,
      acao,
    );
    return toJsonSafe(result);
  }

  // F10 - Registrar conclusão
  async registrarConclusao(
    matricula: string,
    idComponente: bigint,
    semestreConclusao: string,
  ) {
    const result: any[] = await this.prisma.$queryRawUnsafe(
      'SELECT * FROM f10_registrar_conclusao($1::char(11), $2::bigint, $3::text)',
      matricula,
      idComponente,
      semestreConclusao,
    );
    return toJsonSafe(result[0]);
  }

  // F11 - Remover conclusão
  async removerConclusao(matricula: string, idComponente: bigint) {
    const result: any[] = await this.prisma.$queryRawUnsafe(
      'SELECT * FROM f11_remover_conclusao($1::char(11), $2::bigint)',
      matricula,
      idComponente,
    );
    return toJsonSafe(result[0]);
  }

  // F14 - Estruturas do aluno
  async estruturasAluno(matricula: string) {
    const result: any[] = await this.prisma.$queryRawUnsafe(
      'SELECT * FROM f14_listar_estruturas_aluno($1::char(11))',
      matricula,
    );
    return toJsonSafe(result);
  }
}
