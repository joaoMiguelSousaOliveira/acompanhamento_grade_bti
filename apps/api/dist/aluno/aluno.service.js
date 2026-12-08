var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaClient } from '../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
function toJsonSafe(obj) {
    if (obj === null || obj === undefined)
        return obj;
    if (typeof obj === 'bigint')
        return obj.toString();
    if (Array.isArray(obj))
        return obj.map(toJsonSafe);
    if (typeof obj === 'object') {
        const result = {};
        for (const key of Object.keys(obj)) {
            result[key] = toJsonSafe(obj[key]);
        }
        return result;
    }
    return obj;
}
let AlunoService = class AlunoService {
    prisma;
    constructor() {
        const connectionString = process.env.DATABASE_URL;
        const pool = new Pool({ connectionString });
        const adapter = new PrismaPg(pool);
        this.prisma = new PrismaClient({ adapter });
    }
    async create(dto) {
        try {
            return await this.prisma.aluno.create({
                data: {
                    matricula: dto.matricula,
                    nome: dto.nome,
                    email: dto.email,
                    idEstrutura: dto.idEstrutura ?? 0n,
                },
            });
        }
        catch (error) {
            const err = error;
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
    async findOne(matricula) {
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
    async update(matricula, dto) {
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
        }
        catch (error) {
            const err = error;
            if (err.code === 'P2002') {
                throw new ConflictException('Email já cadastrado');
            }
            throw error;
        }
    }
    async remove(matricula) {
        await this.findOne(matricula);
        return this.prisma.aluno.delete({ where: { matricula } });
    }
    async upsertAluno(data) {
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
    async createConcluiuBulk(matricula, concluidos) {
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
    async progressoEstrutura(matricula, idEstrutura) {
        const result = await this.prisma.$queryRawUnsafe('SELECT * FROM f03_progresso_estrutura($1::char(11), $2::bigint)', matricula, idEstrutura);
        return toJsonSafe(result[0]);
    }
    async componentesLiberados(matricula, idEstrutura) {
        const result = await this.prisma.$queryRawUnsafe('SELECT * FROM f04_componentes_liberados($1::char(11), $2::bigint)', matricula, idEstrutura);
        return toJsonSafe(result);
    }
    async equivalenciasAproveitadas(matricula, idEstrutura) {
        const result = await this.prisma.$queryRawUnsafe('SELECT * FROM f05_equivalencias_aproveitadas($1::char(11), $2::bigint)', matricula, idEstrutura);
        return toJsonSafe(result);
    }
    async compararEstruturas(matricula) {
        const result = await this.prisma.$queryRawUnsafe('SELECT * FROM f06_comparar_estruturas($1::char(11))', matricula);
        return toJsonSafe(result);
    }
    async progressoCurso(matricula) {
        const result = await this.prisma.$queryRawUnsafe('SELECT * FROM f07_progresso_curso($1::char(11))', matricula);
        return toJsonSafe(result[0]);
    }
    async acompanharEstrutura(matricula, idEstrutura, acao) {
        const result = await this.prisma.$queryRawUnsafe('SELECT * FROM f09_acompanhar_estrutura($1::char(11), $2::bigint, $3::text)', matricula, idEstrutura, acao);
        return toJsonSafe(result);
    }
    async registrarConclusao(matricula, idComponente, semestreConclusao) {
        const result = await this.prisma.$queryRawUnsafe('SELECT * FROM f10_registrar_conclusao($1::char(11), $2::bigint, $3::text)', matricula, idComponente, semestreConclusao);
        return toJsonSafe(result[0]);
    }
    async removerConclusao(matricula, idComponente) {
        const result = await this.prisma.$queryRawUnsafe('SELECT * FROM f11_remover_conclusao($1::char(11), $2::bigint)', matricula, idComponente);
        return toJsonSafe(result[0]);
    }
    async estruturasAluno(matricula) {
        const result = await this.prisma.$queryRawUnsafe('SELECT * FROM f14_listar_estruturas_aluno($1::char(11))', matricula);
        return toJsonSafe(result);
    }
};
AlunoService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [])
], AlunoService);
export { AlunoService };
//# sourceMappingURL=aluno.service.js.map