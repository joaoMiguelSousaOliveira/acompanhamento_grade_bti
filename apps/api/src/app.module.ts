import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AlunoModule } from './aluno/aluno.module.js';
import { HistoricoModule } from './historico/historico.module.js';
import { BancoModule } from './banco/banco.module.js';
import { FuncoesModule } from './funcoes/funcoes.module.js';

@Module({
  imports: [BancoModule, AlunoModule, HistoricoModule, FuncoesModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}