var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { HistoricoController } from './historico.controller.js';
import { HistoricoService } from './services/historico.service.js';
import { PdfExtractorService } from './services/pdf-extractor.service.js';
import { RecomendacaoService } from './services/recomendacao.service.js';
import { AlunoModule } from '../aluno/aluno.module.js';
let HistoricoModule = class HistoricoModule {
};
HistoricoModule = __decorate([
    Module({
        imports: [AlunoModule],
        controllers: [HistoricoController],
        providers: [HistoricoService, PdfExtractorService, RecomendacaoService],
        exports: [HistoricoService, PdfExtractorService, RecomendacaoService],
    })
], HistoricoModule);
export { HistoricoModule };
//# sourceMappingURL=historico.module.js.map