import { useEffect, useState } from 'react';
import { equivalenciasAproveitadas, progressoCurso, progressoEstrutura } from '../api/client.ts';
import type { EquivalenciaAproveitada, ProgressoCurso, ProgressoEstrutura } from '../api/types.ts';
import { calcularPercentual, formatarPercentual } from '../api/types.ts';
import type { AlunoAtual } from '../aluno.ts';
import { ProgressRing, ProgressBar, StatCard } from '../components/ui/progress-ring.tsx';
import { cn } from '../lib/utils';

export default function Progresso({ aluno }: { aluno: AlunoAtual }) {
  const [curso, setCurso] = useState<ProgressoCurso | null>(null);
  const [estrutura, setEstrutura] = useState<ProgressoEstrutura | null>(null);
  const [equivalencias, setEquivalencias] = useState<EquivalenciaAproveitada[]>([]);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    setErro(null);
    Promise.all([
      progressoCurso(aluno.matricula),
      progressoEstrutura(aluno.matricula, aluno.idEstrutura),
      equivalenciasAproveitadas(aluno.matricula, aluno.idEstrutura),
    ])
      .then(([c, e, q]) => { setCurso(c); setEstrutura(e); setEquivalencias(q) })
      .catch((e) => setErro(e.message));
  }, [aluno]);

  if (erro) return (
    <div className="alert alert-error">
      <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
      </svg>
      <span>Não foi possível carregar: {erro}</span>
    </div>
  );
  if (!curso || !estrutura) return (
    <div className="flex items-center justify-center py-12">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      <span className="sr-only">Carregando...</span>
    </div>
  );

  // Calcular porcentagens LOCALMENTE a partir das horas brutas
  const pctCurso = formatarPercentual(calcularPercentual(curso.horas_concluidas, curso.ch_total_minima));
  const pctEstrutura = formatarPercentual(calcularPercentual(estrutura.horas_cumpridas, estrutura.ch_obrigatoria));

  const horasConcluidas = Number(curso.horas_concluidas) || 0;
  const chTotalMinima = Number(curso.ch_total_minima) || 0;
  const horasRestantesCurso = Number(curso.horas_restantes) || 0;
  const horasCumpridas = Number(estrutura.horas_cumpridas) || 0;
  const chObrigatoria = Number(estrutura.ch_obrigatoria) || 0;
  const horasRestantesEstrutura = Number(estrutura.horas_restantes) || 0;

  const corCurso = pctCurso >= 75 ? "text-emerald-600" : pctCurso >= 50 ? "text-blue-600" : pctCurso >= 25 ? "text-amber-600" : "text-red-600";
  const corEstrutura = pctEstrutura >= 75 ? "text-emerald-600" : pctEstrutura >= 50 ? "text-blue-600" : pctEstrutura >= 25 ? "text-amber-600" : "text-red-600";
  const corCursoBg = corCurso.replace('text-', '').replace('-600', '-500');
  const corEstruturaBg = corEstrutura.replace('text-', '').replace('-600', '-500');

  // Detectar se dados são inválidos (denominador zero)
  const cursoInvalido = chTotalMinima === 0;
  const estruturaInvalida = chObrigatoria === 0;

  return (
    <section className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Progresso acadêmico</h2>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <span className="px-3 py-1 bg-slate-100 rounded-full font-mono">{aluno.matricula}</span>
          <span>Estrutura #{aluno.idEstrutura}</span>
        </div>
      </div>

      {/* Cards de resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Progresso do curso"
          value={cursoInvalido ? "—" : `${pctCurso}%`}
          subtitle={cursoInvalido
            ? "Carga mínima da matriz não definida"
            : `${horasConcluidas}h de ${chTotalMinima}h`}
          variant="highlight"
          trend={cursoInvalido ? null : { value: 0, label: "Carga mínima da matriz" }}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          label="Obrigatórias da estrutura"
          value={estruturaInvalida ? "—" : `${pctEstrutura}%`}
          subtitle={estruturaInvalida
            ? "Carga obrigatória não definida"
            : `${horasCumpridas}h de ${chObrigatoria}h`}
          variant="highlight"
          trend={estruturaInvalida ? null : { value: 0, label: "Faltam: " + horasRestantesEstrutura + "h" }}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          label="Total concluído"
          value={`${horasConcluidas}h`}
          subtitle="Horas validadas"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          }
        />
        <StatCard
          label="Por equivalência"
          value={equivalencias.length}
          subtitle="Componentes aproveitados"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          }
        />
      </div>

      {/* Avisos se dados inválidos */}
      {(cursoInvalido || estruturaInvalida) && (
        <div className="alert alert-warning">
          <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <div>
            <p className="font-medium text-amber-900">Dados incompletos</p>
            <p className="text-sm text-amber-800 mt-1">
              {cursoInvalido && "Carga horária mínima da matriz não está definida no banco. "}
              {estruturaInvalida && "Carga horária obrigatória da estrutura não está definida. "}
              O progresso não pode ser calculado.
            </p>
          </div>
        </div>
      )}

      {/* Gráficos de progresso grandes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider">Progresso do curso (carga mínima da matriz)</h3>
            <span className={cn("text-3xl font-bold", corCurso)}>{cursoInvalido ? "—" : `${pctCurso}%`}</span>
          </div>
          <div className="flex justify-center mb-6">
            <ProgressRing
              percentual={pctCurso}
              size={160}
              strokeWidth={12}
              strokeClassName={corCursoBg}
              trackClassName="text-slate-200"
              showLabel={false}
            />
          </div>
          <div className="grid grid-cols-3 gap-4 text-center pt-4 border-t border-slate-200">
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-2xl font-bold text-slate-900">{horasConcluidas}h</p>
              <p className="text-xs text-slate-500">Concluídas</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-2xl font-bold text-slate-900">{chTotalMinima || "—"}h</p>
              <p className="text-xs text-slate-500">Total mínima</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-2xl font-bold text-red-600">{horasRestantesCurso || "—"}h</p>
              <p className="text-xs text-slate-500">Restantes</p>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-4 text-center">
            Estimativa: a integralização oficial é do SIGAA.
          </p>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider">Obrigatórias da estrutura</h3>
            <span className={cn("text-3xl font-bold", corEstrutura)}>{estruturaInvalida ? "—" : `${pctEstrutura}%`}</span>
          </div>
          <div className="flex justify-center mb-6">
            <ProgressRing
              percentual={pctEstrutura}
              size={160}
              strokeWidth={12}
              strokeClassName={corEstruturaBg}
              trackClassName="text-slate-200"
              showLabel={false}
            />
          </div>
          <div className="grid grid-cols-3 gap-4 text-center pt-4 border-t border-slate-200">
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-2xl font-bold text-slate-900">{horasCumpridas}h</p>
              <p className="text-xs text-slate-500">Cumpridas</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-2xl font-bold text-slate-900">{chObrigatoria || "—"}h</p>
              <p className="text-xs text-slate-500">Total obrigatórias</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-2xl font-bold text-red-600">{horasRestantesEstrutura || "—"}h</p>
              <p className="text-xs text-slate-500">Faltam</p>
            </div>
          </div>
        </div>
      </div>

      {/* Barras de progresso compactas */}
      {!cursoInvalido && !estruturaInvalida && (
        <div className="card">
          <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-4">Visão comparativa</h3>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="font-medium text-slate-700">Curso (mínima da matriz)</span>
                <span className={cn("font-bold", corCurso)}>{pctCurso}%</span>
              </div>
              <ProgressBar
                percentual={pctCurso}
                height={12}
                barClassName={corCursoBg}
                trackClassName="bg-slate-200"
                showLabel
              />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="font-medium text-slate-700">Estrutura (obrigatórias)</span>
                <span className={cn("font-bold", corEstrutura)}>{pctEstrutura}%</span>
              </div>
              <ProgressBar
                percentual={pctEstrutura}
                height={12}
                barClassName={corEstruturaBg}
                trackClassName="bg-slate-200"
                showLabel
              />
            </div>
          </div>
        </div>
      )}

      {/* Equivalências aproveitadas */}
      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
            Cumpridos por equivalência ({equivalencias.length})
          </h3>
        </div>
        {equivalencias.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <svg className="mx-auto h-12 w-12 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <p className="mt-3 text-lg">Nenhum componente cumprido por equivalência</p>
            <p className="text-sm mt-1">Componentes cursados em outras instituições ou matrizes anteriores aparecerão aqui</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Componente da estrutura</th>
                  <th>Tipo</th>
                  <th>Cumprido com</th>
                  <th>Modalidade</th>
                  <th>Semestre</th>
                </tr>
              </thead>
              <tbody>
                {equivalencias.map((q, i) => (
                  <tr key={`${q.componente_estrutura}-${q.concluido_codigo}-${i}`}>
                    <td>
                      <div className="font-mono text-slate-900">{q.componente_estrutura}</div>
                      <div className="text-slate-600 text-xs">{q.nome_estrutura}</div>
                    </td>
                    <td>
                      <span className={`badge ${
                        q.tipo === 'OBRIGATORIO' ? 'badge-obrigatorio'
                        : q.tipo === 'OPTATIVO' ? 'badge-optativo'
                        : 'badge-complementar'
                      }`}>
                        {q.tipo}
                      </span>
                    </td>
                    <td>
                      <div className="font-mono text-slate-900">{q.concluido_codigo}</div>
                      <div className="text-slate-600 text-xs">{q.concluido_nome}</div>
                    </td>
                    <td>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                        {q.modalidade}
                      </span>
                    </td>
                    <td className="font-mono text-slate-600">{q.semestre_conclusao}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}