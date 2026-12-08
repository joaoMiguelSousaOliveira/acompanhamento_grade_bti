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
export declare class EstruturasController {
    private prisma;
    constructor();
    listarEstruturas(): Promise<Estrutura[]>;
    listarGrade(idEstrutura: string, tipo?: string): Promise<ComponenteGrade[]>;
}
