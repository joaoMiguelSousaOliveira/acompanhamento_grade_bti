export interface ComponenteHistorico {
    codigo: string;
    nome: string;
    semestre: string;
    chTotal: number;
    situacao: string;
}
export interface ComponenteMatch {
    componenteHistorico: ComponenteHistorico;
    componenteBanco: {
        idComponente: bigint;
        codigo: string;
        nome: string;
        chTotal: number;
    } | null;
    match: boolean;
}
export interface ComponenteValido {
    idComponente: bigint;
    codigo: string;
    nome: string;
    chTotal: number;
    semestre: string;
    situacao: string;
}
export interface ComponenteInvalido {
    codigo: string;
    motivo: string;
}
export interface HistoricoParsed {
    matricula: string;
    nome: string;
    email?: string;
    curso: string;
    curriculoCodigo: string;
    componentes: ComponenteHistorico[];
}
