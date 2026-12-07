-- CreateTable
CREATE TABLE "estrutura_componente" (
    "id_estrutura" BIGINT NOT NULL,
    "id_componente" BIGINT NOT NULL,
    "semestre_oferta" INTEGER NOT NULL,
    "tipo_vinculo" VARCHAR(11) NOT NULL,

    CONSTRAINT "estrutura_componente_pkey" PRIMARY KEY ("id_estrutura","id_componente")
);

-- AddForeignKey
ALTER TABLE "estrutura_componente" ADD CONSTRAINT "estrutura_componente_id_estrutura_fkey" FOREIGN KEY ("id_estrutura") REFERENCES "estrutura_curricular"("id_estrutura") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "estrutura_componente" ADD CONSTRAINT "estrutura_componente_id_componente_fkey" FOREIGN KEY ("id_componente") REFERENCES "componente"("id_componente") ON DELETE RESTRICT ON UPDATE CASCADE;
