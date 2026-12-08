import { Module } from '@nestjs/common';
import { EstruturasController } from './estruturas.controller.js';

@Module({
  controllers: [EstruturasController],
})
export class EstruturasModule {}
