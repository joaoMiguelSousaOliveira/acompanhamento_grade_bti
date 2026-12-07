import { useCallback, useEffect, useState } from 'react'
import { componentesLiberados, registrarConclusao } from '../api/client.ts'
import type { ComponenteLiberado } from '../api/types.ts'
import type { AlunoAtual } from '../aluno.ts'

// semestre atual no formato AAAA.P
function semestreAtual() {
  const hoje = new Date()
  return `${hoje.getFullYear()}.${hoje.getMonth() < 6 ? 1 : 2}`
}

export default function Liberados({ aluno }: { aluno: AlunoAtual }) {
  const [lista, setLista] = useState<ComponenteLiberado[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [mensagem, setMensagem] = useState<string | null>(null)
  const [semestre, setSemestre] = useState(semestreAtual())

  // F04
  const carregar = useCallback(() => {
    setCarregando(true)
    setErro(null)
    componentesLiberados(aluno.matricula, aluno.idEstrutura)
      .then(setLista)
      .catch(e => setErro(e.message))
      .finally(() => setCarregando(false))
  }, [aluno])

  useEffect(carregar, [carregar])

  // F10: marca como concluído e recarrega a lista
  async function concluir(c: ComponenteLiberado) {
    if (!/^[0-9]{4}\.[12]$/.test(semestre)) {
      setMensagem('Semestre inválido: use AAAA.P (ex.: 2025.1).')
      return
    }
    try {
      const r = await registrarConclusao(aluno.matricula, {
        id_componente: c.id_componente, semestre_conclusao: semestre,
      })
      setMensagem(`${c.codigo}: ${r.mensagem}`)
      carregar()
    } catch (err) {
      setMensagem(`${c.codigo}: ${(err as Error).message}`)
    }
  }

  return (
    <section>
      <h2>O que posso cursar</h2>

      <div className="filtros">
        <label>
          Semestre de conclusão{' '}
          <input value={semestre} onChange={e => setSemestre(e.target.value)} size={7} />
        </label>
      </div>

      {mensagem && <p className="info">{mensagem}</p>}
      {erro && <p className="erro">Não foi possível carregar: {erro}</p>}
      {carregando && <p>Carregando...</p>}

      {!carregando && !erro && (
        <table>
          <thead>
            <tr><th>Sem.</th><th>Código</th><th>Nome</th><th>CH</th><th>Tipo</th><th>Modalidade</th><th></th></tr>
          </thead>
          <tbody>
            {lista.length === 0 && <tr><td colSpan={7}>Nenhum componente liberado.</td></tr>}
            {lista.map(c => (
              <tr key={c.id_componente}>
                <td>{c.semestre_oferta || '-'}</td>
                <td>{c.codigo}</td>
                <td>{c.nome}</td>
                <td>{c.ch_total}h</td>
                <td><span className={`tag ${c.tipo.toLowerCase()}`}>{c.tipo}</span></td>
                <td>{c.modalidade}</td>
                <td><button onClick={() => concluir(c)}>Concluí</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
