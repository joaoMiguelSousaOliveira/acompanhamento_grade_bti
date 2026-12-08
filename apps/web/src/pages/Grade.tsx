import { useEffect, useState } from 'react';
import { listarEstruturas, listarGrade } from '../api/client.ts';
import type { ComponenteGrade, Estrutura, TipoVinculo } from '../api/types.ts';
import { GradeVisual } from '../components/ui/grade-visual.tsx';
import { StatCard } from '../components/ui/progress-ring.tsx';

export default function Grade() {
  const [estruturas, setEstruturas] = useState<Estrutura[]>([]);
  const [idEstrutura, setIdEstrutura] = useState<string>('');
  const [filtro, setFiltro] = useState<TipoVinculo | 'TODOS'>('TODOS');
  const [grade, setGrade] = useState<ComponenteGrade[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [visao, setVisao] = useState<'grid' | 'tabela'>('grid');

  useEffect(() => {
    listarEstruturas()
      .then((lista) => {
        setEstruturas(lista);
        if (lista.length > 0) setIdEstrutura(lista[0].id_estrutura.toString());
      })
      .catch((e) => setErro(e.message));
  }, []);

  useEffect(() => {
    if (!idEstrutura) return;
    setCarregando(true);
    setErro(null);
    listarGrade(Number(idEstrutura), filtro)
      .then(setGrade)
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, [idEstrutura, filtro]);

  const chObrigatoria = grade
    .filter((c) => c.tipo === 'OBRIGATORIO')
    .reduce((soma, c) => soma + c.ch_total, 0);

  const chOptativa = grade
    .filter((c) => c.tipo === 'OPTATIVO')
    .reduce((soma, c) => soma + c.ch_total, 0);

  const chComplementar = grade
    .filter((c) => c.tipo === 'COMPLEMENTAR')
    .reduce((soma, c) => soma + c.ch_total, 0);

  return (
    <section className="space-y-8 animate-fade-in">
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Grade curricular</h2>
          <p className="text-slate-600 mt-2">
            Visualize os componentes de cada estrutura curricular.
          </p>
        </div>
        <div className="flex items-center gap-2 lg:ml-auto">
          <div className="hidden sm:flex bg-slate-100 rounded-lg p-1" role="group" aria-label="Tipo de visualização">
            <button
              onClick={() => setVisao('grid')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                visao === 'grid' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
              aria-pressed={visao === 'grid'}
              title="Visualização em cards"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </button>
            <button
              onClick={() => setVisao('tabela')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                visao === 'tabela' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
              aria-pressed={visao === 'tabela'}
              title="Visualização em tabela"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 items-end">
        <div className="flex-1">
          <label className="block text-xs font-medium text-slate-500 mb-1">
            Estrutura
          </label>
          <select
            className="select"
            value={idEstrutura}
            onChange={(e) => setIdEstrutura(e.target.value)}
          >
            <option value="">Selecionar estrutura</option>
            {estruturas.map((e) => (
              <option key={e.id_estrutura} value={e.id_estrutura.toString()}>
                {e.nome_matriz}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <label className="block text-xs font-medium text-slate-500 mb-1">
            Tipo de vínculo
          </label>
          <select
            className="select"
            value={filtro}
            onChange={(e) => setFiltro(e.target.value as TipoVinculo | 'TODOS')}
          >
            <option value="TODOS">Todos</option>
            <option value="OBRIGATORIO">Obrigatórios</option>
            <option value="OPTATIVO">Optativos</option>
            <option value="COMPLEMENTAR">Complementares</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Total de componentes"
          value={grade.length}
          subtitle={filtro !== 'TODOS' ? `Filtrado: ${filtro}` : 'Todos os tipos'}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          }
        />
        <StatCard
          label="Carga horária obrigatória"
          value={`${chObrigatoria}h`}
          subtitle="Componentes obrigatórios"
          variant="highlight"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          label="Carga optativa + complementar"
          value={`${chOptativa + chComplementar}h`}
          subtitle={`Opt: ${chOptativa}h · Comp: ${chComplementar}h`}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </div>

      {erro && (
        <div className="alert alert-error">
          <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <span>Não foi possível carregar: {erro}</span>
        </div>
      )}

      {carregando && (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
          <span className="sr-only">Carregando...</span>
        </div>
      )}

      {!carregando && !erro && (
        <div className="card overflow-hidden">
          {visao === 'grid' ? (
            <GradeVisual
              componentes={grade}
              className="p-6"
              showLegend={true}
            />
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Sem.</th>
                    <th>Código</th>
                    <th>Nome</th>
                    <th>CH</th>
                    <th>Tipo</th>
                    <th>Pré-requisitos</th>
                    <th>Equivalentes</th>
                  </tr>
                </thead>
                <tbody>
                  {grade.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                        Nenhum componente encontrado.
                      </td>
                    </tr>
                  )}
                  {grade.map((c) => (
                    <tr key={c.codigo}>
                      <td>{c.semestre_oferta ?? '-'}</td>
                      <td className="font-mono">{c.codigo}</td>
                      <td>{c.nome}</td>
                      <td>{c.ch_total}h</td>
                      <td>
                        <span className={`badge ${
                          c.tipo === 'OBRIGATORIO' ? 'badge-obrigatorio'
                          : c.tipo === 'OPTATIVO' ? 'badge-optativo'
                          : 'badge-complementar'
                        }`}>
                          {c.tipo}
                        </span>
                      </td>
                      <td>{c.pre_requisitos ?? '—'}</td>
                      <td>{c.equivalentes ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}