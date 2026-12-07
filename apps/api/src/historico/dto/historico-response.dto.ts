import { ApiProperty } from '@nestjs/swagger';

export class EstruturaRecomendadaDto {
  @ApiProperty({ example: '133804382' })
  idEstrutura: string;

  @ApiProperty({ example: '03' })
  codigo: string;

  @ApiProperty({ example: 'TECNOLOGIA DA INFORMAÇÃO - NATAL - MT - BACHARELADO' })
  nomeMatriz: string;

  @ApiProperty({ example: 2600 })
  chTotalMinima: number;

  @ApiProperty({ example: 960 })
  chConcluida: number;

  @ApiProperty({ example: 36.92 })
  pctConcluido: number;
}

export class RecomendacaoResponseDto {
  @ApiProperty()
  aluno: {
    matricula: string;
    nome: string;
    email: string;
  };

  @ApiProperty({ type: EstruturaRecomendadaDto })
  recomendacaoPrincipal: EstruturaRecomendadaDto;

  @ApiProperty({ type: [EstruturaRecomendadaDto] })
  alternativas: EstruturaRecomendadaDto[];

  @ApiProperty({ type: [String], example: ['IMD9999', 'DIM9999'] })
  componentesNaoEncontrados: string[];

  @ApiProperty({ type: 'array', items: { type: 'object', properties: { codigo: { type: 'string' }, motivo: { type: 'string' } } } })
  componentesIgnorados: { codigo: string; motivo: string }[];
}