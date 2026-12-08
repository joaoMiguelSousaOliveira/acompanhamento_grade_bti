// Chamadas à API (NestJS). Cada função do front corresponde a uma função do banco.
// As rotas ainda precisam ser criadas na API com estes caminhos.
import type {
  AcaoAcompanhamento, ComparacaoEstrutura, ComponenteGrade, ComponenteLiberado,
  EquivalenciaAproveitada, Estrutura, HistoricoEstrutura, Mensagem, NovaConclusao,
  ResultadoImportacao, ProgressoCurso, ProgressoEstrutura, TipoVinculo,
} from './types.ts'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

async function request<T>(caminho: string, opcoes?: RequestInit): Promise<T> {
  const resposta = await fetch(`${BASE_URL}${caminho}`, {
    headers: { 'Content-Type': 'application/json' },
    ...opcoes,
  })
  if (!resposta.ok) {
    const erro = await resposta.json().catch(() => null)
    throw new Error(erro?.message ?? `Erro ${resposta.status}`)
  }
  return resposta.json() as Promise<T>
}

// F01
export const listarEstruturas = () =>
  request<Estrutura[]>('/estruturas')

// F02
export const listarGrade = (idEstrutura: number, tipo: TipoVinculo | 'TODOS' = 'TODOS') =>
  request<ComponenteGrade[]>(`/estruturas/${idEstrutura}/grade?tipo=${tipo}`)

// F03
export const progressoEstrutura = (matricula: string, idEstrutura: number) =>
  request<ProgressoEstrutura>(`/alunos/${matricula}/estruturas/${idEstrutura}/progresso`)

// F04
export const componentesLiberados = (matricula: string, idEstrutura: number) =>
  request<ComponenteLiberado[]>(`/alunos/${matricula}/estruturas/${idEstrutura}/liberados`)

// F05
export const equivalenciasAproveitadas = (matricula: string, idEstrutura: number) =>
  request<EquivalenciaAproveitada[]>(`/alunos/${matricula}/estruturas/${idEstrutura}/equivalencias`)

// F06
export const compararEstruturas = (matricula: string) =>
  request<ComparacaoEstrutura[]>(`/alunos/${matricula}/comparar`)

// F07
export const progressoCurso = (matricula: string) =>
  request<ProgressoCurso>(`/alunos/${matricula}/progresso`)

// F09
export const acompanharEstrutura = (matricula: string, idEstrutura: number, acao: AcaoAcompanhamento) =>
  request<HistoricoEstrutura[]>(`/alunos/${matricula}/estruturas/${idEstrutura}/acompanhamento`, {
    method: 'POST', body: JSON.stringify({ acao }),
  })

// F10
export const registrarConclusao = (matricula: string, conclusao: NovaConclusao) =>
  request<Mensagem>(`/alunos/${matricula}/conclusoes`, { method: 'POST', body: JSON.stringify(conclusao) })

// F11
export const removerConclusao = (matricula: string, idComponente: number) =>
  request<Mensagem>(`/alunos/${matricula}/conclusoes/${idComponente}`, { method: 'DELETE' })

// F14
export const historicoEstruturas = (matricula: string) =>
  request<HistoricoEstrutura[]>(`/alunos/${matricula}/estruturas`)

// F08: envia o PDF do histórico do SIGAA (multipart, campo "file")
export async function importarHistorico(arquivo: File): Promise<ResultadoImportacao> {
  const dados = new FormData()
  dados.append('file', arquivo)
  const resposta = await fetch(`${BASE_URL}/historico/upload`, { method: 'POST', body: dados })
  if (!resposta.ok) {
    const erro = await resposta.json().catch(() => null)
    throw new Error(erro?.message ?? `Erro ${resposta.status}`)
  }
  return resposta.json() as Promise<ResultadoImportacao>
}
