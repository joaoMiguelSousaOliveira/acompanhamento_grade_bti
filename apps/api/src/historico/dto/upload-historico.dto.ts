import 'multer';
import type { Express } from 'express';
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class UploadHistoricoDto {
  @ApiProperty({ type: 'string', format: 'binary', description: 'Arquivo PDF do histórico escolar (SIGAA/UFRN)' })
  @IsNotEmpty()
  file: Express.Multer.File;
}
