import { Controller, Post, UploadedFile, UseInterceptors, HttpCode, HttpStatus } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiConsumes, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { HistoricoService } from './services/historico.service.js';
import { UploadHistoricoDto } from './dto/upload-historico.dto.js';
import { RecomendacaoResponseDto } from './dto/historico-response.dto.js';

@ApiTags('histórico')
@Controller('historico')
export class HistoricoController {
  constructor(private readonly historicoService: HistoricoService) {}

  @Post('upload')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload de histórico escolar PDF e recomendação de estrutura curricular' })
  @ApiResponse({ status: 200, description: 'Recomendação calculada com sucesso', type: RecomendacaoResponseDto })
  @ApiResponse({ status: 400, description: 'Arquivo inválido ou erro no processamento' })
  async uploadHistorico(@UploadedFile() file: any): Promise<RecomendacaoResponseDto> {
    if (!file) {
      throw new Error('Nenhum arquivo enviado');
    }

    if (file.mimetype !== 'application/pdf') {
      throw new Error('Apenas arquivos PDF são aceitos');
    }

    return this.historicoService.processarHistorico(file.buffer);
  }
}