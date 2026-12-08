import { cn } from "@/lib/utils";
import type { ComponenteGrade, TipoVinculo } from "@/api/types";

interface GradeVisualProps {
  componentes: ComponenteGrade[];
  className?: string;
  showLegend?: boolean;
  onComponentClick?: (componente: ComponenteGrade) => void;
}

const TIPOS_BADGE: Record<TipoVinculo, string> = {
  OBRIGATORIO: "badge-obrigatorio",
  OPTATIVO: "badge-optativo",
  COMPLEMENTAR: "badge-complementar",
};

const TIPOS_LABELS: Record<TipoVinculo, string> = {
  OBRIGATORIO: "Obrigatório",
  OPTATIVO: "Optativo",
  COMPLEMENTAR: "Complementar",
};

export function GradeVisual({
  componentes,
  className,
  showLegend = true,
  onComponentClick,
}: GradeVisualProps) {
  // Agrupar por semestre
  const porSemestre = componentes.reduce<Record<number, ComponenteGrade[]>>((acc, c) => {
    const sem = c.semestre_oferta || 0;
    if (!acc[sem]) acc[sem] = [];
    acc[sem].push(c);
    return acc;
  }, {});

  const semestres = Object.keys(porSemestre)
    .map(Number)
    .sort((a, b) => a - b);

  if (semestres.length === 0) {
    return (
      <div className={cn("text-center py-16 text-slate-500", className)}>
        <svg className="mx-auto h-12 w-12 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p className="mt-4 text-lg">Nenhum componente nesta estrutura</p>
        <p className="text-sm mt-1">Tente alterar o filtro de tipo de vínculo</p>
      </div>
    );
  }

  return (
    <div className={cn("space-y-8", className)}>
      {showLegend && (
        <div className="flex flex-wrap items-center gap-2 p-4 bg-slate-50 rounded-lg border border-slate-200">
          <span className="text-xs font-medium text-slate-500">Legenda:</span>
          {(["OBRIGATORIO", "OPTATIVO", "COMPLEMENTAR"] as TipoVinculo[]).map((tipo) => (
            <span key={tipo} className={`badge ${TIPOS_BADGE[tipo]}`}>
              {TIPOS_LABELS[tipo]}
            </span>
          ))}
        </div>
      )}

      <div className="space-y-8" role="list" aria-label="Grade curricular por semestre">
        {semestres.map((semestre) => (
          <section key={semestre} className="space-y-4" aria-labelledby={`semestre-${semestre}`}>
            <h3 id={`semestre-${semestre}`} className="flex items-center gap-3 text-sm font-semibold text-slate-700">
              <span className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-100 text-slate-600 text-xs font-mono">
                {semestre === 0 ? "—" : semestre}
              </span>
              <span className="flex-1 h-px bg-slate-200" />
              <span className="text-xs text-slate-500">
                {semestre === 0 ? "Sem semestre definido" : `Semestre ${semestre}`}
              </span>
            </h3>

            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
              role="list"
            >
              {porSemestre[semestre]
                .sort((a, b) => a.codigo.localeCompare(b.codigo))
                .map((comp) => (
                  <GradeCard
                    key={comp.id_componente}
                    componente={comp}
                    onClick={onComponentClick}
                  />
                ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

function GradeCard({ componente, onClick }: { componente: ComponenteGrade; onClick?: (c: ComponenteGrade) => void }) {
  const badgeClass = TIPOS_BADGE[componente.tipo];
  const temPreReqs = componente.pre_requisitos && componente.pre_requisitos !== "—";
  const temEquivs = componente.equivalentes && componente.equivalentes !== "—";

  return (
    <article
      className={cn(
        "border border-slate-200 rounded-xl p-4 transition-all duration-200",
        "hover:shadow-md hover:border-slate-300 hover:-translate-y-0.5",
        onClick && "cursor-pointer",
        "bg-white"
      )}
      onClick={() => onClick?.(componente)}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => e.key === "Enter" && onClick?.(componente)}
      role={onClick ? "button" : "article"}
      aria-label={`${componente.codigo} - ${componente.nome}`}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <span className="font-mono text-sm font-semibold text-slate-900">{componente.codigo}</span>
        <span className={`badge ${badgeClass} text-[10px]`}>
          {componente.tipo.charAt(0)}
        </span>
      </div>

      <h4 className="font-medium text-slate-900 text-sm leading-snug mb-3 line-clamp-2">
        {componente.nome}
      </h4>

      <div className="flex items-center gap-4 text-xs text-slate-500 mb-3">
        <span className="flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {componente.ch_total}h
        </span>
        <span className="flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          {componente.modalidade}
        </span>
      </div>

      {(temPreReqs || temEquivs) && (
        <div className="pt-3 border-t border-slate-100 space-y-2">
          {temPreReqs && (
            <div className="flex items-start gap-2 text-xs text-slate-600">
              <span className="font-medium text-slate-500 shrink-0 w-10">Pré:</span>
              <span className="font-mono truncate text-slate-700">{componente.pre_requisitos}</span>
            </div>
          )}
          {temEquivs && (
            <div className="flex items-start gap-2 text-xs text-slate-600">
              <span className="font-medium text-slate-500 shrink-0 w-10">Eq:</span>
              <span className="font-mono truncate text-slate-700">{componente.equivalentes}</span>
            </div>
          )}
        </div>
      )}

      {onClick && (
        <div className="absolute inset-0 bg-blue-500/10 rounded-xl opacity-0 hover:opacity-100 transition-opacity pointer-events-none" />
      )}
    </article>
  );
}