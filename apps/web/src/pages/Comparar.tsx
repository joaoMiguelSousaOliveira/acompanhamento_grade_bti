import { useEffect, useState } from "react";
import { compararEstruturas } from "../api/client.ts";
import type { ComparacaoEstrutura } from "../api/types.ts";
import { calcularPercentual, formatarPercentual } from "../api/types.ts";
import type { AlunoAtual } from "../aluno.ts";
import { ComparacaoVisual, ComparacaoResumo } from "../components/ui/comparacao-visual.tsx";
import { cn } from "../lib/utils";

export default function Comparar({ aluno }: { aluno: AlunoAtual }) {
  const [lista, setLista] = useState<ComparacaoEstrutura[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [visao, setVisao] = useState<'cards' | 'tabela'>('cards');

  useEffect(() => {
    setCarregando(true);
    setErro(null);
    compararEstruturas(aluno.matricula)
      .then((l) => {
        // Calcular percentual localmente e ordenar
        const comPct = l.map(e => ({
          ...e,
          percentual: formatarPercentual(calcularPercentual(e.horas_cumpridas, e.ch_obrigatoria))
        }));
        setLista(comPct.sort((a, b) => Number(b.percentual) - Number(a.percentual)));
      })
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, [aluno]);

  if (erro)
    return (
      <div className="alert alert-error">
        <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
        </svg>
        <span>Não foi possível carregar: {erro}</span>
      </div>
    );
  if (carregando)
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
        <span className="sr-only">Carregando...</span>
      </div>
    );

  return (
    <section className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Comparar estruturas curriculares</h2>
          <p className="text-slate-600 mt-1">
            Veja como seu histórico se encaixa em cada matriz disponível.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-500">Visualização:</span>
          <div className="bg-slate-100 rounded-lg p-1" role="group" aria-label="Tipo de visualização">
            <button
              onClick={() => setVisao('cards')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                visao === 'cards' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
              aria-pressed={visao === 'cards'}
            >
              Cards
            </button>
            <button
              onClick={() => setVisao('tabela')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                visao === 'tabela' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
              aria-pressed={visao === 'tabela'}
            >
              Tabela
            </button>
          </div>
        </div>
      </div>

      <ComparacaoResumo estruturas={lista} estruturaAtualId={aluno.idEstrutura} />

      {visao === 'cards' ? (
        <ComparacaoVisual estruturas={lista} estruturaAtualId={aluno.idEstrutura} />
      ) : (
        <div className="card overflow-hidden">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Estrutura</th>
                  <th>Obrigatórias</th>
                  <th>Cumpridas</th>
                  <th>%</th>
                  <th>Faltam</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {lista.map((e) => {
                  const atual = e.id_estrutura === aluno.idEstrutura;
                  // Calcular percentual localmente
                  const pct = formatarPercentual(calcularPercentual(e.horas_cumpridas, e.ch_obrigatoria));
                  const corProgresso = pct >= 75 ? 'bg-emerald-100 text-emerald-800' : pct >= 50 ? 'bg-blue-100 text-blue-800' : pct >= 25 ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800';
                  return (
                    <tr
                      key={e.id_estrutura}
                      className={atual ? 'bg-blue-50' : 'hover:bg-slate-50 transition-colors'}
                    >
                      <td className={`px-4 py-3 ${atual ? 'font-semibold text-blue-900' : ''}`}>
                        <div className="flex items-center gap-2">
                          <span>{e.nome_matriz}</span>
                          {atual && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              Atual
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 font-mono mt-0.5">{e.codigo}</p>
                      </td>
                      <td className="px-4 py-3 font-mono">{e.ch_obrigatoria}h</td>
                      <td className="px-4 py-3 font-mono">{e.horas_cumpridas}h</td>
                      <td className="px-4 py-3 font-medium">{pct}%</td>
                      <td className="px-4 py-3 font-mono text-red-600">{e.faltantes}h</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className={cn("inline-flex items-center px-2 py-1 rounded-full text-xs font-medium", corProgresso)}>
                            {pct}% concluído
                          </span>
                          {e.acompanha && (
                            <span className={cn(
                              "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
                              e.data_fim ? "bg-emerald-100 text-emerald-800" : "bg-blue-100 text-blue-800"
                            )}>
                              {e.data_fim ? "✓ Concluída" : "👁 Acompanhando"}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="card bg-slate-50 border-slate-200">
        <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-3">Como interpretar</h3>
        <ul className="space-y-2 text-sm text-slate-600">
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 flex-shrink-0 mt-0.5 text-blue-600">●</span>
            <span><strong>Estrutura atual</strong> destacada em azul — é a matriz que você segue hoje.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 flex-shrink-0 mt-0.5 text-emerald-600">●</span>
            <span><strong>Verde (≥75%)</strong> — excelente aproveitamento, poucos componentes faltando.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 flex-shrink-0 mt-0.5 text-blue-600">●</span>
            <span><strong>Azul (50-74%)</strong> — bom progresso, mais da metade cumprida.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 flex-shrink-0 mt-0.5 text-amber-600">●</span>
            <span><strong>Amarelo (25-49%)</strong> — progresso moderado, muitos componentes pendentes.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-600">●</span>
            <span><strong>Vermelho (&lt;25%)</strong> — baixo aproveitamento, maior parte a cursar.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 flex-shrink-0 mt-0.5">👁</span>
            <span><strong>Acompanhando</strong> — você já iniciou essa estrutura (pode reativar).</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 flex-shrink-0 mt-0.5">✓</span>
            <span><strong>Concluída</strong> — estrutura finalizada oficialmente.</span>
          </li>
        </ul>
      </div>
    </section>
  );
}