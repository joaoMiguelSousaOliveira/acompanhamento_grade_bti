export declare class EstruturaRecomendadaDto {
    idEstrutura: string;
    codigo: string;
    nomeMatriz: string;
    chTotalMinima: number;
    chConcluida: number;
    pctConcluido: number;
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
    componentesIgnorados: {
        codigo: string;
        motivo: string;
    }[];
}
