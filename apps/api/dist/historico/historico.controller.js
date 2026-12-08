var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Controller, Post, UploadedFile, UseInterceptors, HttpCode, HttpStatus } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiConsumes, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { HistoricoService } from './services/historico.service.js';
import { RecomendacaoResponseDto } from './dto/historico-response.dto.js';
let HistoricoController = class HistoricoController {
    historicoService;
    constructor(historicoService) {
        this.historicoService = historicoService;
    }
    async uploadHistorico(file) {
        if (!file) {
            throw new Error('Nenhum arquivo enviado');
        }
        if (file.mimetype !== 'application/pdf') {
            throw new Error('Apenas arquivos PDF são aceitos');
        }
        return this.historicoService.processarHistorico(file.buffer);
    }
};
__decorate([
    Post('upload'),
    HttpCode(HttpStatus.OK),
    UseInterceptors(FileInterceptor('file')),
    ApiConsumes('multipart/form-data'),
    ApiOperation({ summary: 'Upload de histórico escolar PDF e recomendação de estrutura curricular' }),
    ApiResponse({ status: 200, description: 'Recomendação calculada com sucesso', type: RecomendacaoResponseDto }),
    ApiResponse({ status: 400, description: 'Arquivo inválido ou erro no processamento' }),
    __param(0, UploadedFile()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], HistoricoController.prototype, "uploadHistorico", null);
HistoricoController = __decorate([
    ApiTags('histórico'),
    Controller('historico'),
    __metadata("design:paramtypes", [HistoricoService])
], HistoricoController);
export { HistoricoController };
//# sourceMappingURL=historico.controller.js.map