import { BadRequestException, Body, Controller, Delete, Get, HttpCode, Param, Post } from '@nestjs/common';
import { BancoService } from '../banco/banco.service.js';
import { IdPipe, MatriculaPipe } from './validacao.js';

const ACOES = ['INICIAR', 'FINALIZAR', 'REATIVAR'];

// Rotas do aluno que chamam as funções do banco.
// Mesmo prefixo do AlunoController (/alunos), caminhos diferentes.
@Controller('alunos')
export class AlunosFuncoesController {
  constructor(private readonly banco: BancoService) {}

  // F03
  @Get(':matricula/estruturas/:id/progresso')
  async progressoEstrutura(@Param('matricula', MatriculaPipe) mat: string, @Param('id', IdPipe) id: number) {
    const [linha] = await this.banco.chamar('SELECT * FROM f03_progresso_estrutura($1, $2)', [mat, id]);
    return linha;
  }

  // F04
  @Get(':matricula/estruturas/:id/liberados')
  liberados(@Param('matricula', MatriculaPipe) mat: string, @Param('id', IdPipe) id: number) {
    return this.banco.chamar('SELECT * FROM f04_componentes_liberados($1, $2)', [mat, id]);
  }

  // F05
  @Get(':matricula/estruturas/:id/equivalencias')
  equivalencias(@Param('matricula', MatriculaPipe) mat: string, @Param('id', IdPipe) id: number) {
    return this.banco.chamar('SELECT * FROM f05_equivalencias_aproveitadas($1, $2)', [mat, id]);
  }

  // F06
  @Get(':matricula/comparar')
  comparar(@Param('matricula', MatriculaPipe) mat: string) {
    return this.banco.chamar('SELECT * FROM f06_comparar_estruturas($1)', [mat]);
  }

  // F07
  @Get(':matricula/progresso')
  async progressoCurso(@Param('matricula', MatriculaPipe) mat: string) {
    const [linha] = await this.banco.chamar('SELECT * FROM f07_progresso_curso($1)', [mat]);
    if (!linha) throw new BadRequestException('Aluno não encontrado');
    return linha;
  }

  // F14
  @Get(':matricula/estruturas')
  historico(@Param('matricula', MatriculaPipe) mat: string) {
    return this.banco.chamar('SELECT * FROM f14_listar_estruturas_aluno($1)', [mat]);
  }

  // F09: depois da ação devolve o histórico completo (F14), que traz id e "ativa"
  @Post(':matricula/estruturas/:id/acompanhamento')
  @HttpCode(200)
  async acompanhar(
    @Param('matricula', MatriculaPipe) mat: string,
    @Param('id', IdPipe) id: number,
    @Body('acao') acao: string,
  ) {
    const a = String(acao ?? '').toUpperCase();
    if (!ACOES.includes(a)) throw new BadRequestException(`acao deve ser ${ACOES.join(', ')}`);
    await this.banco.chamar('SELECT * FROM f09_acompanhar_estrutura($1, $2, $3)', [mat, id, a]);
    return this.historico(mat);
  }

  // F10
  @Post(':matricula/conclusoes')
  async registrar(
    @Param('matricula', MatriculaPipe) mat: string,
    @Body() corpo: { id_componente?: number; semestre_conclusao?: string },
  ) {
    const idComp = Number(corpo?.id_componente);
    const semestre = String(corpo?.semestre_conclusao ?? '');
    if (!Number.isSafeInteger(idComp) || idComp <= 0) throw new BadRequestException('id_componente inválido');
    if (!/^[0-9]{4}\.[12]$/.test(semestre)) throw new BadRequestException('semestre_conclusao deve ser AAAA.P');
    const [linha] = await this.banco.chamar<{ mensagem: string }>(
      'SELECT f10_registrar_conclusao($1, $2, $3) AS mensagem', [mat, idComp, semestre]);
    return linha;
  }

  // F11
  @Delete(':matricula/conclusoes/:idComponente')
  async remover(@Param('matricula', MatriculaPipe) mat: string, @Param('idComponente', IdPipe) idComp: number) {
    const [linha] = await this.banco.chamar<{ mensagem: string }>(
      'SELECT f11_remover_conclusao($1, $2) AS mensagem', [mat, idComp]);
    return linha;
  }
}
