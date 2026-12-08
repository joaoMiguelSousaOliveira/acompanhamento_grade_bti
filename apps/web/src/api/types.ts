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
  percentual: number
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
  percentual: number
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
  percentual: number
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

// F08 importar_historico (POST /historico/upload)
export interface EstruturaRecomendada {
  idEstrutura: string
  codigo: string
  nomeMatriz: string
  chTotalMinima: number
  chConcluida: number
  pctConcluido: number
}

export interface ResultadoImportacao {
  aluno: { matricula: string; nome: string; email: string }
  recomendacaoPrincipal: EstruturaRecomendada
  alternativas: EstruturaRecomendada[]
  componentesNaoEncontrados: string[]
  componentesIgnorados: { codigo: string; motivo: string }[]
}
