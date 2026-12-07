var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var PdfExtractorService_1;
import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import * as os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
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
let PdfExtractorService = PdfExtractorService_1 = class PdfExtractorService {
    logger = new Logger(PdfExtractorService_1.name);
    async extract(pdfBuffer) {
        const tmpPdfPath = path.join(os.tmpdir(), `historico-${Date.now()}.pdf`);
        const tmpTxtPath = path.join(os.tmpdir(), `historico-${Date.now()}.txt`);
        try {
            await fs.writeFile(tmpPdfPath, pdfBuffer);
            await this.runPdftotext(tmpPdfPath, tmpTxtPath);
            const text = await fs.readFile(tmpTxtPath, 'utf-8');
            return this.parseText(text);
        }
        finally {
            await fs.unlink(tmpPdfPath).catch(() => { });
            await fs.unlink(tmpTxtPath).catch(() => { });
        }
    }
    async runPdftotext(pdfPath, txtPath) {
        try {
            await execFileAsync('pdftotext', [
                '-layout',
                '-nopgbrk',
                pdfPath,
                txtPath,
            ]);
        }
        catch (error) {
            this.logger.error('Erro ao executar pdftotext', error);
            throw new Error('Falha ao extrair texto do PDF. Verifique se pdftotext está instalado.');
        }
    }
    parseText(text) {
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
    extractMatricula(lines) {
        for (const line of lines) {
            const idx = line.toLowerCase().indexOf('matrícula:');
            if (idx >= 0) {
                const depois = line.substring(idx + 10);
                const match = depois.match(/(\d{11})/);
                if (match)
                    return match[1];
            }
        }
        throw new Error('Matrícula não encontrada no PDF');
    }
    extractNome(lines) {
        for (const line of lines) {
            const idx = line.indexOf('Nome:');
            if (idx >= 0) {
                const depois = line.substring(idx + 5);
                const matIdx = depois.toLowerCase().indexOf('matrícula');
                const nomeBruto = matIdx >= 0 ? depois.substring(0, matIdx) : depois;
                const nome = nomeBruto.trim();
                if (nome)
                    return nome;
            }
        }
        throw new Error('Nome não encontrado no PDF');
    }
    extractCurso(lines) {
        for (const line of lines) {
            const idx = line.indexOf('Curso:');
            if (idx >= 0) {
                const depois = line.substring(idx + 6);
                return depois.trim();
            }
        }
        return '';
    }
    extractCurriculoCodigo(lines) {
        for (const line of lines) {
            const idx = line.toLowerCase().indexOf('currículo:');
            if (idx >= 0) {
                const depois = line.substring(idx + 10);
                const match = depois.match(/(\d+)\s*-\s*/);
                if (match)
                    return match[1];
            }
        }
        return '';
    }
    extractComponentes(lines) {
        const componentes = [];
        const todasSituacoes = [...SITUACOES_CONCLUIDAS, ...SITUACOES_IGNORADAS];
        const semestreRegex = /^\d{4}\.[12]\s+/;
        const codigoRegex = /^[A-Z]{2,4}\d{3,4}$/;
        for (const line of lines) {
            if (!semestreRegex.test(line))
                continue;
            const partes = line.split(/\s+/);
            if (partes.length < 6)
                continue;
            const semestre = partes[0];
            let codigoIdx = -1;
            for (let i = 1; i < partes.length - 1; i++) {
                if (codigoRegex.test(partes[i])) {
                    codigoIdx = i;
                    break;
                }
            }
            if (codigoIdx === -1)
                continue;
            const codigo = partes[codigoIdx];
            const situacao = partes[partes.length - 1];
            if (!todasSituacoes.includes(situacao))
                continue;
            const nomePartes = partes.slice(codigoIdx + 1, partes.length - 1);
            const nome = nomePartes.join(' ').trim();
            if (!nome)
                continue;
            if (codigo === 'ENADE')
                continue;
            componentes.push({
                codigo,
                nome,
                semestre,
                chTotal: 0,
                situacao,
            });
        }
        return componentes;
    }
    validarComponentes(componentes, componentesBanco) {
        const validos = [];
        const invalidos = [];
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
    async extractFromBuffer(pdfBuffer) {
        return this.extract(pdfBuffer);
    }
    async matchComponentesWithBanco(parsed, buscarPorCodigo) {
        const matches = [];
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
    filtrarConcluidos(matches) {
        return matches.filter((m) => m.match && SITUACOES_CONCLUIDAS.has(m.componenteHistorico.situacao));
    }
    getComponentesIgnorados(matches) {
        const ignorados = [];
        for (const m of matches) {
            if (!m.match) {
                ignorados.push({
                    codigo: m.componenteHistorico.codigo,
                    motivo: 'Código não encontrado na base de componentes',
                });
            }
            else if (SITUACOES_IGNORADAS.has(m.componenteHistorico.situacao)) {
                ignorados.push({
                    codigo: m.componenteHistorico.codigo,
                    motivo: `Situação ${m.componenteHistorico.situacao} não conta como concluído`,
                });
            }
            else if (!SITUACOES_CONCLUIDAS.has(m.componenteHistorico.situacao)) {
                ignorados.push({
                    codigo: m.componenteHistorico.codigo,
                    motivo: `Situação ${m.componenteHistorico.situacao} desconhecida`,
                });
            }
        }
        return ignorados;
    }
};
PdfExtractorService = PdfExtractorService_1 = __decorate([
    Injectable()
], PdfExtractorService);
export { PdfExtractorService };
//# sourceMappingURL=pdf-extractor.service.js.map