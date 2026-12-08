var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Controller, Get, Param, Query } from '@nestjs/common';
import { PrismaClient } from '../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
function toJsonSafe(obj) {
    if (obj === null || obj === undefined)
        return obj;
    if (typeof obj === 'bigint')
        return obj.toString();
    if (Array.isArray(obj))
        return obj.map(toJsonSafe);
    if (typeof obj === 'object') {
        const result = {};
        for (const key of Object.keys(obj)) {
            result[key] = toJsonSafe(obj[key]);
        }
        return result;
    }
    return obj;
}
let EstruturasController = class EstruturasController {
    prisma;
    constructor() {
        const connectionString = process.env.DATABASE_URL;
        const pool = new Pool({ connectionString });
        const adapter = new PrismaPg(pool);
        this.prisma = new PrismaClient({ adapter });
    }
    async listarEstruturas() {
        const result = await this.prisma.$queryRawUnsafe('SELECT * FROM f01_listar_estruturas()');
        return toJsonSafe(result);
    }
    async listarGrade(idEstrutura, tipo = 'TODOS') {
        const result = await this.prisma.$queryRawUnsafe('SELECT * FROM f02_listar_grade_estrutura($1::bigint, $2::text)', BigInt(idEstrutura), tipo);
        return toJsonSafe(result);
    }
};
__decorate([
    Get(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EstruturasController.prototype, "listarEstruturas", null);
__decorate([
    Get(':id/grade'),
    __param(0, Param('id')),
    __param(1, Query('tipo')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], EstruturasController.prototype, "listarGrade", null);
EstruturasController = __decorate([
    Controller('estruturas'),
    __metadata("design:paramtypes", [])
], EstruturasController);
export { EstruturasController };
//# sourceMappingURL=estruturas.controller.js.map