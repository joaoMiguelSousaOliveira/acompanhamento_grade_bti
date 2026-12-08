import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type EstruturaComponenteModel = runtime.Types.Result.DefaultSelection<Prisma.$EstruturaComponentePayload>;
export type AggregateEstruturaComponente = {
    _count: EstruturaComponenteCountAggregateOutputType | null;
    _avg: EstruturaComponenteAvgAggregateOutputType | null;
    _sum: EstruturaComponenteSumAggregateOutputType | null;
    _min: EstruturaComponenteMinAggregateOutputType | null;
    _max: EstruturaComponenteMaxAggregateOutputType | null;
};
export type EstruturaComponenteAvgAggregateOutputType = {
    idEstrutura: number | null;
    idComponente: number | null;
    semestreOferta: number | null;
};
export type EstruturaComponenteSumAggregateOutputType = {
    idEstrutura: bigint | null;
    idComponente: bigint | null;
    semestreOferta: number | null;
};
export type EstruturaComponenteMinAggregateOutputType = {
    idEstrutura: bigint | null;
    idComponente: bigint | null;
    semestreOferta: number | null;
    tipoVinculo: string | null;
};
export type EstruturaComponenteMaxAggregateOutputType = {
    idEstrutura: bigint | null;
    idComponente: bigint | null;
    semestreOferta: number | null;
    tipoVinculo: string | null;
};
export type EstruturaComponenteCountAggregateOutputType = {
    idEstrutura: number;
    idComponente: number;
    semestreOferta: number;
    tipoVinculo: number;
    _all: number;
};
export type EstruturaComponenteAvgAggregateInputType = {
    idEstrutura?: true;
    idComponente?: true;
    semestreOferta?: true;
};
export type EstruturaComponenteSumAggregateInputType = {
    idEstrutura?: true;
    idComponente?: true;
    semestreOferta?: true;
};
export type EstruturaComponenteMinAggregateInputType = {
    idEstrutura?: true;
    idComponente?: true;
    semestreOferta?: true;
    tipoVinculo?: true;
};
export type EstruturaComponenteMaxAggregateInputType = {
    idEstrutura?: true;
    idComponente?: true;
    semestreOferta?: true;
    tipoVinculo?: true;
};
export type EstruturaComponenteCountAggregateInputType = {
    idEstrutura?: true;
    idComponente?: true;
    semestreOferta?: true;
    tipoVinculo?: true;
    _all?: true;
};
export type EstruturaComponenteAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.EstruturaComponenteWhereInput;
    orderBy?: Prisma.EstruturaComponenteOrderByWithRelationInput | Prisma.EstruturaComponenteOrderByWithRelationInput[];
    cursor?: Prisma.EstruturaComponenteWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | EstruturaComponenteCountAggregateInputType;
    _avg?: EstruturaComponenteAvgAggregateInputType;
    _sum?: EstruturaComponenteSumAggregateInputType;
    _min?: EstruturaComponenteMinAggregateInputType;
    _max?: EstruturaComponenteMaxAggregateInputType;
};
export type GetEstruturaComponenteAggregateType<T extends EstruturaComponenteAggregateArgs> = {
    [P in keyof T & keyof AggregateEstruturaComponente]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateEstruturaComponente[P]> : Prisma.GetScalarType<T[P], AggregateEstruturaComponente[P]>;
};
export type EstruturaComponenteGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.EstruturaComponenteWhereInput;
    orderBy?: Prisma.EstruturaComponenteOrderByWithAggregationInput | Prisma.EstruturaComponenteOrderByWithAggregationInput[];
    by: Prisma.EstruturaComponenteScalarFieldEnum[] | Prisma.EstruturaComponenteScalarFieldEnum;
    having?: Prisma.EstruturaComponenteScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: EstruturaComponenteCountAggregateInputType | true;
    _avg?: EstruturaComponenteAvgAggregateInputType;
    _sum?: EstruturaComponenteSumAggregateInputType;
    _min?: EstruturaComponenteMinAggregateInputType;
    _max?: EstruturaComponenteMaxAggregateInputType;
};
export type EstruturaComponenteGroupByOutputType = {
    idEstrutura: bigint;
    idComponente: bigint;
    semestreOferta: number;
    tipoVinculo: string;
    _count: EstruturaComponenteCountAggregateOutputType | null;
    _avg: EstruturaComponenteAvgAggregateOutputType | null;
    _sum: EstruturaComponenteSumAggregateOutputType | null;
    _min: EstruturaComponenteMinAggregateOutputType | null;
    _max: EstruturaComponenteMaxAggregateOutputType | null;
};
export type GetEstruturaComponenteGroupByPayload<T extends EstruturaComponenteGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<EstruturaComponenteGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof EstruturaComponenteGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], EstruturaComponenteGroupByOutputType[P]> : Prisma.GetScalarType<T[P], EstruturaComponenteGroupByOutputType[P]>;
}>>;
export type EstruturaComponenteWhereInput = {
    AND?: Prisma.EstruturaComponenteWhereInput | Prisma.EstruturaComponenteWhereInput[];
    OR?: Prisma.EstruturaComponenteWhereInput[];
    NOT?: Prisma.EstruturaComponenteWhereInput | Prisma.EstruturaComponenteWhereInput[];
    idEstrutura?: Prisma.BigIntFilter<"EstruturaComponente"> | bigint | number;
    idComponente?: Prisma.BigIntFilter<"EstruturaComponente"> | bigint | number;
    semestreOferta?: Prisma.IntFilter<"EstruturaComponente"> | number;
    tipoVinculo?: Prisma.StringFilter<"EstruturaComponente"> | string;
    estrutura?: Prisma.XOR<Prisma.EstruturaCurricularScalarRelationFilter, Prisma.EstruturaCurricularWhereInput>;
    componente?: Prisma.XOR<Prisma.ComponenteScalarRelationFilter, Prisma.ComponenteWhereInput>;
};
export type EstruturaComponenteOrderByWithRelationInput = {
    idEstrutura?: Prisma.SortOrder;
    idComponente?: Prisma.SortOrder;
    semestreOferta?: Prisma.SortOrder;
    tipoVinculo?: Prisma.SortOrder;
    estrutura?: Prisma.EstruturaCurricularOrderByWithRelationInput;
    componente?: Prisma.ComponenteOrderByWithRelationInput;
};
export type EstruturaComponenteWhereUniqueInput = Prisma.AtLeast<{
    idEstrutura_idComponente?: Prisma.EstruturaComponenteIdEstruturaIdComponenteCompoundUniqueInput;
    AND?: Prisma.EstruturaComponenteWhereInput | Prisma.EstruturaComponenteWhereInput[];
    OR?: Prisma.EstruturaComponenteWhereInput[];
    NOT?: Prisma.EstruturaComponenteWhereInput | Prisma.EstruturaComponenteWhereInput[];
    idEstrutura?: Prisma.BigIntFilter<"EstruturaComponente"> | bigint | number;
    idComponente?: Prisma.BigIntFilter<"EstruturaComponente"> | bigint | number;
    semestreOferta?: Prisma.IntFilter<"EstruturaComponente"> | number;
    tipoVinculo?: Prisma.StringFilter<"EstruturaComponente"> | string;
    estrutura?: Prisma.XOR<Prisma.EstruturaCurricularScalarRelationFilter, Prisma.EstruturaCurricularWhereInput>;
    componente?: Prisma.XOR<Prisma.ComponenteScalarRelationFilter, Prisma.ComponenteWhereInput>;
}, "idEstrutura_idComponente">;
export type EstruturaComponenteOrderByWithAggregationInput = {
    idEstrutura?: Prisma.SortOrder;
    idComponente?: Prisma.SortOrder;
    semestreOferta?: Prisma.SortOrder;
    tipoVinculo?: Prisma.SortOrder;
    _count?: Prisma.EstruturaComponenteCountOrderByAggregateInput;
    _avg?: Prisma.EstruturaComponenteAvgOrderByAggregateInput;
    _max?: Prisma.EstruturaComponenteMaxOrderByAggregateInput;
    _min?: Prisma.EstruturaComponenteMinOrderByAggregateInput;
    _sum?: Prisma.EstruturaComponenteSumOrderByAggregateInput;
};
export type EstruturaComponenteScalarWhereWithAggregatesInput = {
    AND?: Prisma.EstruturaComponenteScalarWhereWithAggregatesInput | Prisma.EstruturaComponenteScalarWhereWithAggregatesInput[];
    OR?: Prisma.EstruturaComponenteScalarWhereWithAggregatesInput[];
    NOT?: Prisma.EstruturaComponenteScalarWhereWithAggregatesInput | Prisma.EstruturaComponenteScalarWhereWithAggregatesInput[];
    idEstrutura?: Prisma.BigIntWithAggregatesFilter<"EstruturaComponente"> | bigint | number;
    idComponente?: Prisma.BigIntWithAggregatesFilter<"EstruturaComponente"> | bigint | number;
    semestreOferta?: Prisma.IntWithAggregatesFilter<"EstruturaComponente"> | number;
    tipoVinculo?: Prisma.StringWithAggregatesFilter<"EstruturaComponente"> | string;
};
export type EstruturaComponenteCreateInput = {
    semestreOferta: number;
    tipoVinculo: string;
    estrutura: Prisma.EstruturaCurricularCreateNestedOneWithoutEstruturaComponentesInput;
    componente: Prisma.ComponenteCreateNestedOneWithoutEstruturaComponentesInput;
};
export type EstruturaComponenteUncheckedCreateInput = {
    idEstrutura: bigint | number;
    idComponente: bigint | number;
    semestreOferta: number;
    tipoVinculo: string;
};
export type EstruturaComponenteUpdateInput = {
    semestreOferta?: Prisma.IntFieldUpdateOperationsInput | number;
    tipoVinculo?: Prisma.StringFieldUpdateOperationsInput | string;
    estrutura?: Prisma.EstruturaCurricularUpdateOneRequiredWithoutEstruturaComponentesNestedInput;
    componente?: Prisma.ComponenteUpdateOneRequiredWithoutEstruturaComponentesNestedInput;
};
export type EstruturaComponenteUncheckedUpdateInput = {
    idEstrutura?: Prisma.BigIntFieldUpdateOperationsInput | bigint | number;
    idComponente?: Prisma.BigIntFieldUpdateOperationsInput | bigint | number;
    semestreOferta?: Prisma.IntFieldUpdateOperationsInput | number;
    tipoVinculo?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type EstruturaComponenteCreateManyInput = {
    idEstrutura: bigint | number;
    idComponente: bigint | number;
    semestreOferta: number;
    tipoVinculo: string;
};
export type EstruturaComponenteUpdateManyMutationInput = {
    semestreOferta?: Prisma.IntFieldUpdateOperationsInput | number;
    tipoVinculo?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type EstruturaComponenteUncheckedUpdateManyInput = {
    idEstrutura?: Prisma.BigIntFieldUpdateOperationsInput | bigint | number;
    idComponente?: Prisma.BigIntFieldUpdateOperationsInput | bigint | number;
    semestreOferta?: Prisma.IntFieldUpdateOperationsInput | number;
    tipoVinculo?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type EstruturaComponenteListRelationFilter = {
    every?: Prisma.EstruturaComponenteWhereInput;
    some?: Prisma.EstruturaComponenteWhereInput;
    none?: Prisma.EstruturaComponenteWhereInput;
};
export type EstruturaComponenteOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type EstruturaComponenteIdEstruturaIdComponenteCompoundUniqueInput = {
    idEstrutura: bigint | number;
    idComponente: bigint | number;
};
export type EstruturaComponenteCountOrderByAggregateInput = {
    idEstrutura?: Prisma.SortOrder;
    idComponente?: Prisma.SortOrder;
    semestreOferta?: Prisma.SortOrder;
    tipoVinculo?: Prisma.SortOrder;
};
export type EstruturaComponenteAvgOrderByAggregateInput = {
    idEstrutura?: Prisma.SortOrder;
    idComponente?: Prisma.SortOrder;
    semestreOferta?: Prisma.SortOrder;
};
export type EstruturaComponenteMaxOrderByAggregateInput = {
    idEstrutura?: Prisma.SortOrder;
    idComponente?: Prisma.SortOrder;
    semestreOferta?: Prisma.SortOrder;
    tipoVinculo?: Prisma.SortOrder;
};
export type EstruturaComponenteMinOrderByAggregateInput = {
    idEstrutura?: Prisma.SortOrder;
    idComponente?: Prisma.SortOrder;
    semestreOferta?: Prisma.SortOrder;
    tipoVinculo?: Prisma.SortOrder;
};
export type EstruturaComponenteSumOrderByAggregateInput = {
    idEstrutura?: Prisma.SortOrder;
    idComponente?: Prisma.SortOrder;
    semestreOferta?: Prisma.SortOrder;
};
export type EstruturaComponenteCreateNestedManyWithoutEstruturaInput = {
    create?: Prisma.XOR<Prisma.EstruturaComponenteCreateWithoutEstruturaInput, Prisma.EstruturaComponenteUncheckedCreateWithoutEstruturaInput> | Prisma.EstruturaComponenteCreateWithoutEstruturaInput[] | Prisma.EstruturaComponenteUncheckedCreateWithoutEstruturaInput[];
    connectOrCreate?: Prisma.EstruturaComponenteCreateOrConnectWithoutEstruturaInput | Prisma.EstruturaComponenteCreateOrConnectWithoutEstruturaInput[];
    createMany?: Prisma.EstruturaComponenteCreateManyEstruturaInputEnvelope;
    connect?: Prisma.EstruturaComponenteWhereUniqueInput | Prisma.EstruturaComponenteWhereUniqueInput[];
};
export type EstruturaComponenteUncheckedCreateNestedManyWithoutEstruturaInput = {
    create?: Prisma.XOR<Prisma.EstruturaComponenteCreateWithoutEstruturaInput, Prisma.EstruturaComponenteUncheckedCreateWithoutEstruturaInput> | Prisma.EstruturaComponenteCreateWithoutEstruturaInput[] | Prisma.EstruturaComponenteUncheckedCreateWithoutEstruturaInput[];
    connectOrCreate?: Prisma.EstruturaComponenteCreateOrConnectWithoutEstruturaInput | Prisma.EstruturaComponenteCreateOrConnectWithoutEstruturaInput[];
    createMany?: Prisma.EstruturaComponenteCreateManyEstruturaInputEnvelope;
    connect?: Prisma.EstruturaComponenteWhereUniqueInput | Prisma.EstruturaComponenteWhereUniqueInput[];
};
export type EstruturaComponenteUpdateManyWithoutEstruturaNestedInput = {
    create?: Prisma.XOR<Prisma.EstruturaComponenteCreateWithoutEstruturaInput, Prisma.EstruturaComponenteUncheckedCreateWithoutEstruturaInput> | Prisma.EstruturaComponenteCreateWithoutEstruturaInput[] | Prisma.EstruturaComponenteUncheckedCreateWithoutEstruturaInput[];
    connectOrCreate?: Prisma.EstruturaComponenteCreateOrConnectWithoutEstruturaInput | Prisma.EstruturaComponenteCreateOrConnectWithoutEstruturaInput[];
    upsert?: Prisma.EstruturaComponenteUpsertWithWhereUniqueWithoutEstruturaInput | Prisma.EstruturaComponenteUpsertWithWhereUniqueWithoutEstruturaInput[];
    createMany?: Prisma.EstruturaComponenteCreateManyEstruturaInputEnvelope;
    set?: Prisma.EstruturaComponenteWhereUniqueInput | Prisma.EstruturaComponenteWhereUniqueInput[];
    disconnect?: Prisma.EstruturaComponenteWhereUniqueInput | Prisma.EstruturaComponenteWhereUniqueInput[];
    delete?: Prisma.EstruturaComponenteWhereUniqueInput | Prisma.EstruturaComponenteWhereUniqueInput[];
    connect?: Prisma.EstruturaComponenteWhereUniqueInput | Prisma.EstruturaComponenteWhereUniqueInput[];
    update?: Prisma.EstruturaComponenteUpdateWithWhereUniqueWithoutEstruturaInput | Prisma.EstruturaComponenteUpdateWithWhereUniqueWithoutEstruturaInput[];
    updateMany?: Prisma.EstruturaComponenteUpdateManyWithWhereWithoutEstruturaInput | Prisma.EstruturaComponenteUpdateManyWithWhereWithoutEstruturaInput[];
    deleteMany?: Prisma.EstruturaComponenteScalarWhereInput | Prisma.EstruturaComponenteScalarWhereInput[];
};
export type EstruturaComponenteUncheckedUpdateManyWithoutEstruturaNestedInput = {
    create?: Prisma.XOR<Prisma.EstruturaComponenteCreateWithoutEstruturaInput, Prisma.EstruturaComponenteUncheckedCreateWithoutEstruturaInput> | Prisma.EstruturaComponenteCreateWithoutEstruturaInput[] | Prisma.EstruturaComponenteUncheckedCreateWithoutEstruturaInput[];
    connectOrCreate?: Prisma.EstruturaComponenteCreateOrConnectWithoutEstruturaInput | Prisma.EstruturaComponenteCreateOrConnectWithoutEstruturaInput[];
    upsert?: Prisma.EstruturaComponenteUpsertWithWhereUniqueWithoutEstruturaInput | Prisma.EstruturaComponenteUpsertWithWhereUniqueWithoutEstruturaInput[];
    createMany?: Prisma.EstruturaComponenteCreateManyEstruturaInputEnvelope;
    set?: Prisma.EstruturaComponenteWhereUniqueInput | Prisma.EstruturaComponenteWhereUniqueInput[];
    disconnect?: Prisma.EstruturaComponenteWhereUniqueInput | Prisma.EstruturaComponenteWhereUniqueInput[];
    delete?: Prisma.EstruturaComponenteWhereUniqueInput | Prisma.EstruturaComponenteWhereUniqueInput[];
    connect?: Prisma.EstruturaComponenteWhereUniqueInput | Prisma.EstruturaComponenteWhereUniqueInput[];
    update?: Prisma.EstruturaComponenteUpdateWithWhereUniqueWithoutEstruturaInput | Prisma.EstruturaComponenteUpdateWithWhereUniqueWithoutEstruturaInput[];
    updateMany?: Prisma.EstruturaComponenteUpdateManyWithWhereWithoutEstruturaInput | Prisma.EstruturaComponenteUpdateManyWithWhereWithoutEstruturaInput[];
    deleteMany?: Prisma.EstruturaComponenteScalarWhereInput | Prisma.EstruturaComponenteScalarWhereInput[];
};
export type EstruturaComponenteCreateNestedManyWithoutComponenteInput = {
    create?: Prisma.XOR<Prisma.EstruturaComponenteCreateWithoutComponenteInput, Prisma.EstruturaComponenteUncheckedCreateWithoutComponenteInput> | Prisma.EstruturaComponenteCreateWithoutComponenteInput[] | Prisma.EstruturaComponenteUncheckedCreateWithoutComponenteInput[];
    connectOrCreate?: Prisma.EstruturaComponenteCreateOrConnectWithoutComponenteInput | Prisma.EstruturaComponenteCreateOrConnectWithoutComponenteInput[];
    createMany?: Prisma.EstruturaComponenteCreateManyComponenteInputEnvelope;
    connect?: Prisma.EstruturaComponenteWhereUniqueInput | Prisma.EstruturaComponenteWhereUniqueInput[];
};
export type EstruturaComponenteUncheckedCreateNestedManyWithoutComponenteInput = {
    create?: Prisma.XOR<Prisma.EstruturaComponenteCreateWithoutComponenteInput, Prisma.EstruturaComponenteUncheckedCreateWithoutComponenteInput> | Prisma.EstruturaComponenteCreateWithoutComponenteInput[] | Prisma.EstruturaComponenteUncheckedCreateWithoutComponenteInput[];
    connectOrCreate?: Prisma.EstruturaComponenteCreateOrConnectWithoutComponenteInput | Prisma.EstruturaComponenteCreateOrConnectWithoutComponenteInput[];
    createMany?: Prisma.EstruturaComponenteCreateManyComponenteInputEnvelope;
    connect?: Prisma.EstruturaComponenteWhereUniqueInput | Prisma.EstruturaComponenteWhereUniqueInput[];
};
export type EstruturaComponenteUpdateManyWithoutComponenteNestedInput = {
    create?: Prisma.XOR<Prisma.EstruturaComponenteCreateWithoutComponenteInput, Prisma.EstruturaComponenteUncheckedCreateWithoutComponenteInput> | Prisma.EstruturaComponenteCreateWithoutComponenteInput[] | Prisma.EstruturaComponenteUncheckedCreateWithoutComponenteInput[];
    connectOrCreate?: Prisma.EstruturaComponenteCreateOrConnectWithoutComponenteInput | Prisma.EstruturaComponenteCreateOrConnectWithoutComponenteInput[];
    upsert?: Prisma.EstruturaComponenteUpsertWithWhereUniqueWithoutComponenteInput | Prisma.EstruturaComponenteUpsertWithWhereUniqueWithoutComponenteInput[];
    createMany?: Prisma.EstruturaComponenteCreateManyComponenteInputEnvelope;
    set?: Prisma.EstruturaComponenteWhereUniqueInput | Prisma.EstruturaComponenteWhereUniqueInput[];
    disconnect?: Prisma.EstruturaComponenteWhereUniqueInput | Prisma.EstruturaComponenteWhereUniqueInput[];
    delete?: Prisma.EstruturaComponenteWhereUniqueInput | Prisma.EstruturaComponenteWhereUniqueInput[];
    connect?: Prisma.EstruturaComponenteWhereUniqueInput | Prisma.EstruturaComponenteWhereUniqueInput[];
    update?: Prisma.EstruturaComponenteUpdateWithWhereUniqueWithoutComponenteInput | Prisma.EstruturaComponenteUpdateWithWhereUniqueWithoutComponenteInput[];
    updateMany?: Prisma.EstruturaComponenteUpdateManyWithWhereWithoutComponenteInput | Prisma.EstruturaComponenteUpdateManyWithWhereWithoutComponenteInput[];
    deleteMany?: Prisma.EstruturaComponenteScalarWhereInput | Prisma.EstruturaComponenteScalarWhereInput[];
};
export type EstruturaComponenteUncheckedUpdateManyWithoutComponenteNestedInput = {
    create?: Prisma.XOR<Prisma.EstruturaComponenteCreateWithoutComponenteInput, Prisma.EstruturaComponenteUncheckedCreateWithoutComponenteInput> | Prisma.EstruturaComponenteCreateWithoutComponenteInput[] | Prisma.EstruturaComponenteUncheckedCreateWithoutComponenteInput[];
    connectOrCreate?: Prisma.EstruturaComponenteCreateOrConnectWithoutComponenteInput | Prisma.EstruturaComponenteCreateOrConnectWithoutComponenteInput[];
    upsert?: Prisma.EstruturaComponenteUpsertWithWhereUniqueWithoutComponenteInput | Prisma.EstruturaComponenteUpsertWithWhereUniqueWithoutComponenteInput[];
    createMany?: Prisma.EstruturaComponenteCreateManyComponenteInputEnvelope;
    set?: Prisma.EstruturaComponenteWhereUniqueInput | Prisma.EstruturaComponenteWhereUniqueInput[];
    disconnect?: Prisma.EstruturaComponenteWhereUniqueInput | Prisma.EstruturaComponenteWhereUniqueInput[];
    delete?: Prisma.EstruturaComponenteWhereUniqueInput | Prisma.EstruturaComponenteWhereUniqueInput[];
    connect?: Prisma.EstruturaComponenteWhereUniqueInput | Prisma.EstruturaComponenteWhereUniqueInput[];
    update?: Prisma.EstruturaComponenteUpdateWithWhereUniqueWithoutComponenteInput | Prisma.EstruturaComponenteUpdateWithWhereUniqueWithoutComponenteInput[];
    updateMany?: Prisma.EstruturaComponenteUpdateManyWithWhereWithoutComponenteInput | Prisma.EstruturaComponenteUpdateManyWithWhereWithoutComponenteInput[];
    deleteMany?: Prisma.EstruturaComponenteScalarWhereInput | Prisma.EstruturaComponenteScalarWhereInput[];
};
export type EstruturaComponenteCreateWithoutEstruturaInput = {
    semestreOferta: number;
    tipoVinculo: string;
    componente: Prisma.ComponenteCreateNestedOneWithoutEstruturaComponentesInput;
};
export type EstruturaComponenteUncheckedCreateWithoutEstruturaInput = {
    idComponente: bigint | number;
    semestreOferta: number;
    tipoVinculo: string;
};
export type EstruturaComponenteCreateOrConnectWithoutEstruturaInput = {
    where: Prisma.EstruturaComponenteWhereUniqueInput;
    create: Prisma.XOR<Prisma.EstruturaComponenteCreateWithoutEstruturaInput, Prisma.EstruturaComponenteUncheckedCreateWithoutEstruturaInput>;
};
export type EstruturaComponenteCreateManyEstruturaInputEnvelope = {
    data: Prisma.EstruturaComponenteCreateManyEstruturaInput | Prisma.EstruturaComponenteCreateManyEstruturaInput[];
    skipDuplicates?: boolean;
};
export type EstruturaComponenteUpsertWithWhereUniqueWithoutEstruturaInput = {
    where: Prisma.EstruturaComponenteWhereUniqueInput;
    update: Prisma.XOR<Prisma.EstruturaComponenteUpdateWithoutEstruturaInput, Prisma.EstruturaComponenteUncheckedUpdateWithoutEstruturaInput>;
    create: Prisma.XOR<Prisma.EstruturaComponenteCreateWithoutEstruturaInput, Prisma.EstruturaComponenteUncheckedCreateWithoutEstruturaInput>;
};
export type EstruturaComponenteUpdateWithWhereUniqueWithoutEstruturaInput = {
    where: Prisma.EstruturaComponenteWhereUniqueInput;
    data: Prisma.XOR<Prisma.EstruturaComponenteUpdateWithoutEstruturaInput, Prisma.EstruturaComponenteUncheckedUpdateWithoutEstruturaInput>;
};
export type EstruturaComponenteUpdateManyWithWhereWithoutEstruturaInput = {
    where: Prisma.EstruturaComponenteScalarWhereInput;
    data: Prisma.XOR<Prisma.EstruturaComponenteUpdateManyMutationInput, Prisma.EstruturaComponenteUncheckedUpdateManyWithoutEstruturaInput>;
};
export type EstruturaComponenteScalarWhereInput = {
    AND?: Prisma.EstruturaComponenteScalarWhereInput | Prisma.EstruturaComponenteScalarWhereInput[];
    OR?: Prisma.EstruturaComponenteScalarWhereInput[];
    NOT?: Prisma.EstruturaComponenteScalarWhereInput | Prisma.EstruturaComponenteScalarWhereInput[];
    idEstrutura?: Prisma.BigIntFilter<"EstruturaComponente"> | bigint | number;
    idComponente?: Prisma.BigIntFilter<"EstruturaComponente"> | bigint | number;
    semestreOferta?: Prisma.IntFilter<"EstruturaComponente"> | number;
    tipoVinculo?: Prisma.StringFilter<"EstruturaComponente"> | string;
};
export type EstruturaComponenteCreateWithoutComponenteInput = {
    semestreOferta: number;
    tipoVinculo: string;
    estrutura: Prisma.EstruturaCurricularCreateNestedOneWithoutEstruturaComponentesInput;
};
export type EstruturaComponenteUncheckedCreateWithoutComponenteInput = {
    idEstrutura: bigint | number;
    semestreOferta: number;
    tipoVinculo: string;
};
export type EstruturaComponenteCreateOrConnectWithoutComponenteInput = {
    where: Prisma.EstruturaComponenteWhereUniqueInput;
    create: Prisma.XOR<Prisma.EstruturaComponenteCreateWithoutComponenteInput, Prisma.EstruturaComponenteUncheckedCreateWithoutComponenteInput>;
};
export type EstruturaComponenteCreateManyComponenteInputEnvelope = {
    data: Prisma.EstruturaComponenteCreateManyComponenteInput | Prisma.EstruturaComponenteCreateManyComponenteInput[];
    skipDuplicates?: boolean;
};
export type EstruturaComponenteUpsertWithWhereUniqueWithoutComponenteInput = {
    where: Prisma.EstruturaComponenteWhereUniqueInput;
    update: Prisma.XOR<Prisma.EstruturaComponenteUpdateWithoutComponenteInput, Prisma.EstruturaComponenteUncheckedUpdateWithoutComponenteInput>;
    create: Prisma.XOR<Prisma.EstruturaComponenteCreateWithoutComponenteInput, Prisma.EstruturaComponenteUncheckedCreateWithoutComponenteInput>;
};
export type EstruturaComponenteUpdateWithWhereUniqueWithoutComponenteInput = {
    where: Prisma.EstruturaComponenteWhereUniqueInput;
    data: Prisma.XOR<Prisma.EstruturaComponenteUpdateWithoutComponenteInput, Prisma.EstruturaComponenteUncheckedUpdateWithoutComponenteInput>;
};
export type EstruturaComponenteUpdateManyWithWhereWithoutComponenteInput = {
    where: Prisma.EstruturaComponenteScalarWhereInput;
    data: Prisma.XOR<Prisma.EstruturaComponenteUpdateManyMutationInput, Prisma.EstruturaComponenteUncheckedUpdateManyWithoutComponenteInput>;
};
export type EstruturaComponenteCreateManyEstruturaInput = {
    idComponente: bigint | number;
    semestreOferta: number;
    tipoVinculo: string;
};
export type EstruturaComponenteUpdateWithoutEstruturaInput = {
    semestreOferta?: Prisma.IntFieldUpdateOperationsInput | number;
    tipoVinculo?: Prisma.StringFieldUpdateOperationsInput | string;
    componente?: Prisma.ComponenteUpdateOneRequiredWithoutEstruturaComponentesNestedInput;
};
export type EstruturaComponenteUncheckedUpdateWithoutEstruturaInput = {
    idComponente?: Prisma.BigIntFieldUpdateOperationsInput | bigint | number;
    semestreOferta?: Prisma.IntFieldUpdateOperationsInput | number;
    tipoVinculo?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type EstruturaComponenteUncheckedUpdateManyWithoutEstruturaInput = {
    idComponente?: Prisma.BigIntFieldUpdateOperationsInput | bigint | number;
    semestreOferta?: Prisma.IntFieldUpdateOperationsInput | number;
    tipoVinculo?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type EstruturaComponenteCreateManyComponenteInput = {
    idEstrutura: bigint | number;
    semestreOferta: number;
    tipoVinculo: string;
};
export type EstruturaComponenteUpdateWithoutComponenteInput = {
    semestreOferta?: Prisma.IntFieldUpdateOperationsInput | number;
    tipoVinculo?: Prisma.StringFieldUpdateOperationsInput | string;
    estrutura?: Prisma.EstruturaCurricularUpdateOneRequiredWithoutEstruturaComponentesNestedInput;
};
export type EstruturaComponenteUncheckedUpdateWithoutComponenteInput = {
    idEstrutura?: Prisma.BigIntFieldUpdateOperationsInput | bigint | number;
    semestreOferta?: Prisma.IntFieldUpdateOperationsInput | number;
    tipoVinculo?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type EstruturaComponenteUncheckedUpdateManyWithoutComponenteInput = {
    idEstrutura?: Prisma.BigIntFieldUpdateOperationsInput | bigint | number;
    semestreOferta?: Prisma.IntFieldUpdateOperationsInput | number;
    tipoVinculo?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type EstruturaComponenteSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    idEstrutura?: boolean;
    idComponente?: boolean;
    semestreOferta?: boolean;
    tipoVinculo?: boolean;
    estrutura?: boolean | Prisma.EstruturaCurricularDefaultArgs<ExtArgs>;
    componente?: boolean | Prisma.ComponenteDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["estruturaComponente"]>;
export type EstruturaComponenteSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    idEstrutura?: boolean;
    idComponente?: boolean;
    semestreOferta?: boolean;
    tipoVinculo?: boolean;
    estrutura?: boolean | Prisma.EstruturaCurricularDefaultArgs<ExtArgs>;
    componente?: boolean | Prisma.ComponenteDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["estruturaComponente"]>;
export type EstruturaComponenteSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    idEstrutura?: boolean;
    idComponente?: boolean;
    semestreOferta?: boolean;
    tipoVinculo?: boolean;
    estrutura?: boolean | Prisma.EstruturaCurricularDefaultArgs<ExtArgs>;
    componente?: boolean | Prisma.ComponenteDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["estruturaComponente"]>;
export type EstruturaComponenteSelectScalar = {
    idEstrutura?: boolean;
    idComponente?: boolean;
    semestreOferta?: boolean;
    tipoVinculo?: boolean;
};
export type EstruturaComponenteOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"idEstrutura" | "idComponente" | "semestreOferta" | "tipoVinculo", ExtArgs["result"]["estruturaComponente"]>;
export type EstruturaComponenteInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    estrutura?: boolean | Prisma.EstruturaCurricularDefaultArgs<ExtArgs>;
    componente?: boolean | Prisma.ComponenteDefaultArgs<ExtArgs>;
};
export type EstruturaComponenteIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    estrutura?: boolean | Prisma.EstruturaCurricularDefaultArgs<ExtArgs>;
    componente?: boolean | Prisma.ComponenteDefaultArgs<ExtArgs>;
};
export type EstruturaComponenteIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    estrutura?: boolean | Prisma.EstruturaCurricularDefaultArgs<ExtArgs>;
    componente?: boolean | Prisma.ComponenteDefaultArgs<ExtArgs>;
};
export type $EstruturaComponentePayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "EstruturaComponente";
    objects: {
        estrutura: Prisma.$EstruturaCurricularPayload<ExtArgs>;
        componente: Prisma.$ComponentePayload<ExtArgs>;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        idEstrutura: bigint;
        idComponente: bigint;
        semestreOferta: number;
        tipoVinculo: string;
    }, ExtArgs["result"]["estruturaComponente"]>;
    composites: {};
};
export type EstruturaComponenteGetPayload<S extends boolean | null | undefined | EstruturaComponenteDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$EstruturaComponentePayload, S>;
export type EstruturaComponenteCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<EstruturaComponenteFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: EstruturaComponenteCountAggregateInputType | true;
};
export interface EstruturaComponenteDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['EstruturaComponente'];
        meta: {
            name: 'EstruturaComponente';
        };
    };
    findUnique<T extends EstruturaComponenteFindUniqueArgs>(args: Prisma.SelectSubset<T, EstruturaComponenteFindUniqueArgs<ExtArgs>>): Prisma.Prisma__EstruturaComponenteClient<runtime.Types.Result.GetResult<Prisma.$EstruturaComponentePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends EstruturaComponenteFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, EstruturaComponenteFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__EstruturaComponenteClient<runtime.Types.Result.GetResult<Prisma.$EstruturaComponentePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends EstruturaComponenteFindFirstArgs>(args?: Prisma.SelectSubset<T, EstruturaComponenteFindFirstArgs<ExtArgs>>): Prisma.Prisma__EstruturaComponenteClient<runtime.Types.Result.GetResult<Prisma.$EstruturaComponentePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends EstruturaComponenteFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, EstruturaComponenteFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__EstruturaComponenteClient<runtime.Types.Result.GetResult<Prisma.$EstruturaComponentePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends EstruturaComponenteFindManyArgs>(args?: Prisma.SelectSubset<T, EstruturaComponenteFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$EstruturaComponentePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends EstruturaComponenteCreateArgs>(args: Prisma.SelectSubset<T, EstruturaComponenteCreateArgs<ExtArgs>>): Prisma.Prisma__EstruturaComponenteClient<runtime.Types.Result.GetResult<Prisma.$EstruturaComponentePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends EstruturaComponenteCreateManyArgs>(args?: Prisma.SelectSubset<T, EstruturaComponenteCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends EstruturaComponenteCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, EstruturaComponenteCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$EstruturaComponentePayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends EstruturaComponenteDeleteArgs>(args: Prisma.SelectSubset<T, EstruturaComponenteDeleteArgs<ExtArgs>>): Prisma.Prisma__EstruturaComponenteClient<runtime.Types.Result.GetResult<Prisma.$EstruturaComponentePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends EstruturaComponenteUpdateArgs>(args: Prisma.SelectSubset<T, EstruturaComponenteUpdateArgs<ExtArgs>>): Prisma.Prisma__EstruturaComponenteClient<runtime.Types.Result.GetResult<Prisma.$EstruturaComponentePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends EstruturaComponenteDeleteManyArgs>(args?: Prisma.SelectSubset<T, EstruturaComponenteDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends EstruturaComponenteUpdateManyArgs>(args: Prisma.SelectSubset<T, EstruturaComponenteUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends EstruturaComponenteUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, EstruturaComponenteUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$EstruturaComponentePayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends EstruturaComponenteUpsertArgs>(args: Prisma.SelectSubset<T, EstruturaComponenteUpsertArgs<ExtArgs>>): Prisma.Prisma__EstruturaComponenteClient<runtime.Types.Result.GetResult<Prisma.$EstruturaComponentePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends EstruturaComponenteCountArgs>(args?: Prisma.Subset<T, EstruturaComponenteCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], EstruturaComponenteCountAggregateOutputType> : number>;
    aggregate<T extends EstruturaComponenteAggregateArgs>(args: Prisma.Subset<T, EstruturaComponenteAggregateArgs>): Prisma.PrismaPromise<GetEstruturaComponenteAggregateType<T>>;
    groupBy<T extends EstruturaComponenteGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: EstruturaComponenteGroupByArgs['orderBy'];
    } : {
        orderBy?: EstruturaComponenteGroupByArgs['orderBy'];
    }, OrderFields extends Prisma.ExcludeUnderscoreKeys<Prisma.Keys<Prisma.MaybeTupleToUnion<T['orderBy']>>>, ByFields extends Prisma.MaybeTupleToUnion<T['by']>, ByValid extends Prisma.Has<ByFields, OrderFields>, HavingFields extends Prisma.GetHavingFields<T['having']>, HavingValid extends Prisma.Has<ByFields, HavingFields>, ByEmpty extends T['by'] extends never[] ? Prisma.True : Prisma.False, InputErrors extends ByEmpty extends Prisma.True ? `Error: "by" must not be empty.` : HavingValid extends Prisma.False ? {
        [P in HavingFields]: P extends ByFields ? never : P extends string ? `Error: Field "${P}" used in "having" needs to be provided in "by".` : [
            Error,
            'Field ',
            P,
            ` in "having" needs to be provided in "by"`
        ];
    }[HavingFields] : 'take' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "take", you also need to provide "orderBy"' : 'skip' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "skip", you also need to provide "orderBy"' : ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, EstruturaComponenteGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetEstruturaComponenteGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: EstruturaComponenteFieldRefs;
}
export interface Prisma__EstruturaComponenteClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    estrutura<T extends Prisma.EstruturaCurricularDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.EstruturaCurricularDefaultArgs<ExtArgs>>): Prisma.Prisma__EstruturaCurricularClient<runtime.Types.Result.GetResult<Prisma.$EstruturaCurricularPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    componente<T extends Prisma.ComponenteDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.ComponenteDefaultArgs<ExtArgs>>): Prisma.Prisma__ComponenteClient<runtime.Types.Result.GetResult<Prisma.$ComponentePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface EstruturaComponenteFieldRefs {
    readonly idEstrutura: Prisma.FieldRef<"EstruturaComponente", 'BigInt'>;
    readonly idComponente: Prisma.FieldRef<"EstruturaComponente", 'BigInt'>;
    readonly semestreOferta: Prisma.FieldRef<"EstruturaComponente", 'Int'>;
    readonly tipoVinculo: Prisma.FieldRef<"EstruturaComponente", 'String'>;
}
export type EstruturaComponenteFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EstruturaComponenteSelect<ExtArgs> | null;
    omit?: Prisma.EstruturaComponenteOmit<ExtArgs> | null;
    include?: Prisma.EstruturaComponenteInclude<ExtArgs> | null;
    where: Prisma.EstruturaComponenteWhereUniqueInput;
};
export type EstruturaComponenteFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EstruturaComponenteSelect<ExtArgs> | null;
    omit?: Prisma.EstruturaComponenteOmit<ExtArgs> | null;
    include?: Prisma.EstruturaComponenteInclude<ExtArgs> | null;
    where: Prisma.EstruturaComponenteWhereUniqueInput;
};
export type EstruturaComponenteFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EstruturaComponenteSelect<ExtArgs> | null;
    omit?: Prisma.EstruturaComponenteOmit<ExtArgs> | null;
    include?: Prisma.EstruturaComponenteInclude<ExtArgs> | null;
    where?: Prisma.EstruturaComponenteWhereInput;
    orderBy?: Prisma.EstruturaComponenteOrderByWithRelationInput | Prisma.EstruturaComponenteOrderByWithRelationInput[];
    cursor?: Prisma.EstruturaComponenteWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.EstruturaComponenteScalarFieldEnum | Prisma.EstruturaComponenteScalarFieldEnum[];
};
export type EstruturaComponenteFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EstruturaComponenteSelect<ExtArgs> | null;
    omit?: Prisma.EstruturaComponenteOmit<ExtArgs> | null;
    include?: Prisma.EstruturaComponenteInclude<ExtArgs> | null;
    where?: Prisma.EstruturaComponenteWhereInput;
    orderBy?: Prisma.EstruturaComponenteOrderByWithRelationInput | Prisma.EstruturaComponenteOrderByWithRelationInput[];
    cursor?: Prisma.EstruturaComponenteWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.EstruturaComponenteScalarFieldEnum | Prisma.EstruturaComponenteScalarFieldEnum[];
};
export type EstruturaComponenteFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EstruturaComponenteSelect<ExtArgs> | null;
    omit?: Prisma.EstruturaComponenteOmit<ExtArgs> | null;
    include?: Prisma.EstruturaComponenteInclude<ExtArgs> | null;
    where?: Prisma.EstruturaComponenteWhereInput;
    orderBy?: Prisma.EstruturaComponenteOrderByWithRelationInput | Prisma.EstruturaComponenteOrderByWithRelationInput[];
    cursor?: Prisma.EstruturaComponenteWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.EstruturaComponenteScalarFieldEnum | Prisma.EstruturaComponenteScalarFieldEnum[];
};
export type EstruturaComponenteCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EstruturaComponenteSelect<ExtArgs> | null;
    omit?: Prisma.EstruturaComponenteOmit<ExtArgs> | null;
    include?: Prisma.EstruturaComponenteInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.EstruturaComponenteCreateInput, Prisma.EstruturaComponenteUncheckedCreateInput>;
};
export type EstruturaComponenteCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.EstruturaComponenteCreateManyInput | Prisma.EstruturaComponenteCreateManyInput[];
    skipDuplicates?: boolean;
};
export type EstruturaComponenteCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EstruturaComponenteSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.EstruturaComponenteOmit<ExtArgs> | null;
    data: Prisma.EstruturaComponenteCreateManyInput | Prisma.EstruturaComponenteCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.EstruturaComponenteIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type EstruturaComponenteUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EstruturaComponenteSelect<ExtArgs> | null;
    omit?: Prisma.EstruturaComponenteOmit<ExtArgs> | null;
    include?: Prisma.EstruturaComponenteInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.EstruturaComponenteUpdateInput, Prisma.EstruturaComponenteUncheckedUpdateInput>;
    where: Prisma.EstruturaComponenteWhereUniqueInput;
};
export type EstruturaComponenteUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.EstruturaComponenteUpdateManyMutationInput, Prisma.EstruturaComponenteUncheckedUpdateManyInput>;
    where?: Prisma.EstruturaComponenteWhereInput;
    limit?: number;
};
export type EstruturaComponenteUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EstruturaComponenteSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.EstruturaComponenteOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.EstruturaComponenteUpdateManyMutationInput, Prisma.EstruturaComponenteUncheckedUpdateManyInput>;
    where?: Prisma.EstruturaComponenteWhereInput;
    limit?: number;
    include?: Prisma.EstruturaComponenteIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type EstruturaComponenteUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EstruturaComponenteSelect<ExtArgs> | null;
    omit?: Prisma.EstruturaComponenteOmit<ExtArgs> | null;
    include?: Prisma.EstruturaComponenteInclude<ExtArgs> | null;
    where: Prisma.EstruturaComponenteWhereUniqueInput;
    create: Prisma.XOR<Prisma.EstruturaComponenteCreateInput, Prisma.EstruturaComponenteUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.EstruturaComponenteUpdateInput, Prisma.EstruturaComponenteUncheckedUpdateInput>;
};
export type EstruturaComponenteDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EstruturaComponenteSelect<ExtArgs> | null;
    omit?: Prisma.EstruturaComponenteOmit<ExtArgs> | null;
    include?: Prisma.EstruturaComponenteInclude<ExtArgs> | null;
    where: Prisma.EstruturaComponenteWhereUniqueInput;
};
export type EstruturaComponenteDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.EstruturaComponenteWhereInput;
    limit?: number;
};
export type EstruturaComponenteDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.EstruturaComponenteSelect<ExtArgs> | null;
    omit?: Prisma.EstruturaComponenteOmit<ExtArgs> | null;
    include?: Prisma.EstruturaComponenteInclude<ExtArgs> | null;
};
