import { Module } from '@nestjs/common';
import { AlunosFuncoesController } from './alunos-funcoes.controller.js';
import { EstruturasController } from './estruturas.controller.js';

@Module({
  controllers: [EstruturasController, AlunosFuncoesController],
})
export class FuncoesModule {}
