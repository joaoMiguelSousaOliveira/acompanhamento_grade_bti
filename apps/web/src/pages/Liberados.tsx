import { useCallback, useEffect, useState } from "react";
import { componentesLiberados, registrarConclusao } from "../api/client.ts";
import type { ComponenteLiberado } from "../api/types.ts";
import type { AlunoAtual } from "../aluno.ts";
import { ProgressBar, StatCard } from "../components/ui/progress-ring.tsx";
import { cn } from "../lib/utils";

function semestreAtual() {
  const hoje = new Date();
  return `${hoje.getFullYear()}.${hoje.getMonth() < 6 ? 1 : 2}`;
}

export default function Liberados({ aluno }: { aluno: AlunoAtual }) {
  const [lista, setLista] = useState<ComponenteLiberado[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [semestre, setSemestre] = useState(semestreAtual());
  const [filtroTipo, setFiltroTipo] = useState<'TODOS' | 'OBRIGATORIO' | 'OPTATIVO' | 'COMPLEMENTAR'>('TODOS');
  const [expandidos, setExpandidos] = useState<Set<number>>(new Set());

  const carregar = useCallback(() => {
    setCarregando(true);
    setErro(null);
    componentesLiberados(aluno.matricula, aluno.idEstrutura)
      .then(setLista)
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, [aluno]);

  useEffect(carregar, [carregar]);

  async function concluir(c: ComponenteLiberado) {
    if (!/^[0-9]{4}\.[12]$/.test(semestre)) {
      setMensagem("Semestre inválido: use AAAA.P (ex.: 2025.1).");
      return;
    }
    try {
      const r = await registrarConclusao(aluno.matricula, {
        id_componente: c.id_componente,
        semestre_conclusao: semestre,
      });
      setMensagem(`${c.codigo}: ${r.mensagem}`);
      carregar();
    } catch (err) {
      setMensagem(`${c.codigo}: ${(err as Error).message}`);
    }
  }

  function toggleExpandido(id: number) {
    setExpandidos((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const filtrados = lista.filter((c) => filtroTipo === 'TODOS' || c.tipo === filtroTipo);
  const obrigatorios = filtrados.filter((c) => c.tipo === 'OBRIGATORIO');
  const optativos = filtrados.filter((c) => c.tipo === 'OPTATIVO');
  const complementares = filtrados.filter((c) => c.tipo === 'COMPLEMENTAR');
  const chTotal = filtrados.reduce((s, c) => s + c.ch_total, 0);
  const chObrigatoria = obrigatorios.reduce((s, c) => s + c.ch_total, 0);

  return (
    <section className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">O que posso cursar</h2>
          <p className="text-slate-600 mt-1">Componentes com pré-requisitos satisfeitos para o semestre selecionado.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="flex-1 sm:w-56">
            <label className="block text-xs font-medium text-slate-500 mb-1">Semestre de conclusão</label>
            <input
              value={semestre}
              onChange={(e) => setSemestre(e.target.value)}
              placeholder="2025.1"
              className="input"
            />
          </div>
          <div className="flex-1 sm:w-56">
            <label className="block text-xs font-medium text-slate-500 mb-1">Filtrar por tipo</label>
            <select
              value={filtroTipo}
              onChange={(e) => setFiltroTipo(e.target.value as typeof filtroTipo)}
              className="select"
            >
              <option value="TODOS">Todos</option>
              <option value="OBRIGATORIO">Obrigatórios</option>
              <option value="OPTATIVO">Optativos</option>
              <option value="COMPLEMENTAR">Complementares</option>
            </select>
          </div>
        </div>
      </div>

      {/* Resumo cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total liberado"
          value={filtrados.length}
          subtitle={`${chTotal}h totais`}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          }
        />
        <StatCard
          label="Obrigatórios"
          value={obrigatorios.length}
          subtitle={`${chObrigatoria}h`}
          variant="highlight"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          label="Optativos"
          value={optativos.length}
          subtitle={`${optativos.reduce((s, c) => s + c.ch_total, 0)}h`}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          }
        />
        <StatCard
          label="Complementares"
          value={complementares.length}
          subtitle={`${complementares.reduce((s, c) => s + c.ch_total, 0)}h`}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </div>

      {/* Progresso visual das obrigatórias */}
      {obrigatorios.length > 0 && (
        <div className="card bg-blue-50 border-blue-200">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider">Progresso das obrigatórias liberadas</h3>
            <span className="text-lg font-bold text-blue-900">{obrigatorios.length} disciplinas disponíveis</span>
          </div>
          <ProgressBar
            percentual={100}
            height={8}
            barClassName="bg-blue-500"
            trackClassName="bg-blue-100"
            showLabel
            labelClassName="text-sm font-medium text-blue-900"
            className="mb-2"
          />
          <p className="text-sm text-blue-800">
            Todas as {obrigatorios.length} obrigatórias com pré-requisitos satisfeitos podem ser cursadas neste semestre.
          </p>
        </div>
      )}

      {mensagem && (
        <div className="alert alert-info">
          <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          {mensagem}
        </div>
      )}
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
          {filtrados.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <svg className="mx-auto h-16 w-16 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="mt-4 text-lg">Nenhum componente liberado</p>
              <p className="text-sm mt-1">Verifique o semestre ou altere o filtro de tipo</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {filtrados.map((c) => {
                const isExpanded = expandidos.has(c.id_componente);
                const badgeClass = c.tipo === 'OBRIGATORIO'
                  ? 'badge-obrigatorio'
                  : c.tipo === 'OPTATIVO'
                  ? 'badge-optativo'
                  : 'badge-complementar';

                return (
                  <article key={c.id_componente} className="hover:bg-slate-50/50 transition-colors">
                    <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div className="flex items-start gap-4 flex-1 min-w-0">
                        <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-slate-100 shrink-0">
                          <span className="font-mono text-sm font-semibold text-slate-900">{c.semestre_oferta || '—'}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className="font-mono text-base font-semibold text-slate-900">{c.codigo}</span>
                            <span className={`badge ${badgeClass}`}>
                              {c.tipo}
                            </span>
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                              {c.modalidade}
                            </span>
                          </div>
                          <h4 className="font-medium text-slate-900 truncate">{c.nome}</h4>
                          <p className="text-sm text-slate-500 mt-0.5">{c.ch_total}h • Semestre oferta: {c.semestre_oferta || 'não definido'}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 sm:ml-4">
                        <button
                          onClick={() => toggleExpandido(c.id_componente)}
                          className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                          aria-expanded={isExpanded}
                          aria-controls={`detalhes-${c.id_componente}`}
                        >
                          <svg className={cn("w-5 h-5 transition-transform", isExpanded && "rotate-180")} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>
                        <button
                          onClick={() => concluir(c)}
                          className="btn btn-primary whitespace-nowrap"
                        >
                          Concluí
                        </button>
                      </div>
                    </div>

                    <div
                      id={`detalhes-${c.id_componente}`}
                      className={cn("overflow-hidden transition-all duration-200", isExpanded ? "max-h-96 opacity-100" : "max-h-0 opacity-0")}
                      aria-hidden={!isExpanded}
                    >
                      <div className="px-6 pb-6 border-t border-slate-100 bg-slate-50/50">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                          <div className="sm:col-span-2 space-y-4">
                            <div>
                              <label className="block text-xs font-medium text-slate-500 mb-1">Pré-requisitos (verificar no SIGAA)</label>
                              <p className="text-sm text-slate-600 font-mono bg-white p-3 rounded border border-slate-200">
                                Consulte o SIGAA para ver os pré-requisitos detalhados de {c.codigo}
                              </p>
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-slate-500 mb-1">Observações</label>
                              <p className="text-sm text-slate-600">
                                Componente liberado com base nos pré-requisitos já concluídos no seu histórico.
                                Confira se há restrições de turma, horário ou vagas no momento da matrícula.
                              </p>
                            </div>
                          </div>
                          <div className="space-y-3">
                            <div className="p-4 bg-white rounded-lg border border-slate-200 text-center">
                              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Carga horária</p>
                              <p className="text-2xl font-bold text-slate-900">{c.ch_total}h</p>
                            </div>
                            <div className="p-4 bg-white rounded-lg border border-slate-200 text-center">
                              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Semestre ideal</p>
                              <p className="text-lg font-bold text-slate-900 font-mono">{c.semestre_oferta || '—'}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}