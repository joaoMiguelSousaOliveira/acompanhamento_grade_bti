import { EstruturaRecomendadaDto } from '../dto/historico-response.dto.js';
export declare class RecomendacaoService {
    private prisma;
    constructor();
    buscarEstruturaPorCodigo(codigo: string): Promise<{
        idEstrutura: bigint;
        codigo: string | null;
        nomeMatriz: string;
    } | null>;
    calcularRecomendacao(matricula: string, componentesValidos: Array<{
        idComponente: bigint;
        chTotal: number;
    }>): Promise<{
        principal: EstruturaRecomendadaDto;
        alternativas: EstruturaRecomendadaDto[];
    }>;
}
