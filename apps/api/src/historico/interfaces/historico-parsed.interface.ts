export interface ComponenteHistorico {
  codigo: string;
  nome: string;
  semestre: string; // ex: "2024.1"
  chTotal: number;
  situacao: string; // APR, REP, TRANC, MATR, etc.
}

export interface ComponenteMatch {
  componenteHistorico: ComponenteHistorico;
  componenteBanco: { idComponente: bigint; codigo: string; nome: string; chTotal: number } | null;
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
  curriculoCodigo: string; // ex: "03"
  componentes: ComponenteHistorico[];
}