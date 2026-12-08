import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AlunoService } from './aluno.service.js';
import { CreateAlunoDto } from './dto/create-aluno.dto.js';
import { UpdateAlunoDto } from './dto/update-aluno.dto.js';
import { AcompanhamentoDto, NovaConclusaoDto } from './dto/acompanhamento.dto.js';

@Controller('alunos')
export class AlunoController {
  constructor(private readonly alunoService: AlunoService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateAlunoDto) {
    return this.alunoService.create(dto);
  }

  @Get()
  findAll() {
    return this.alunoService.findAll();
  }

  @Get(':matricula')
  findOne(@Param('matricula') matricula: string) {
    return this.alunoService.findOne(matricula);
  }

  @Put(':matricula')
  update(@Param('matricula') matricula: string, @Body() dto: UpdateAlunoDto) {
    return this.alunoService.update(matricula, dto);
  }

  @Delete(':matricula')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('matricula') matricula: string) {
    return this.alunoService.remove(matricula);
  }

  // F03 - Progresso da estrutura
  @Get(':matricula/estruturas/:idEstrutura/progresso')
  progressoEstrutura(
    @Param('matricula') matricula: string,
    @Param('idEstrutura') idEstrutura: string,
  ) {
    return this.alunoService.progressoEstrutura(matricula, BigInt(idEstrutura));
  }

  // F04 - Componentes liberados
  @Get(':matricula/estruturas/:idEstrutura/liberados')
  componentesLiberados(
    @Param('matricula') matricula: string,
    @Param('idEstrutura') idEstrutura: string,
  ) {
    return this.alunoService.componentesLiberados(matricula, BigInt(idEstrutura));
  }

  // F05 - Equivalências aproveitadas
  @Get(':matricula/estruturas/:idEstrutura/equivalencias')
  equivalenciasAproveitadas(
    @Param('matricula') matricula: string,
    @Param('idEstrutura') idEstrutura: string,
  ) {
    return this.alunoService.equivalenciasAproveitadas(matricula, BigInt(idEstrutura));
  }

  // F06 - Comparar estruturas
  @Get(':matricula/comparar')
  compararEstruturas(@Param('matricula') matricula: string) {
    return this.alunoService.compararEstruturas(matricula);
  }

  // F07 - Progresso do curso
  @Get(':matricula/progresso')
  progressoCurso(@Param('matricula') matricula: string) {
    return this.alunoService.progressoCurso(matricula);
  }

  // F09 - Acompanhar estrutura
  @Post(':matricula/estruturas/:idEstrutura/acompanhamento')
  acompanharEstrutura(
    @Param('matricula') matricula: string,
    @Param('idEstrutura') idEstrutura: string,
    @Body() dto: AcompanhamentoDto,
  ) {
    return this.alunoService.acompanharEstrutura(matricula, BigInt(idEstrutura), dto.acao);
  }

  // F10 - Registrar conclusão
  @Post(':matricula/conclusoes')
  @HttpCode(HttpStatus.CREATED)
  registrarConclusao(
    @Param('matricula') matricula: string,
    @Body() dto: NovaConclusaoDto,
  ) {
    return this.alunoService.registrarConclusao(matricula, BigInt(dto.idComponente), dto.semestreConclusao);
  }

  // F11 - Remover conclusão
  @Delete(':matricula/conclusoes/:idComponente')
  removerConclusao(
    @Param('matricula') matricula: string,
    @Param('idComponente') idComponente: string,
  ) {
    return this.alunoService.removerConclusao(matricula, BigInt(idComponente));
  }

  // F14 - Estruturas do aluno
  @Get(':matricula/estruturas')
  estruturasAluno(@Param('matricula') matricula: string) {
    return this.alunoService.estruturasAluno(matricula);
  }
}