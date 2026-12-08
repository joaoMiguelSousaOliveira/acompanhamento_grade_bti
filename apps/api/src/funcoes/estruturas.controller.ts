import { BadRequestException, Controller, Get, Param, Query } from '@nestjs/common';
import { BancoService } from '../banco/banco.service.js';
import { IdPipe } from './validacao.js';

const TIPOS = ['TODOS', 'OBRIGATORIO', 'OPTATIVO', 'COMPLEMENTAR'];

@Controller('estruturas')
export class EstruturasController {
  constructor(private readonly banco: BancoService) {}

  // F01
  @Get()
  listar() {
    return this.banco.chamar('SELECT * FROM f01_listar_estruturas()');
  }

  // F02
  @Get(':id/grade')
  grade(@Param('id', IdPipe) id: number, @Query('tipo') tipo = 'TODOS') {
    const t = tipo.toUpperCase();
    if (!TIPOS.includes(t)) throw new BadRequestException(`tipo deve ser ${TIPOS.join(', ')}`);
    return this.banco.chamar('SELECT * FROM f02_listar_grade_estrutura($1, $2)', [id, t]);
  }
}
