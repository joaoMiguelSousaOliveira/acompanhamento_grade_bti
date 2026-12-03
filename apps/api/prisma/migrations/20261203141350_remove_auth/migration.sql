/*
  Warnings:

  - You are about to drop the `credencial` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `sessao_refresh` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "credencial" DROP CONSTRAINT "credencial_matricula_fkey";

-- DropForeignKey
ALTER TABLE "sessao_refresh" DROP CONSTRAINT "sessao_refresh_matricula_fkey";

-- DropTable
DROP TABLE "credencial";

-- DropTable
DROP TABLE "sessao_refresh";
