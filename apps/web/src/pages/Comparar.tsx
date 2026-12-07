import { useEffect, useState } from 'react'
import { compararEstruturas } from '../api/client.ts'
import type { ComparacaoEstrutura } from '../api/types.ts'
import type { AlunoAtual } from '../aluno.ts'

export default function Comparar({ aluno }: { aluno: AlunoAtual }) {
  const [lista, setLista] = useState<ComparacaoEstrutura[]>([])
  const [erro, setErro] = useState<string | null>(null)
  const [carregando, setCarregando] = useState(true)

  // F06
  useEffect(() => {
    compararEstruturas(aluno.matricula)
      .then(l => setLista([...l].sort((a, b) => Number(b.percentual) - Number(a.percentual))))
      .catch(e => setErro(e.message))
      .finally(() => setCarregando(false))
  }, [aluno])

  if (erro) return <p className="erro">Não foi possível carregar: {erro}</p>
  if (carregando) return <p>Carregando...</p>

  return (
    <section>
      <h2>Comparar estruturas</h2>
      <table>
        <thead>
          <tr><th>Estrutura</th><th>Obrigatórias</th><th>Cumpridas</th><th>%</th><th>Faltam</th><th>Sigo</th></tr>
        </thead>
        <tbody>
          {lista.map(e => (
            <tr key={e.id_estrutura} className={e.id_estrutura === aluno.idEstrutura ? 'destaque' : ''}>
              <td>{e.nome_matriz}</td>
              <td>{e.ch_obrigatoria}h</td>
              <td>{e.horas_cumpridas}h</td>
              <td>{e.percentual}%</td>
              <td>{e.faltantes}</td>
              <td>{e.acompanha ? (e.data_fim ? 'já segui' : 'sim') : ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
