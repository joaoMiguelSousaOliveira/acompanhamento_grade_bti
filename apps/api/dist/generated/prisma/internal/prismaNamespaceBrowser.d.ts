import * as runtime from "@prisma/client/runtime/index-browser";
export type * from '../models.js';
export type * from './prismaNamespace.js';
export declare const Decimal: typeof runtime.Decimal;
export declare const NullTypes: {
    DbNull: (new (secret: never) => typeof runtime.DbNull);
    JsonNull: (new (secret: never) => typeof runtime.JsonNull);
    AnyNull: (new (secret: never) => typeof runtime.AnyNull);
};
export declare const DbNull: import("@prisma/client/runtime/client").DbNullClass;
export declare const JsonNull: import("@prisma/client/runtime/client").JsonNullClass;
export declare const AnyNull: import("@prisma/client/runtime/client").AnyNullClass;
export declare const ModelName: {
    readonly EstruturaCurricular: "EstruturaCurricular";
    readonly Aluno: "Aluno";
    readonly Componente: "Componente";
    readonly Concluiu: "Concluiu";
    readonly Acompanha: "Acompanha";
    readonly PreRequisito: "PreRequisito";
    readonly Equivalencia: "Equivalencia";
    readonly EstruturaComponente: "EstruturaComponente";
};
export type ModelName = (typeof ModelName)[keyof typeof ModelName];
export declare const TransactionIsolationLevel: {
    readonly ReadUncommitted: "ReadUncommitted";
    readonly ReadCommitted: "ReadCommitted";
    readonly RepeatableRead: "RepeatableRead";
    readonly Serializable: "Serializable";
};
export type TransactionIsolationLevel = (typeof TransactionIsolationLevel)[keyof typeof TransactionIsolationLevel];
export declare const EstruturaCurricularScalarFieldEnum: {
    readonly idEstrutura: "idEstrutura";
    readonly codigo: "codigo";
    readonly nomeMatriz: "nomeMatriz";
    readonly anoEntradaVigor: "anoEntradaVigor";
    readonly semestreConclusaoIdeal: "semestreConclusaoIdeal";
    readonly chTotalMinima: "chTotalMinima";
    readonly chOptativasMinima: "chOptativasMinima";
    readonly idCurso: "idCurso";
    readonly nomeCurso: "nomeCurso";
};
export type EstruturaCurricularScalarFieldEnum = (typeof EstruturaCurricularScalarFieldEnum)[keyof typeof EstruturaCurricularScalarFieldEnum];
export declare const AlunoScalarFieldEnum: {
    readonly matricula: "matricula";
    readonly nome: "nome";
    readonly email: "email";
    readonly idEstrutura: "idEstrutura";
};
export type AlunoScalarFieldEnum = (typeof AlunoScalarFieldEnum)[keyof typeof AlunoScalarFieldEnum];
export declare const ComponenteScalarFieldEnum: {
    readonly idComponente: "idComponente";
    readonly codigo: "codigo";
    readonly nome: "nome";
    readonly chTotal: "chTotal";
    readonly modalidade: "modalidade";
    readonly ativo: "ativo";
};
export type ComponenteScalarFieldEnum = (typeof ComponenteScalarFieldEnum)[keyof typeof ComponenteScalarFieldEnum];
export declare const ConcluiuScalarFieldEnum: {
    readonly matricula: "matricula";
    readonly idComponente: "idComponente";
    readonly semestreConclusao: "semestreConclusao";
};
export type ConcluiuScalarFieldEnum = (typeof ConcluiuScalarFieldEnum)[keyof typeof ConcluiuScalarFieldEnum];
export declare const AcompanhaScalarFieldEnum: {
    readonly matricula: "matricula";
    readonly idEstrutura: "idEstrutura";
    readonly dataInicio: "dataInicio";
    readonly dataFim: "dataFim";
};
export type AcompanhaScalarFieldEnum = (typeof AcompanhaScalarFieldEnum)[keyof typeof AcompanhaScalarFieldEnum];
export declare const PreRequisitoScalarFieldEnum: {
    readonly idComponente: "idComponente";
    readonly idExigido: "idExigido";
    readonly grupoAlternativa: "grupoAlternativa";
};
export type PreRequisitoScalarFieldEnum = (typeof PreRequisitoScalarFieldEnum)[keyof typeof PreRequisitoScalarFieldEnum];
export declare const EquivalenciaScalarFieldEnum: {
    readonly idComponente: "idComponente";
    readonly idEquivalente: "idEquivalente";
    readonly grupoAlternativa: "grupoAlternativa";
};
export type EquivalenciaScalarFieldEnum = (typeof EquivalenciaScalarFieldEnum)[keyof typeof EquivalenciaScalarFieldEnum];
export declare const EstruturaComponenteScalarFieldEnum: {
    readonly idEstrutura: "idEstrutura";
    readonly idComponente: "idComponente";
    readonly semestreOferta: "semestreOferta";
    readonly tipoVinculo: "tipoVinculo";
};
export type EstruturaComponenteScalarFieldEnum = (typeof EstruturaComponenteScalarFieldEnum)[keyof typeof EstruturaComponenteScalarFieldEnum];
export declare const SortOrder: {
    readonly asc: "asc";
    readonly desc: "desc";
};
export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder];
export declare const QueryMode: {
    readonly default: "default";
    readonly insensitive: "insensitive";
};
export type QueryMode = (typeof QueryMode)[keyof typeof QueryMode];
export declare const NullsOrder: {
    readonly first: "first";
    readonly last: "last";
};
export type NullsOrder = (typeof NullsOrder)[keyof typeof NullsOrder];
