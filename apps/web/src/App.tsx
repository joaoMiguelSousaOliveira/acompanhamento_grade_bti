import { useEffect, useState } from 'react'
import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { listarEstruturas } from './api/client.ts'
import type { Estrutura } from './api/types.ts'
import type { AlunoAtual } from './aluno.ts'
import Comparar from './pages/Comparar.tsx'
import Grade from './pages/Grade.tsx'
import Historico from './pages/Historico.tsx'
import Liberados from './pages/Liberados.tsx'
import Progresso from './pages/Progresso.tsx'

export default function App() {
  const [estruturas, setEstruturas] = useState<Estrutura[]>([])
  const [matricula, setMatricula] = useState('')
  const [idEstrutura, setIdEstrutura] = useState<number | ''>('')

  // F01: estruturas para o seletor do topo
  useEffect(() => {
    listarEstruturas().then(setEstruturas).catch(() => setEstruturas([]))
  }, [])

  const aluno: AlunoAtual | null =
    /^[0-9]{11}$/.test(matricula) && idEstrutura !== '' ? { matricula, idEstrutura } : null

  const aviso = <p>Envie seu histórico em <NavLink to="/historico">Enviar histórico</NavLink>, ou informe a matrícula e a estrutura no topo.</p>

  // depois do upload, já preenche a barra do topo com o aluno e a estrutura recomendada
  function importado(mat: string, id: number) {
    setMatricula(mat)
    setIdEstrutura(id)
  }

  return (
    <div className="layout">
      <nav className="menu">
        <h1>Grade BTI</h1>
        <NavLink to="/historico">Enviar histórico</NavLink>
        <NavLink to="/grade">Grade</NavLink>
        <NavLink to="/progresso">Progresso</NavLink>
        <NavLink to="/liberados">O que posso cursar</NavLink>
        <NavLink to="/comparar">Comparar estruturas</NavLink>
      </nav>
      <main className="conteudo">
        <div className="barra-aluno">
          <input value={matricula} placeholder="Matrícula" maxLength={11}
                 onChange={e => setMatricula(e.target.value.replace(/\D/g, ''))} />
          <select value={idEstrutura} onChange={e => setIdEstrutura(Number(e.target.value))}>
            <option value="" disabled>Estrutura</option>
            {estruturas.map(e => (
              <option key={e.id_estrutura} value={e.id_estrutura}>{e.nome_matriz}</option>
            ))}
          </select>
        </div>

        <Routes>
          <Route path="/" element={<Navigate to="/historico" />} />
          <Route path="/historico" element={<Historico onImportado={importado} />} />
          <Route path="/grade" element={<Grade />} />
          <Route path="/progresso" element={aluno ? <Progresso aluno={aluno} /> : aviso} />
          <Route path="/liberados" element={aluno ? <Liberados aluno={aluno} /> : aviso} />
          <Route path="/comparar" element={aluno ? <Comparar aluno={aluno} /> : aviso} />
          <Route path="*" element={<Navigate to="/grade" />} />
        </Routes>
      </main>
    </div>
  )
}
