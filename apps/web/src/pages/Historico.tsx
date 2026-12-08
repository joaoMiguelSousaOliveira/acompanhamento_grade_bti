import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { importarHistorico } from '../api/client.ts'
import type { ResultadoImportacao } from '../api/types.ts'

interface Props {
  onImportado: (matricula: string, idEstrutura: number) => void
}

export default function Historico({ onImportado }: Props) {
  const navigate = useNavigate()
  const [arquivo, setArquivo] = useState<File | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [resultado, setResultado] = useState<ResultadoImportacao | null>(null)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!arquivo) return
    setEnviando(true)
    setErro(null)
    setResultado(null)
    try {
      const r = await importarHistorico(arquivo)
      setResultado(r)
      onImportado(r.aluno.matricula, Number(r.recomendacaoPrincipal.idEstrutura))
    } catch (err) {
      setErro((err as Error).message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section>
      <h2>Enviar histórico</h2>
      <p className="ajuda">
        Baixe o seu histórico escolar em PDF no SIGAA e envie aqui.
        O site lê sua matrícula e os componentes aprovados.
      </p>

      <form className="upload" onSubmit={enviar}>
        <input type="file" accept="application/pdf"
               onChange={e => setArquivo(e.target.files?.[0] ?? null)} />
        <button type="submit" disabled={!arquivo || enviando}>
          {enviando ? 'Lendo o histórico...' : 'Enviar'}
        </button>
      </form>

      {erro && <p className="erro">Não foi possível importar: {erro}</p>}

      {resultado && (
        <div className="resultado">
          <p className="info">
            Histórico de <strong>{resultado.aluno.nome}</strong> ({resultado.aluno.matricula}) importado.
          </p>

          <h3>Estrutura mais próxima de você</h3>
          <div className="cartao">
            <strong>{resultado.recomendacaoPrincipal.nomeMatriz}</strong>
            <p>{resultado.recomendacaoPrincipal.pctConcluido}% concluído
              ({resultado.recomendacaoPrincipal.chConcluida}h de {resultado.recomendacaoPrincipal.chTotalMinima}h)</p>
          </div>

          {resultado.alternativas.length > 0 && (
            <>
              <h3>Outras estruturas</h3>
              <table>
                <thead><tr><th>Estrutura</th><th>%</th><th>Horas</th></tr></thead>
                <tbody>
                  {resultado.alternativas.map(a => (
                    <tr key={a.idEstrutura}>
                      <td>{a.nomeMatriz}</td>
                      <td>{a.pctConcluido}%</td>
                      <td>{a.chConcluida}h de {a.chTotalMinima}h</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          {(resultado.componentesNaoEncontrados.length > 0 || resultado.componentesIgnorados.length > 0) && (
            <details>
              <summary>
                Não importados: {resultado.componentesNaoEncontrados.length} não encontrados na base,{' '}
                {resultado.componentesIgnorados.length} ignorados (reprovação, trancamento...)
              </summary>
              {resultado.componentesNaoEncontrados.length > 0 &&
                <p>Não encontrados: {resultado.componentesNaoEncontrados.join(', ')}</p>}
              {resultado.componentesIgnorados.length > 0 &&
                <ul>{resultado.componentesIgnorados.map((c, i) => <li key={i}>{c.codigo}: {c.motivo}</li>)}</ul>}
            </details>
          )}

          <button onClick={() => navigate('/progresso')}>Ver meu progresso</button>
        </div>
      )}
    </section>
  )
}
