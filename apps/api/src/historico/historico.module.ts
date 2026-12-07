import { Module } from '@nestjs/common';
import { HistoricoController } from './historico.controller.js';
import { HistoricoService } from './services/historico.service.js';
import { PdfExtractorService } from './services/pdf-extractor.service.js';
import { RecomendacaoService } from './services/recomendacao.service.js';
import { AlunoModule } from '../aluno/aluno.module.js';

@Module({
  imports: [AlunoModule],
  controllers: [HistoricoController],
  providers: [HistoricoService, PdfExtractorService, RecomendacaoService],
  exports: [HistoricoService, PdfExtractorService, RecomendacaoService],
})
export class HistoricoModule {}