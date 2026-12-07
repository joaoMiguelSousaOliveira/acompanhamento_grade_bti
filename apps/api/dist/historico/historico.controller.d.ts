import { HistoricoService } from './services/historico.service.js';
import { RecomendacaoResponseDto } from './dto/historico-response.dto.js';
export declare class HistoricoController {
    private readonly historicoService;
    constructor(historicoService: HistoricoService);
    uploadHistorico(file: any): Promise<RecomendacaoResponseDto>;
}
