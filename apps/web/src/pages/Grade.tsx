import { useEffect, useState } from 'react'
import { listarEstruturas, listarGrade } from '../api/client.ts'
import type { ComponenteGrade, Estrutura, TipoVinculo } from '../api/types.ts'

export default function Grade() {
  const [estruturas, setEstruturas] = useState<Estrutura[]>([])
  const [idEstrutura, setIdEstrutura] = useState<number | null>(null)
  const [filtro, setFiltro] = useState<TipoVinculo | 'TODOS'>('TODOS')
  const [grade, setGrade] = useState<ComponenteGrade[]>([])
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  // F01: carrega as estruturas uma vez
  useEffect(() => {
    listarEstruturas()
      .then(lista => {
        setEstruturas(lista)
        if (lista.length > 0) setIdEstrutura(lista[0].id_estrutura)
      })
      .catch(e => setErro(e.message))
  }, [])

  // F02: recarrega a grade quando muda a estrutura ou o filtro
  useEffect(() => {
    if (idEstrutura === null) return
    setCarregando(true)
    setErro(null)
    listarGrade(idEstrutura, filtro)
      .then(setGrade)
      .catch(e => setErro(e.message))
      .finally(() => setCarregando(false))
  }, [idEstrutura, filtro])

  const chObrigatoria = grade
    .filter(c => c.tipo === 'OBRIGATORIO')
    .reduce((soma, c) => soma + c.ch_total, 0)

  return (
    <section>
      <h2>Grade curricular</h2>

      <div className="filtros">
        <select value={idEstrutura ?? ''} onChange={e => setIdEstrutura(Number(e.target.value))}>
          {estruturas.map(e => (
            <option key={e.id_estrutura} value={e.id_estrutura}>{e.nome_matriz}</option>
          ))}
        </select>
        <select value={filtro} onChange={e => setFiltro(e.target.value as TipoVinculo | 'TODOS')}>
          <option value="TODOS">Todos</option>
          <option value="OBRIGATORIO">Obrigatórios</option>
          <option value="OPTATIVO">Optativos</option>
        </select>
        {filtro !== 'OPTATIVO' && <span>CH obrigatória: <strong>{chObrigatoria}h</strong></span>}
      </div>

      {erro && <p className="erro">Não foi possível carregar: {erro}</p>}
      {carregando && <p>Carregando...</p>}

      {!carregando && !erro && (
        <table>
          <thead>
            <tr>
              <th>Sem.</th><th>Código</th><th>Nome</th><th>CH</th>
              <th>Tipo</th><th>Pré-requisitos</th><th>Equivalentes</th>
            </tr>
          </thead>
          <tbody>
            {grade.length === 0 && (
              <tr><td colSpan={7}>Nenhum componente.</td></tr>
            )}
            {grade.map(c => (
              <tr key={c.codigo}>
                <td>{c.semestre_oferta || '-'}</td>
                <td>{c.codigo}</td>
                <td>{c.nome}</td>
                <td>{c.ch_total}h</td>
                <td><span className={`tag ${c.tipo.toLowerCase()}`}>{c.tipo}</span></td>
                <td>{c.pre_requisitos ?? '—'}</td>
                <td>{c.equivalentes ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
