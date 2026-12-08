import { BadRequestException, ConflictException, Injectable, NotFoundException, OnModuleDestroy } from '@nestjs/common';
import pg from 'pg';

// Converte o que o Postgres devolve para algo que vira JSON sem surpresa:
// BIGINT e NUMERIC chegam como texto no driver pg -> number; DATE -> 'AAAA-MM-DD'.

pg.types.setTypeParser(20, (v: string) => Number(v));
pg.types.setTypeParser(1700, (v: string) => Number(v));
pg.types.setTypeParser(1082, (v: string) => v); // date sem fuso


@Injectable()
export class BancoService implements OnModuleDestroy {
  private pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

  // Executa uma função do banco (db/funcoes.sql) e devolve as linhas.
  // Erros de RAISE EXCEPTION viram 400 com a mensagem da regra (R1, R7, R9...).
  async chamar<T>(sql: string, params: unknown[] = []): Promise<T[]> {
    try {
      const { rows } = await this.pool.query(sql, params);
      return rows as T[];
    } catch (e) {
      const erro = e as { code?: string; message?: string };
      const mensagem = erro.message ?? 'Erro no banco';
      if (erro.code === 'P0001') {                       // RAISE EXCEPTION das funções
        if (/não encontrado|não existe/i.test(mensagem)) throw new NotFoundException(mensagem);
        if (/já (registrado|cadastrad)/i.test(mensagem)) throw new ConflictException(mensagem);
        throw new BadRequestException(mensagem);
      }
      if (erro.code === '23505') throw new ConflictException('Registro duplicado');
      if (erro.code === '23503') throw new NotFoundException('Aluno, estrutura ou componente não existe');
      if (erro.code === '22P02') throw new BadRequestException('Parâmetro inválido');
      throw e;
    }
  }

  async onModuleDestroy() {
    await this.pool.end();
  }
}
