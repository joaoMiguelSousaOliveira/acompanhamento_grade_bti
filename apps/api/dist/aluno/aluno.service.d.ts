import { CreateAlunoDto } from './dto/create-aluno.dto.js';
import { UpdateAlunoDto } from './dto/update-aluno.dto.js';
export declare class AlunoService {
    private prisma;
    constructor();
    create(dto: CreateAlunoDto): Promise<{
        matricula: string;
        nome: string;
        email: string;
        idEstrutura: bigint;
    }>;
    findAll(): Promise<({
        estrutura: {
            idEstrutura: bigint;
            codigo: string | null;
            nomeMatriz: string;
            anoEntradaVigor: number | null;
            semestreConclusaoIdeal: number | null;
            chTotalMinima: number;
            chOptativasMinima: number;
            idCurso: bigint | null;
            nomeCurso: string | null;
        };
    } & {
        matricula: string;
        nome: string;
        email: string;
        idEstrutura: bigint;
    })[]>;
    findOne(matricula: string): Promise<{
        estrutura: {
            idEstrutura: bigint;
            codigo: string | null;
            nomeMatriz: string;
            anoEntradaVigor: number | null;
            semestreConclusaoIdeal: number | null;
            chTotalMinima: number;
            chOptativasMinima: number;
            idCurso: bigint | null;
            nomeCurso: string | null;
        };
        concluidos: ({
            componente: {
                nome: string;
                codigo: string;
                idComponente: bigint;
                chTotal: number;
                modalidade: string;
                ativo: boolean;
            };
        } & {
            matricula: string;
            idComponente: bigint;
            semestreConclusao: string;
        })[];
        acompanhamentos: ({
            estrutura: {
                idEstrutura: bigint;
                codigo: string | null;
                nomeMatriz: string;
                anoEntradaVigor: number | null;
                semestreConclusaoIdeal: number | null;
                chTotalMinima: number;
                chOptativasMinima: number;
                idCurso: bigint | null;
                nomeCurso: string | null;
            };
        } & {
            matricula: string;
            idEstrutura: bigint;
            dataInicio: Date;
            dataFim: Date | null;
        })[];
    } & {
        matricula: string;
        nome: string;
        email: string;
        idEstrutura: bigint;
    }>;
    update(matricula: string, dto: UpdateAlunoDto): Promise<{
        matricula: string;
        nome: string;
        email: string;
        idEstrutura: bigint;
    }>;
    remove(matricula: string): Promise<{
        matricula: string;
        nome: string;
        email: string;
        idEstrutura: bigint;
    }>;
    upsertAluno(data: {
        matricula: string;
        nome: string;
        email: string;
        idEstrutura: bigint;
    }): Promise<{
        matricula: string;
        nome: string;
        email: string;
        idEstrutura: bigint;
    }>;
    createConcluiuBulk(matricula: string, concluidos: Array<{
        idComponente: bigint;
        semestreConclusao: string;
    }>): Promise<import("../generated/prisma/internal/prismaNamespace.js").BatchPayload>;
}
