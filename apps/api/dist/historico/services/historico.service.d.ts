import { PdfExtractorService } from './pdf-extractor.service.js';
import { RecomendacaoService } from './recomendacao.service.js';
import { AlunoService } from '../../aluno/aluno.service.js';
import { RecomendacaoResponseDto } from '../dto/historico-response.dto.js';
export declare class HistoricoService {
    private readonly pdfExtractor;
    private readonly recomendacaoService;
    private readonly alunoService;
    private readonly logger;
    private prisma;
    constructor(pdfExtractor: PdfExtractorService, recomendacaoService: RecomendacaoService, alunoService: AlunoService);
    processarHistorico(pdfBuffer: Buffer): Promise<RecomendacaoResponseDto>;
    private buscarComponentePorCodigo;
    private criarAcompanha;
}
