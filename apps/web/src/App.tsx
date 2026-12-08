import { useEffect, useState } from 'react';
import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { listarEstruturas } from './api/client.ts';
import type { Estrutura } from './api/types.ts';
import type { AlunoAtual } from './aluno.ts';
import Comparar from './pages/Comparar.tsx';
import Grade from './pages/Grade.tsx';
import Liberados from './pages/Liberados.tsx';
import Progresso from './pages/Progresso.tsx';
import UploadHistorico from './pages/UploadHistorico.tsx';

export default function App() {
  const [estruturas, setEstruturas] = useState<Estrutura[]>([]);
  const [matricula, setMatricula] = useState('');
  const [idEstrutura, setIdEstrutura] = useState<string | null>(null);

  useEffect(() => {
    listarEstruturas().then(setEstruturas).catch(() => setEstruturas([]));
  }, []);

  const aluno: AlunoAtual | null =
    /^[0-9]{11}$/.test(matricula) && idEstrutura !== null
      ? { matricula, idEstrutura: Number(idEstrutura) }
      : null;

  const aviso = (
    <div className="alert alert-info">
      <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
      </svg>
      <div>
        <h2 className="font-bold text-slate-900">Atenção</h2>
        <p className="text-slate-600 mt-1">
          Informe a matrícula (11 dígitos) e a estrutura no topo da página.
        </p>
      </div>
    </div>
  );

  return (
    <div className="layout">
      <nav className="menu">
        <h1>Grade BTI</h1>
        <NavLink to="/grade" end className={({ isActive }) => (isActive ? "bg-slate-700 text-white" : "text-slate-300 hover:bg-slate-800")}>
          Grade
        </NavLink>
        <NavLink to="/progresso" className={({ isActive }) => (isActive ? "bg-slate-700 text-white" : "text-slate-300 hover:bg-slate-800")}>
          Progresso
        </NavLink>
        <NavLink to="/liberados" className={({ isActive }) => (isActive ? "bg-slate-700 text-white" : "text-slate-300 hover:bg-slate-800")}>
          O que posso cursar
        </NavLink>
        <NavLink to="/comparar" className={({ isActive }) => (isActive ? "bg-slate-700 text-white" : "text-slate-300 hover:bg-slate-800")}>
          Comparar estruturas
        </NavLink>
        <NavLink to="/upload-historico" className={({ isActive }) => (isActive ? "bg-slate-700 text-white" : "text-slate-300 hover:bg-slate-800")}>
          Upload de histórico
        </NavLink>
      </nav>
      <main className="conteudo">
        <div className="barra-aluno">
          <div className="flex-1">
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Matrícula
            </label>
            <input
              className="input"
              value={matricula}
              placeholder="Matrícula (11 dígitos)"
              maxLength={11}
              onChange={(e) => setMatricula(e.target.value.replace(/\D/g, ''))}
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Estrutura
            </label>
            <select
              className="select"
              value={idEstrutura ?? ''}
              onChange={(e) => setIdEstrutura(e.target.value)}
            >
              <option value="" disabled>
                Selecionar estrutura
              </option>
              {estruturas.map((e) => (
                <option key={e.id_estrutura} value={e.id_estrutura}>
                  {e.nome_matriz}
                </option>
              ))}
            </select>
          </div>
          <button disabled className="btn btn-primary">
            Conectar
          </button>
        </div>

        <Routes>
          <Route path="/" element={<Navigate to="/grade" />} />
          <Route path="/grade" element={<Grade />} />
          <Route
            path="/progresso"
            element={aluno ? <Progresso aluno={aluno} /> : aviso}
          />
          <Route
            path="/liberados"
            element={aluno ? <Liberados aluno={aluno} /> : aviso}
          />
          <Route
            path="/comparar"
            element={aluno ? <Comparar aluno={aluno} /> : aviso}
          />
          <Route path="/upload-historico" element={<UploadHistorico />} />
          <Route path="*" element={<Navigate to="/grade" />} />
        </Routes>
      </main>
    </div>
  );
}