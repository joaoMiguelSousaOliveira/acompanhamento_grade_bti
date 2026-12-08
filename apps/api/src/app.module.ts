import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AlunoModule } from './aluno/aluno.module.js';
import { HistoricoModule } from './historico/historico.module.js';
import { EstruturasModule } from './estruturas/estruturas.module.js';

@Module({
  imports: [AlunoModule, HistoricoModule, EstruturasModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}