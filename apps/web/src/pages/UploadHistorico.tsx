import { useState, useRef } from 'react';
import { uploadHistorico } from '../api/client.ts';
import type { RecomendacaoResponseDto } from '../api/types.ts';
import { calcularPercentual, formatarPercentual } from '../api/types.ts';

export default function UploadHistorico() {
  const [carregando, setCarregando] = useState(false);
  const [resultado, setResultado] = useState<RecomendacaoResponseDto | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  async function upload() {
    if (!inputRef.current?.files?.[0]) {
      setErro('Selecione um arquivo PDF primeiro.');
      return;
    }
    const arquivo = inputRef.current.files[0];
    if (arquivo.type !== 'application/pdf') {
      setErro('Apenas arquivos PDF são aceitos.');
      return;
    }

    setCarregando(true);
    setErro(null);
    setSucesso(null);
    setResultado(null);

    try {
      const resp = await uploadHistorico(arquivo);
      setResultado(resp);
      setSucesso(`Histórico processado: ${resp.aluno.nome} (${resp.aluno.matricula})`);
    } catch (err) {
      setErro((err as Error).message);
    } finally {
      setCarregando(false);
      inputRef.current.value = '';
    }
  }

  // Helper para calcular % localmente (caso API venha incorreto)
  function pctPrincipal(): number {
    if (!resultado) return 0;
    const r = resultado.recomendacaoPrincipal;
    return formatarPercentual(calcularPercentual(r.chConcluida, r.chTotalMinima));
  }

  function pctAlternativa(a: RecomendacaoResponseDto['recomendacaoPrincipal']): number {
    return formatarPercentual(calcularPercentual(a.chConcluida, a.chTotalMinima));
  }

  return (
    <section className="max-w-2xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Upload de Histórico Escolar</h1>
        <p className="text-slate-600 mt-2">
          Envie o PDF do histórico escolar (SIGAA/UFRN). O sistema extrai os componentes concluídos, calcula o progresso e recomenda a estrutura curricular mais adequada.
        </p>
      </div>

      <div className="card">
        <div className="flex items-center gap-4 p-6">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={carregando}
            className="btn btn-primary"
          >
            {carregando ? 'Processando...' : 'Selecionar e enviar PDF'}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept=".pdf"
            className="hidden"
            onChange={upload}
          />
          {carregando && (
            <span className="text-sm text-slate-500">Aguarde, extraindo dados do PDF...</span>
          )}
        </div>
      </div>

      {erro && (
        <div className="alert alert-error">
          <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <span>Erro: {erro}</span>
        </div>
      )}

      {sucesso && (
        <div className="alert alert-success">
          <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          {sucesso}
        </div>
      )}

      {resultado && (
        <div className="card">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
            <h2 className="text-lg font-bold text-slate-900">Resultado para {resultado.aluno.nome}</h2>
            <p className="text-sm text-slate-600 mt-1">
              Matrícula: {resultado.aluno.matricula} &bull; E-mail: {resultado.aluno.email}
            </p>
          </div>
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Estrutura recomendada</p>
                <p className="text-lg font-medium text-slate-900 mt-1">{resultado.recomendacaoPrincipal.nomeMatriz}</p>
                <p className="text-sm text-slate-500 mt-1 font-mono">{resultado.recomendacaoPrincipal.codigo}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Progresso</p>
                <div className="flex flex-col mt-1">
                  <p className="text-3xl font-bold text-blue-600">{pctPrincipal()}%</p>
                  <p className="text-sm text-slate-500">
                    {resultado.recomendacaoPrincipal.chConcluida}h de {resultado.recomendacaoPrincipal.chTotalMinima}h
                  </p>
                </div>
              </div>
            </div>

            {resultado.alternativas.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-3">Alternativas</h3>
                <div className="flex flex-wrap gap-2">
                  {resultado.alternativas.map((a, i) => (
                    <div key={i} className="p-3 bg-slate-50 rounded-lg border border-slate-200 min-w-[200px]">
                      <p className="text-xs font-medium text-slate-900">{a.nomeMatriz}</p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="text-xs font-mono text-blue-600 bg-blue-50 px-2 py-1 rounded border border-blue-200">{a.codigo}</span>
                        <span className="text-xs text-slate-500">{pctAlternativa(a)}% concluído</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {resultado.componentesNaoEncontrados.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-3">Componentes não encontrados na base</h3>
                <div className="flex flex-wrap gap-2">
                  {resultado.componentesNaoEncontrados.map((c) => (
                    <span key={c} className="text-xs px-2 py-1 rounded border border-red-200 bg-red-50 text-red-700">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {resultado.componentesIgnorados.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-3">Componentes ignorados</h3>
                <div className="divide-y divide-slate-200">
                  {resultado.componentesIgnorados.map((c) => (
                    <div key={c.codigo} className="py-3 flex justify-between text-sm">
                      <span className="font-mono text-slate-900">{c.codigo}</span>
                      <span className="text-slate-500">{c.motivo}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}