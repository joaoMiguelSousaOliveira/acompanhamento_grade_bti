var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ApiProperty } from '@nestjs/swagger';
export class EstruturaRecomendadaDto {
    idEstrutura;
    codigo;
    nomeMatriz;
    chTotalMinima;
    chConcluida;
    pctConcluido;
}
__decorate([
    ApiProperty({ example: '133804382' }),
    __metadata("design:type", String)
], EstruturaRecomendadaDto.prototype, "idEstrutura", void 0);
__decorate([
    ApiProperty({ example: '03' }),
    __metadata("design:type", String)
], EstruturaRecomendadaDto.prototype, "codigo", void 0);
__decorate([
    ApiProperty({ example: 'TECNOLOGIA DA INFORMAÇÃO - NATAL - MT - BACHARELADO' }),
    __metadata("design:type", String)
], EstruturaRecomendadaDto.prototype, "nomeMatriz", void 0);
__decorate([
    ApiProperty({ example: 2600 }),
    __metadata("design:type", Number)
], EstruturaRecomendadaDto.prototype, "chTotalMinima", void 0);
__decorate([
    ApiProperty({ example: 960 }),
    __metadata("design:type", Number)
], EstruturaRecomendadaDto.prototype, "chConcluida", void 0);
__decorate([
    ApiProperty({ example: 36.92 }),
    __metadata("design:type", Number)
], EstruturaRecomendadaDto.prototype, "pctConcluido", void 0);
export class RecomendacaoResponseDto {
    aluno;
    recomendacaoPrincipal;
    alternativas;
    componentesNaoEncontrados;
    componentesIgnorados;
}
__decorate([
    ApiProperty(),
    __metadata("design:type", Object)
], RecomendacaoResponseDto.prototype, "aluno", void 0);
__decorate([
    ApiProperty({ type: EstruturaRecomendadaDto }),
    __metadata("design:type", EstruturaRecomendadaDto)
], RecomendacaoResponseDto.prototype, "recomendacaoPrincipal", void 0);
__decorate([
    ApiProperty({ type: [EstruturaRecomendadaDto] }),
    __metadata("design:type", Array)
], RecomendacaoResponseDto.prototype, "alternativas", void 0);
__decorate([
    ApiProperty({ type: [String], example: ['IMD9999', 'DIM9999'] }),
    __metadata("design:type", Array)
], RecomendacaoResponseDto.prototype, "componentesNaoEncontrados", void 0);
__decorate([
    ApiProperty({ type: 'array', items: { type: 'object', properties: { codigo: { type: 'string' }, motivo: { type: 'string' } } } }),
    __metadata("design:type", Array)
], RecomendacaoResponseDto.prototype, "componentesIgnorados", void 0);
//# sourceMappingURL=historico-response.dto.js.map