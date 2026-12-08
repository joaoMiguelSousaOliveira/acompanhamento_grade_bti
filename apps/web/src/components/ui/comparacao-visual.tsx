import { cn } from "@/lib/utils";
import { ProgressBar, ProgressRing, StatCard } from "./progress-ring";
import type { ComparacaoEstrutura } from "@/api/types";
import { calcularPercentual, formatarPercentual } from "@/api/types";

// Estende o tipo com percentual calculado localmente
interface ComparacaoComPct extends ComparacaoEstrutura {
  percentual: number;
}

interface ComparacaoVisualProps {
  estruturas: ComparacaoEstrutura[];
  estruturaAtualId: number;
  className?: string;
}

export function ComparacaoVisual({ estruturas, estruturaAtualId, className }: ComparacaoVisualProps) {
  if (estruturas.length === 0) {
    return (
      <div className={cn("text-center py-12 text-slate-500", className)}>
        <svg className="mx-auto h-12 w-12 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        <p className="mt-3 text-lg">Nenhuma estrutura para comparar</p>
      </div>
    );
  }

  // Calcular percentual localmente e ordenar
  const comPct: ComparacaoComPct[] = estruturas.map(e => ({
    ...e,
    percentual: formatarPercentual(calcularPercentual(e.horas_cumpridas, e.ch_obrigatoria))
  })).sort((a, b) => {
    if (a.id_estrutura === estruturaAtualId) return -1;
    if (b.id_estrutura === estruturaAtualId) return 1;
    return Number(b.percentual) - Number(a.percentual);
  });

  return (
    <div className={cn("space-y-4", className)}>
      {comPct.map((est) => {
        const atual = est.id_estrutura === estruturaAtualId;
        const pct = est.percentual;
        const corProgresso = pct >= 75 ? "bg-emerald-500" : pct >= 50 ? "bg-blue-500" : pct >= 25 ? "bg-amber-500" : "bg-red-500";

        return (
          <article
            key={est.id_estrutura}
            className={cn(
              "relative border rounded-xl p-4 transition-all duration-200",
              atual ? "bg-blue-50 border-blue-200 ring-2 ring-blue-200" : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm"
            )}
          >
            {atual && (
              <div className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs font-medium px-2 py-0.5 rounded-full">
                Atual
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_auto] gap-4 items-center">
              {/* Info principal */}
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className={cn("font-semibold text-slate-900 truncate", atual && "text-blue-900")}>
                    {est.nome_matriz}
                  </h3>
                  {est.acompanha && (
                    <span className={cn(
                      "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
                      est.data_fim ? "bg-emerald-100 text-emerald-800" : "bg-blue-100 text-blue-800"
                    )}>
                      {est.data_fim ? "✓ Concluída" : "👁 Acompanhando"}
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-500 font-mono">{est.codigo}</p>
              </div>

              {/* Progresso visual */}
              <div className="flex flex-col items-end lg:items-center gap-2 lg:w-48">
                <ProgressRing
                  percentual={pct}
                  size={72}
                  strokeWidth={5}
                  strokeClassName={corProgresso}
                  trackClassName="text-slate-200"
                  showLabel={true}
                  labelClassName="text-lg"
                />
                <div className="text-right lg:text-center">
                  <p className="text-sm font-medium text-slate-900">{pct}% concluído</p>
                  <p className="text-xs text-slate-500">
                    {est.horas_cumpridas}h de {est.ch_obrigatoria}h
                  </p>
                </div>
              </div>

              {/* Detalhes */}
              <div className="flex flex-col items-end lg:items-end gap-1 text-right lg:w-40">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50">
                  <span className="text-xs font-medium text-slate-500">Faltam</span>
                  <span className="font-mono font-semibold text-red-600">{est.faltantes}h</span>
                </div>
                <ProgressBar
                  percentual={pct}
                  height={6}
                  barClassName={corProgresso}
                  trackClassName="bg-slate-200"
                  className="w-full"
                />
              </div>
            </div>

            {/* Barra de progresso expandida em mobile */}
            <div className="lg:hidden mt-3 pt-3 border-t border-slate-200">
              <ProgressBar
                percentual={pct}
                height={8}
                barClassName={corProgresso}
                trackClassName="bg-slate-200"
                showLabel
                labelClassName="text-xs"
              />
            </div>
          </article>
        );
      })}
    </div>
  );
}

interface ComparacaoResumoProps {
  estruturas: ComparacaoEstrutura[];
  estruturaAtualId: number;
}

export function ComparacaoResumo({ estruturas, estruturaAtualId }: ComparacaoResumoProps) {
  // Calcular percentual localmente
  const comPct = estruturas.map(e => ({
    ...e,
    percentual: formatarPercentual(calcularPercentual(e.horas_cumpridas, e.ch_obrigatoria))
  }));

  const atual = comPct.find((e) => e.id_estrutura === estruturaAtualId);
  const melhor = [...comPct].sort((a, b) => Number(b.percentual) - Number(a.percentual))[0];
  const total = estruturas.length;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
      <StatCard
        label="Estruturas disponíveis"
        value={total}
        subtitle="Matrizes curriculares"
        icon={
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        }
      />
      <StatCard
        label="Sua estrutura atual"
        value={atual ? `${atual.percentual}%` : "—"}
        subtitle={atual ? `${atual.horas_cumpridas}h de ${atual.ch_obrigatoria}h` : "Não definida"}
        variant="highlight"
        icon={
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        }
      />
      <StatCard
        label="Melhor aproveitamento"
        value={melhor ? `${melhor.percentual}%` : "—"}
        subtitle={melhor ? melhor.nome_matriz : "Nenhuma"}
        variant={melhor?.id_estrutura === estruturaAtualId ? "highlight" : "warning"}
        icon={
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
          </svg>
        }
      />
    </div>
  );
}