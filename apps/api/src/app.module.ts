import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AlunoModule } from './aluno/aluno.module.js';
import { HistoricoModule } from './historico/historico.module.js';

@Module({
  imports: [AlunoModule, HistoricoModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}