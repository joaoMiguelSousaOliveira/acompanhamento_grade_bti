# Plano: Upload de Histórico PDF + Recomendação de Estrutura Curricular

## 1. Análise do PDF (exemplo: historico.pdf)

### Dados do aluno extraídos:
- **Nome**: JOAO MIGUEL SOUSA OLIVEIRA
- **Matrícula**: 20240017538
- **Curso**: TECNOLOGIA DA INFORMAÇÃO/IMD - NATAL - BACHARELADO - PRESENCIAL - MT
- **Currículo**: 03 - 2019.1 → `EstruturaCurricular.codigo = "03"` + `idEstrutura = 133804382`
- **Email**: não vem no PDF → pedir no frontend ou deixar opcional

### Componentes cursados (exemplos):
| Código | Nome | Período | CH | Situação | Conta como concluído? |
|--------|------|---------|-----|----------|----------------------|
| IMD0017 | PRÁTICAS DE LEITURA E ESCRITA EM PORTUGUÊS I | 2024.1 | 30 | APR | ✅ |
| IMD0018 | PRÁTICAS DE LEITURA EM INGLÊS | 2024.1 | 30 | APR | ✅ |
| IMD0020 | TECNOLOGIA DA INFORMAÇÃO E SOCIEDADE | 2024.1 | 30 | APR | ✅ |
| IMD1001 | MATEMÁTICA ELEMENTAR | 2024.1 | 60 | APR | ✅ |
| IMD1002 | ANÁLISE COMBINATÓRIA | 2024.1 | 30 | APR | ✅ |
| IMD1003 | GEOMETRIA EUCLIDIANA | 2024.1 | 30 | APR | ✅ |
| IMD1004 | PENSAMENTO COMPUTACIONAL | 2024.1 | 60 | APR | ✅ |
| IMD0024 | CÁLCULO DIFERENCIAL E INTEGRAL I | 2024.2 | 90 | REP | ❌ |
| IMD0027 | PRÁTICAS DE LEITURA E ESCRITA EM PORTUGUÊS II | 2024.2 | 30 | TRANC | ❌ |
| IMD0028 | FUNDAMENTOS MATEMÁTICOS DA COMPUTAÇÃO I | 2024.2 | 90 | REP | ❌ |
| IMD1012 | INTRODUÇÃO ÀS TÉCNICAS DE PROGRAMAÇÃO | 2024.2 | 90 | APR | ✅ |
| IMD0024 | CÁLCULO DIFERENCIAL E INTEGRAL I | 2025.1 | 90 | REP | ❌ |
| IMD0029 | ESTRUTURA DE DADOS BÁSICAS I | 2025.1 | 60 | APR | ✅ |
| IMD0030 | LINGUAGEM DE PROGRAMAÇÃO I | 2025.1 | 60 | APR | ✅ |
| IMD0034 | VETORES E GEOMETRIA ANALÍTICA | 2025.1 | 60 | APR | ✅ |
| ... | ... | ... | ... | ... | ... |

### Situações que contam como "concluído":
- `APR` - Aprovado por média
- `APRN` - Aprovado por nota mínima
- `TRANS` - Transferido (fez em outra instituição)
- `INCORP` - Incorporado (mobilidade estudantil)
- `CUMP` - Cumpriu (aproveitou de outro curso na UFRN)
- `DISP` - Dispensado

### Situações que NÃO contam:
- `REP` / `REPF` / `REPMF` / `REPN` / `REPNF` - Reprovado
- `TRANC` - Trancado
- `MATR` - Matriculado (cursando)
- `CANC` - Cancelado
- `REC` - Em recuperação

---

## 2. Algoritmo de Recomendação

### Para cada EstruturaCurricular de graduação (nivel_ensino = 'GRADUAÇÃO'):
```
1. Buscar componentes OBRIGATÓRIOS da estrutura (EstruturaComponente.tipoVinculo = 'OBRIGATORIO')
2. Filtrar Concluiu do aluno onde idComponente ∈ obrigatórios E situação ∈ {APR, APRN, TRANS, INCORP, CUMP, DISP}
3. Somar chTotal dos componentes concluídos
4. pct = (soma_ch_concluida / estrutura.chTotalMinima) * 100
5. Ordenar por pct desc (empate: maior chTotalMinima)
```

### Retorno:
```json
{
  "aluno": { "matricula", "nome", "email" },
  "recomendacaoPrincipal": {
    "idEstrutura": 133804382,
    "codigo": "03",
    "nomeMatriz": "TECNOLOGIA DA INFORMAÇÃO - NATAL - MT - BACHARELADO",
    "chTotalMinima": 2600,
    "chConcluida": 960,
    "pctConcluido": 36.92
  },
  "alternativas": [
    { "idEstrutura": ..., "codigo": ..., "nomeMatriz": ..., "chTotalMinima": ..., "chConcluida": ..., "pctConcluido": ... },
    ...
  ] // top 5
}
```

---

## 3. Arquitetura NestJS

### Módulos a criar:
```
src/
├── historico/
│   ├── historico.module.ts
│   ├── historico.controller.ts
│   ├── historico.service.ts
│   ├── dto/
│   │   ├── upload-historico.dto.ts
│   │   └── historico-response.dto.ts
│   ├── services/
│   │   ├── pdf-extractor.service.ts
│   │   └── recomendacao.service.ts
│   └── interfaces/
│       └── historico-parsed.interface.ts
├── aluno/ (existente - estender)
│   ├── aluno.service.ts (adicionar upsert + createConcluiuBulk)
```

### Fluxo POST /historico/upload:
```
1. Recebe multipart/form-data com file (PDF)
2. PdfExtractorService.extract(file.buffer) → HistoricoParsed
   - Parse texto → { matricula, nome, email?, curso, curriculoCodigo, componentes: [{ codigo, semestre, ch, situacao }] }
3. Validar/match componentes com banco (componente.codigo)
4. AlunoService.upsertAluno({ matricula, nome, email, idEstrutura: 0 })
5. AlunoService.createConcluiuBulk(matricula, componentesValidos)
6. RecomendacaoService.calcularRecomendacao(matricula)
7. Atualizar Aluno.idEstrutura = recomendacaoPrincipal.idEstrutura
8. Criar Acompanha { matricula, idEstrutura, dataInicio: now }
9. Retornar resposta com recomendação
```

---

## 4. DTOs e Interfaces

### historico-parsed.interface.ts
```ts
export interface ComponenteHistorico {
  codigo: string;
  nome: string;
  semestre: string; // ex: "2024.1"
  chTotal: number;
  situacao: string; // APR, REP, TRANC, MATR, etc.
}

export interface HistoricoParsed {
  matricula: string;
  nome: string;
  email?: string;
  curso: string;
  curriculoCodigo: string; // ex: "03"
  componentes: ComponenteHistorico[];
}
```

### upload-historico.dto.ts
```ts
export class UploadHistoricoDto {
  @IsNotEmpty()
  file: Express.Multer.File; // PDF
}
```

### recomendacao-response.dto.ts
```ts
export class EstruturaRecomendadaDto {
  idEstrutura: bigint;
  codigo: string;
  nomeMatriz: string;
  chTotalMinima: number;
  chConcluida: number;
  pctConcluido: number;
}

export class RecomendacaoResponseDto {
  aluno: { matricula: string; nome: string; email: string };
  recomendacaoPrincipal: EstruturaRecomendadaDto;
  alternativas: EstruturaRecomendadaDto[];
  componentesNaoEncontrados: string[]; // códigos do PDF que não existem no banco
  componentesIgnorados: { codigo: string; motivo: string }[]; // REP, TRANC, MATR, etc.
}
```

---

## 5. PdfExtractorService - Lógica de Parse

### Estratégia: pdftotext + regex
1. `pdftotext -layout historico.pdf -` → texto com layout preservado
2. Regex para extrair:
   - **Matrícula**: `Matrícula:\s*(\d{11})`
   - **Nome**: `Nome:\s*\n\s*([A-Z\s]+)`
   - **Currículo**: `Currículo:\s*\n\s*(\d+)\s*-\s*[\d.]+`
   - **Componentes**: linhas com padrão `YYYY.N  CÓDIGO  NOME  ...  CH  ...  SITUAÇÃO`

### Exemplo de linha de componente no texto:
```
2024.1  IMD0017  PRÁTICAS DE LEITURA E ESCRITA EM PORTUGUÊS I  ...  30  ...  APR
2024.2  IMD0024  CÁLCULO DIFERENCIAL E INTEGRAL I  ...  90  ...  REP
```

### Regex sugerida:
```regex
(\d{4}\.[12])\s+([A-Z]{2,4}\d{3,4})\s+(.+?)\s+\d+\s+\d+\s+\d+\s+([\d,]+)\s+\d+\s+[\d,]+\s+[\d,]+\s+(APR|APRN|REP|REPF|REPMF|REPN|REPNF|TRANC|MATR|DISP|TRANS|INCORP|CUMP|CANC|REC)
```

---

## 6. Prisma Queries Chave

### Buscar obrigatórios de uma estrutura:
```ts
const obrigatorios = await prisma.estruturaComponente.findMany({
  where: { idEstrutura, tipoVinculo: 'OBRIGATORIO' },
  select: { idComponente: true, componente: { select: { chTotal: true, codigo: true } } }
});
```

### Buscar concluídos do aluno nessa estrutura:
```ts
const concluidos = await prisma.concluiu.findMany({
  where: {
    matricula,
    idComponente: { in: obrigatorios.map(o => o.idComponente) }
  },
  include: { componente: true }
});
```

### Calcular %:
```ts
const chConcluida = concluidos.reduce((sum, c) => sum + c.componente.chTotal, 0);
const pct = (chConcluida / estrutura.chTotalMinima) * 100;
```

---

## 7. Próximos Passos (Ordem de Implementação)

1. ✅ **Análise do PDF** - CONCLUÍDA
2. 📝 **Criar `HistoricoModule`** com controller + service
3. 📝 **Implementar `PdfExtractorService`** (pdftotext + regex)
4. 📝 **Implementar `RecomendacaoService`** (algoritmo acima)
5. 📝 **Estender `AlunoService`**: upsertAluno + createConcluiuBulk
6. 📝 **Testar com o PDF de exemplo**
7. 📝 **Frontend**: tela de upload + exibição de recomendação

---

## 8. Dependências a Adicionar

```json
// apps/api/package.json
"dependencies": {
  "multer": "^1.4.5-lts.1",
  "@types/multer": "^1.4.11"
}
```

`pdftotext` já está no sistema (poppler-utils).

---

## 9. Observações Importantes

- **Email**: não vem no PDF → frontend deve pedir ou permitir editar depois
- **ENADE**: aparece como "Dispensado" com CH=0 → ignorar (não é componente curricular)
- **Componentes duplicados no histórico**: mesma disciplina cursada múltiplas vezes (ex: IMD0024 aparece 3x). Só contar a que tem situação APR/APRN.
- **Optativos**: PDF mostra "Carga Horária Integralizada: Optativos 120h". Para recomendação, considerar só OBRIGATÓRIOS (conforme chTotalMinima da estrutura).
- **Equivalências**: se aluno fez componente equivalente (situação TRANS/INCORP/CUMP), o código no PDF pode ser diferente. Por enquanto, match exato por código. Futuro: consultar tabela `equivalencia`.