/*
  Warnings:

  - You are about to drop the column `curso` on the `estrutura_curricular` table. All the data in the column will be lost.
  - You are about to drop the column `cursoIdCurso` on the `estrutura_curricular` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "estrutura_curricular" DROP COLUMN "curso",
DROP COLUMN "cursoIdCurso";
