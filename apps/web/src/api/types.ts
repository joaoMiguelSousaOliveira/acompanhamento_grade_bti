// Formatos que a API devolve: um tipo por função do banco (db/funcoes.sql).
// Os nomes seguem as colunas do SQL (snake_case).

export type TipoVinculo = 'OBRIGATORIO' | 'OPTATIVO' | 'COMPLEMENTAR'
export type Modalidade = 'PRESENCIAL' | 'EAD'

// F01 listar_estruturas
export interface Estrutura {
  id_estrutura: number
  codigo: string
  nome_matriz: string
  ano_entrada_vigor: number | null
}

// F02 listar_grade_estrutura
export interface ComponenteGrade {
  id_componente: number
  codigo: string
  nome: string
  ch_total: number
  tipo: TipoVinculo
  modalidade: Modalidade
  semestre_oferta: number
  pre_requisitos: string | null
  equivalentes: string | null
}

// F03 progresso_estrutura
export interface ProgressoEstrutura {
  ch_obrigatoria: number
  horas_cumpridas: number
  horas_restantes: number
  // percentual calculado no frontend
}

// F04 componentes_liberados
export interface ComponenteLiberado {
  id_componente: number
  codigo: string
  nome: string
  ch_total: number
  tipo: TipoVinculo
  modalidade: Modalidade
  semestre_oferta: number
}

// F05 equivalencias_aproveitadas
export interface EquivalenciaAproveitada {
  componente_estrutura: string
  nome_estrutura: string
  tipo: TipoVinculo
  concluido_codigo: string
  concluido_nome: string
  modalidade: Modalidade
  semestre_conclusao: string
}

// F06 comparar_estruturas
export interface ComparacaoEstrutura {
  id_estrutura: number
  codigo: string
  nome_matriz: string
  ch_obrigatoria: number
  horas_cumpridas: number
  faltantes: number
  acompanha: boolean
  data_inicio: string | null
  data_fim: string | null
}

// F07 progresso_curso
export interface ProgressoCurso {
  horas_concluidas: number
  ch_total_minima: number
  horas_restantes: number
  // percentual calculado no frontend
}

// F09 acompanhar_estrutura
export type AcaoAcompanhamento = 'INICIAR' | 'FINALIZAR' | 'REATIVAR'

// F09 (retorno) e F14 listar_estruturas_aluno
export interface HistoricoEstrutura {
  id_estrutura: number
  codigo: string
  nome_matriz: string
  data_inicio: string
  data_fim: string | null
  ativa: boolean
}

// F10 registrar_conclusao (entrada)
export interface NovaConclusao {
  id_componente: number
  semestre_conclusao: string // AAAA.P
}

// F10 e F11 devolvem um texto de confirmação/aviso
export interface Mensagem {
  mensagem: string
}

// Upload de histórico (PDF)
export interface ComponenteIgnoradoDto {
  codigo: string
  motivo: string
}

export interface EstruturaRecomendadaDto {
  idEstrutura: string
  codigo: string
  nomeMatriz: string
  chTotalMinima: number
  chConcluida: number
  // pctConcluido calculado no frontend
}

export interface RecomendacaoResponseDto {
  aluno: { matricula: string; nome: string; email: string }
  recomendacaoPrincipal: EstruturaRecomendadaDto
  alternativas: EstruturaRecomendadaDto[]
  componentesNaoEncontrados: string[]
  componentesIgnorados: ComponenteIgnoradoDto[]
}

/**
 * Calcula porcentagem de forma segura (evita NaN, division by zero)
 * Retorna 0 se denominador for 0 ou valores inválidos
 */
export function calcularPercentual(numerador: number, denominador: number): number {
  const num = Number(numerador) || 0
  const den = Number(denominador) || 0
  if (den === 0) return 0
  const pct = (num / den) * 100
  return Number.isFinite(pct) ? Math.min(Math.max(pct, 0), 100) : 0
}

/**
 * Arredonda para 1 casa decimal (padrão das funções SQL)
 */
export function formatarPercentual(valor: number): number {
  return Math.round(valor * 10) / 10
}