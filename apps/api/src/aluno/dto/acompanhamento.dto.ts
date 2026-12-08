import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export type AcaoAcompanhamento = 'INICIAR' | 'FINALIZAR' | 'REATIVAR';

export class AcompanhamentoDto {
  @ApiProperty({ enum: ['INICIAR', 'FINALIZAR', 'REATIVAR'], example: 'INICIAR' })
  @IsNotEmpty()
  @IsString()
  acao: AcaoAcompanhamento;
}

export class NovaConclusaoDto {
  @ApiProperty({ example: 52790 })
  @IsNotEmpty()
  idComponente: number;

  @ApiProperty({ example: '2025.1' })
  @IsNotEmpty()
  @IsString()
  semestreConclusao: string;
}

export class MensagemDto {
  @ApiProperty({ example: 'Operação realizada com sucesso' })
  mensagem: string;
}
