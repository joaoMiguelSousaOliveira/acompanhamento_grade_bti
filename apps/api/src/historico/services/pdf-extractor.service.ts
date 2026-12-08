import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import * as os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import {
  HistoricoParsed,
  ComponenteHistorico,
  ComponenteValido,
  ComponenteInvalido,
  ComponenteMatch,
} from '../interfaces/historico-parsed.interface.js';

const execFileAsync = promisify(execFile);

const SITUACOES_CONCLUIDAS = new Set([
  'APR',
  'APRN',
  'TRANS',
  'INCORP',
  'CUMP',
  'DISP',
]);

const SITUACOES_IGNORADAS = new Set([
  'REP',
  'REPF',
  'REPMF',
  'REPN',
  'REPNF',
  'TRANC',
  'MATR',
  'CANC',
  'REC',
]);

@Injectable()
export class PdfExtractorService {
  private readonly logger = new Logger(PdfExtractorService.name);

  async extract(pdfBuffer: Buffer): Promise<HistoricoParsed> {
    const tmpPdfPath = path.join(os.tmpdir(), `historico-${Date.now()}.pdf`);
    const tmpTxtPath = path.join(os.tmpdir(), `historico-${Date.now()}.txt`);

    try {
      await fs.writeFile(tmpPdfPath, pdfBuffer);
      await this.runPdftotext(tmpPdfPath, tmpTxtPath);
      const text = await fs.readFile(tmpTxtPath, 'utf-8');
      return this.parseText(text);
    } finally {
      await fs.unlink(tmpPdfPath).catch(() => {});
      await fs.unlink(tmpTxtPath).catch(() => {});
    }
  }

  private async runPdftotext(pdfPath: string, txtPath: string): Promise<void> {
    try {
      // PDFTOTEXT_PATH permite apontar o executável quando ele não está no PATH (Windows)
      await execFileAsync(process.env.PDFTOTEXT_PATH || 'pdftotext', [
        '-layout',
        '-nopgbrk',
        pdfPath,
        txtPath,
      ]);
    } catch (error) {
      this.logger.error('Erro ao executar pdftotext', error);
      throw new Error(
        'Falha ao extrair texto do PDF. Verifique se pdftotext está instalado.',
      );
    }
  }

  private parseText(text: string): HistoricoParsed {
    const lines = text
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    const matricula = this.extractMatricula(lines);
    const nome = this.extractNome(lines);
    const curso = this.extractCurso(lines);
    const curriculoCodigo = this.extractCurriculoCodigo(lines);
    const componentes = this.extractComponentes(lines);

    return {
      matricula,
      nome,
      email: undefined,
      curso,
      curriculoCodigo,
      componentes,
    };
  }

  private extractMatricula(lines: string[]): string {
    for (const line of lines) {
      const idx = line.toLowerCase().indexOf('matrícula:');
      if (idx >= 0) {
        const depois = line.substring(idx + 10);
        const match = depois.match(/(\d{11})/);
        if (match) return match[1];
      }
    }
    throw new Error('Matrícula não encontrada no PDF');
  }

  private extractNome(lines: string[]): string {
    for (const line of lines) {
      const idx = line.indexOf('Nome:');
      if (idx >= 0) {
        const depois = line.substring(idx + 5);
        const matIdx = depois.toLowerCase().indexOf('matrícula');
        const nomeBruto = matIdx >= 0 ? depois.substring(0, matIdx) : depois;
        const nome = nomeBruto.trim();
        if (nome) return nome;
      }
    }
    throw new Error('Nome não encontrado no PDF');
  }

  private extractCurso(lines: string[]): string {
    for (const line of lines) {
      const idx = line.indexOf('Curso:');
      if (idx >= 0) {
        const depois = line.substring(idx + 6);
        return depois.trim();
      }
    }
    return '';
  }

  private extractCurriculoCodigo(lines: string[]): string {
    for (const line of lines) {
      const idx = line.toLowerCase().indexOf('currículo:');
      if (idx >= 0) {
        const depois = line.substring(idx + 10);
        const match = depois.match(/(\d+)\s*-\s*/);
        if (match) return match[1];
      }
    }
    return '';
  }

  private extractComponentes(lines: string[]): ComponenteHistorico[] {
    const componentes: ComponenteHistorico[] = [];
    const todasSituacoes = [...SITUACOES_CONCLUIDAS, ...SITUACOES_IGNORADAS];

    // Formato SIGAA (pdftotext -layout):
    //   2024.1  IMD0017  PRÁTICAS DE LEITURA ... APR
    //   2025.2  #     CIN3003  REDES E SISTEMAS ... APR   (símbolo antes do código)
    // Padrão: semestre (YYYY.P), depois código (letras+números), depois nome, depois situação no final
    const semestreRegex = /^\d{4}\.[12]\s+/;
    const codigoRegex = /^[A-Z]{2,4}\d{3,4}$/;

    for (const line of lines) {
      // Deve começar com semestre
      if (!semestreRegex.test(line)) continue;

      const partes = line.split(/\s+/);
      if (partes.length < 6) continue;

      const semestre = partes[0];

      // O código pode não estar em partes[1] (pode haver símbolos #, *, & antes)
      // Encontra o primeiro token que bate com o padrão de código
      let codigoIdx = -1;
      for (let i = 1; i < partes.length - 1; i++) {
        if (codigoRegex.test(partes[i])) {
          codigoIdx = i;
          break;
        }
      }
      if (codigoIdx === -1) continue;

      const codigo = partes[codigoIdx];

      // Situação é o último token
      const situacao = partes[partes.length - 1];
      if (!todasSituacoes.includes(situacao)) continue;

      // Nome é tudo entre código e situação
      const nomePartes = partes.slice(codigoIdx + 1, partes.length - 1);
      const nome = nomePartes.join(' ').trim();
      if (!nome) continue;

      // Pular ENADE (não é componente curricular)
      if (codigo === 'ENADE') continue;

      componentes.push({
        codigo,
        nome,
        semestre,
        chTotal: 0, // não usado; o banco fornece o valor real
        situacao,
      });
    }

    return componentes;
  }

  validarComponentes(
    componentes: ComponenteHistorico[],
    componentesBanco: Map<
      string,
      { id: bigint; chTotal: number; nome: string }
    >,
  ): { validos: ComponenteValido[]; invalidos: ComponenteInvalido[] } {
    const validos: ComponenteValido[] = [];
    const invalidos: ComponenteInvalido[] = [];

    for (const comp of componentes) {
      if (SITUACOES_IGNORADAS.has(comp.situacao)) {
        invalidos.push({
          codigo: comp.codigo,
          motivo: `Situação ${comp.situacao} não conta como concluído`,
        });
        continue;
      }

      if (!SITUACOES_CONCLUIDAS.has(comp.situacao)) {
        invalidos.push({
          codigo: comp.codigo,
          motivo: `Situação ${comp.situacao} desconhecida`,
        });
        continue;
      }

      const banco = componentesBanco.get(comp.codigo);
      if (!banco) {
        invalidos.push({
          codigo: comp.codigo,
          motivo: 'Código não encontrado na base de componentes',
        });
        continue;
      }

      validos.push({
        idComponente: banco.id,
        codigo: comp.codigo,
        nome: banco.nome,
        chTotal: banco.chTotal,
        semestre: comp.semestre,
        situacao: comp.situacao,
      });
    }

    return { validos, invalidos };
  }

  async extractFromBuffer(pdfBuffer: Buffer): Promise<HistoricoParsed> {
    return this.extract(pdfBuffer);
  }

  async matchComponentesWithBanco(
    parsed: HistoricoParsed,
    buscarPorCodigo: (codigo: string) => Promise<{
      idComponente: bigint;
      codigo: string;
      nome: string;
      chTotal: number;
    } | null>,
  ): Promise<ComponenteMatch[]> {
    const matches: ComponenteMatch[] = [];
    for (const comp of parsed.componentes) {
      const banco = await buscarPorCodigo(comp.codigo);
      matches.push({
        componenteHistorico: comp,
        componenteBanco: banco,
        match: banco !== null,
      });
    }
    return matches;
  }

  filtrarConcluidos(matches: ComponenteMatch[]): ComponenteMatch[] {
    return matches.filter(
      (m) =>
        m.match && SITUACOES_CONCLUIDAS.has(m.componenteHistorico.situacao),
    );
  }

  getComponentesIgnorados(
    matches: ComponenteMatch[],
  ): { codigo: string; motivo: string }[] {
    const ignorados: { codigo: string; motivo: string }[] = [];
    for (const m of matches) {
      if (!m.match) {
        ignorados.push({
          codigo: m.componenteHistorico.codigo,
          motivo: 'Código não encontrado na base de componentes',
        });
      } else if (SITUACOES_IGNORADAS.has(m.componenteHistorico.situacao)) {
        ignorados.push({
          codigo: m.componenteHistorico.codigo,
          motivo: `Situação ${m.componenteHistorico.situacao} não conta como concluído`,
        });
      } else if (!SITUACOES_CONCLUIDAS.has(m.componenteHistorico.situacao)) {
        ignorados.push({
          codigo: m.componenteHistorico.codigo,
          motivo: `Situação ${m.componenteHistorico.situacao} desconhecida`,
        });
      }
    }
    return ignorados;
  }
}
