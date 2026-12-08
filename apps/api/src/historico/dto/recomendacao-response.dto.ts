import { ApiProperty } from '@nestjs/swagger';

export class EstruturaRecomendadaDto {
  @ApiProperty({ example: 133804382 })
  idEstrutura: bigint;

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

export class ComponenteIgnoradoDto {
  @ApiProperty({ example: 'IMD0024' })
  codigo: string;

  @ApiProperty({ example: 'REP - Reprovado por média' })
  motivo: string;
}

export class RecomendacaoResponseDto {
  @ApiProperty({
    example: { matricula: '20240017538', nome: 'JOAO MIGUEL SOUSA OLIVEIRA', email: 'aluno@email.com' }
  })
  aluno: { matricula: string; nome: string; email: string };

  @ApiProperty({ type: EstruturaRecomendadaDto })
  recomendacaoPrincipal: EstruturaRecomendadaDto;

  @ApiProperty({ type: [EstruturaRecomendadaDto] })
  alternativas: EstruturaRecomendadaDto[];

  @ApiProperty({ type: [String], example: ['ENADE', 'DIM0097'] })
  componentesNaoEncontrados: string[];

  @ApiProperty({ type: [ComponenteIgnoradoDto] })
  componentesIgnorados: ComponenteIgnoradoDto[];
}