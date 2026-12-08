import { HistoricoParsed, ComponenteHistorico, ComponenteValido, ComponenteInvalido, ComponenteMatch } from '../interfaces/historico-parsed.interface.js';
export declare class PdfExtractorService {
    private readonly logger;
    extract(pdfBuffer: Buffer): Promise<HistoricoParsed>;
    private runPdftotext;
    private parseText;
    private extractMatricula;
    private extractNome;
    private extractCurso;
    private extractCurriculoCodigo;
    private extractComponentes;
    validarComponentes(componentes: ComponenteHistorico[], componentesBanco: Map<string, {
        id: bigint;
        chTotal: number;
        nome: string;
    }>): {
        validos: ComponenteValido[];
        invalidos: ComponenteInvalido[];
    };
    extractFromBuffer(pdfBuffer: Buffer): Promise<HistoricoParsed>;
    matchComponentesWithBanco(parsed: HistoricoParsed, buscarPorCodigo: (codigo: string) => Promise<{
        idComponente: bigint;
        codigo: string;
        nome: string;
        chTotal: number;
    } | null>): Promise<ComponenteMatch[]>;
    filtrarConcluidos(matches: ComponenteMatch[]): ComponenteMatch[];
    getComponentesIgnorados(matches: ComponenteMatch[]): {
        codigo: string;
        motivo: string;
    }[];
}
