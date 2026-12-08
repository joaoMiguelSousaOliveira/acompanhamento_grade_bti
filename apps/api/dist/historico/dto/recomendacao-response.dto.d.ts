export declare class EstruturaRecomendadaDto {
    idEstrutura: bigint;
    codigo: string;
    nomeMatriz: string;
    chTotalMinima: number;
    chConcluida: number;
    pctConcluido: number;
}
export declare class ComponenteIgnoradoDto {
    codigo: string;
    motivo: string;
}
export declare class RecomendacaoResponseDto {
    aluno: {
        matricula: string;
        nome: string;
        email: string;
    };
    recomendacaoPrincipal: EstruturaRecomendadaDto;
    alternativas: EstruturaRecomendadaDto[];
    componentesNaoEncontrados: string[];
    componentesIgnorados: ComponenteIgnoradoDto[];
}
