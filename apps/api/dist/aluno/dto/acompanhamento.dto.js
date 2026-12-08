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
import { IsNotEmpty, IsString } from 'class-validator';
export class AcompanhamentoDto {
    acao;
}
__decorate([
    ApiProperty({ enum: ['INICIAR', 'FINALIZAR', 'REATIVAR'], example: 'INICIAR' }),
    IsNotEmpty(),
    IsString(),
    __metadata("design:type", String)
], AcompanhamentoDto.prototype, "acao", void 0);
export class NovaConclusaoDto {
    idComponente;
    semestreConclusao;
}
__decorate([
    ApiProperty({ example: 52790 }),
    IsNotEmpty(),
    __metadata("design:type", Number)
], NovaConclusaoDto.prototype, "idComponente", void 0);
__decorate([
    ApiProperty({ example: '2025.1' }),
    IsNotEmpty(),
    IsString(),
    __metadata("design:type", String)
], NovaConclusaoDto.prototype, "semestreConclusao", void 0);
export class MensagemDto {
    mensagem;
}
__decorate([
    ApiProperty({ example: 'Operação realizada com sucesso' }),
    __metadata("design:type", String)
], MensagemDto.prototype, "mensagem", void 0);
//# sourceMappingURL=acompanhamento.dto.js.map