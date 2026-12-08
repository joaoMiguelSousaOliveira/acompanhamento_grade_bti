import { BadRequestException, PipeTransform } from '@nestjs/common';

// Matrícula: 11 dígitos (R1)
export class MatriculaPipe implements PipeTransform<string, string> {
  transform(valor: string): string {
    if (!/^[0-9]{11}$/.test(valor ?? '')) {
      throw new BadRequestException('Matrícula inválida: precisa ter 11 dígitos');
    }
    return valor;
  }
}

// Ids (estrutura, componente): inteiro positivo
export class IdPipe implements PipeTransform<string, number> {
  transform(valor: string): number {
    const n = Number(valor);
    if (!Number.isSafeInteger(n) || n <= 0) throw new BadRequestException('Id inválido');
    return n;
  }
}
