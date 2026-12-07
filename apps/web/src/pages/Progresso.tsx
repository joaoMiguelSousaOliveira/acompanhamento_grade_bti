import { useEffect, useState } from 'react'
import { equivalenciasAproveitadas, progressoCurso, progressoEstrutura } from '../api/client.ts'
import type { EquivalenciaAproveitada, ProgressoCurso, ProgressoEstrutura } from '../api/types.ts'
import type { AlunoAtual } from '../aluno.ts'

function Barra({ percentual }: { percentual: number }) {
  const valor = Math.min(Math.max(Number(percentual) || 0, 0), 100)
  return (
    <div className="barra"><div className="barra-preenchida" style={{ width: `${valor}%` }} /></div>
  )
}

export default function Progresso({ aluno }: { aluno: AlunoAtual }) {
  const [curso, setCurso] = useState<ProgressoCurso | null>(null)
  const [estrutura, setEstrutura] = useState<ProgressoEstrutura | null>(null)
  const [equivalencias, setEquivalencias] = useState<EquivalenciaAproveitada[]>([])
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    setErro(null)
    Promise.all([
      progressoCurso(aluno.matricula),                                   // F07
      progressoEstrutura(aluno.matricula, aluno.idEstrutura),            // F03
      equivalenciasAproveitadas(aluno.matricula, aluno.idEstrutura),     // F05
    ])
      .then(([c, e, q]) => { setCurso(c); setEstrutura(e); setEquivalencias(q) })
      .catch(e => setErro(e.message))
  }, [aluno])

  if (erro) return <p className="erro">Não foi possível carregar: {erro}</p>
  if (!curso || !estrutura) return <p>Carregando...</p>

  return (
    <section>
      <h2>Progresso</h2>

      <div className="cartoes">
        <div className="cartao">
          <h3>Curso (carga mínima da matriz)</h3>
          <p className="numero">{curso.percentual}%</p>
          <Barra percentual={curso.percentual} />
          <p>{curso.horas_concluidas}h de {curso.ch_total_minima}h · faltam {curso.horas_restantes}h</p>
          <small>Estimativa: a integralização oficial é do SIGAA.</small>
        </div>

        <div className="cartao">
          <h3>Obrigatórias da estrutura</h3>
          <p className="numero">{estrutura.percentual}%</p>
          <Barra percentual={estrutura.percentual} />
          <p>{estrutura.horas_cumpridas}h de {estrutura.ch_obrigatoria}h · faltam {estrutura.horas_restantes}h</p>
        </div>
      </div>

      <h3>Cumpridos por equivalência</h3>
      {equivalencias.length === 0 ? (
        <p>Nenhum componente cumprido por equivalência.</p>
      ) : (
        <table>
          <thead>
            <tr><th>Componente da estrutura</th><th>Tipo</th><th>Cumprido com</th><th>Modalidade</th><th>Semestre</th></tr>
          </thead>
          <tbody>
            {equivalencias.map((q, i) => (
              <tr key={`${q.componente_estrutura}-${q.concluido_codigo}-${i}`}>
                <td>{q.componente_estrutura} · {q.nome_estrutura}</td>
                <td><span className={`tag ${q.tipo.toLowerCase()}`}>{q.tipo}</span></td>
                <td>{q.concluido_codigo} · {q.concluido_nome}</td>
                <td>{q.modalidade}</td>
                <td>{q.semestre_conclusao}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
