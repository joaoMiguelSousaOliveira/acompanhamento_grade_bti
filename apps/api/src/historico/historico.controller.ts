import { BadRequestException, Controller, HttpException, Post, UploadedFile, UseInterceptors, HttpCode, HttpStatus } from '@nestjs/common';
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
      throw new BadRequestException('Nenhum arquivo enviado');
    }

    if (file.mimetype !== 'application/pdf') {
      throw new BadRequestException('Apenas arquivos PDF são aceitos');
    }

    try {
      return await this.historicoService.processarHistorico(file.buffer);
    } catch (erro) {
      // devolve o motivo ao site (antes virava "Internal server error")
      if (erro instanceof HttpException) throw erro;
      throw new BadRequestException((erro as Error).message);
    }
  }
}