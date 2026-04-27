/*
  Warnings:

  - You are about to drop the `Todo` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "Todo";

-- CreateTable
CREATE TABLE "Product" (
    "id" TEXT NOT NULL,
    "sku" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "variant" TEXT NOT NULL,
    "kategori" TEXT NOT NULL,
    "lokasi" TEXT NOT NULL,
    "stok" INTEGER NOT NULL,
    "min" INTEGER NOT NULL,
    "harga" INTEGER NOT NULL,
    "supplier" TEXT NOT NULL,
    "updated" TEXT NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InboundDoc" (
    "id" TEXT NOT NULL,
    "ref" TEXT NOT NULL,
    "po" TEXT NOT NULL,
    "supplier" TEXT NOT NULL,
    "items" INTEGER NOT NULL,
    "qty" INTEGER NOT NULL,
    "tanggal" TEXT NOT NULL,
    "penerima" TEXT NOT NULL,
    "status" TEXT NOT NULL,

    CONSTRAINT "InboundDoc_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OutboundDoc" (
    "id" TEXT NOT NULL,
    "ref" TEXT NOT NULL,
    "tujuan" TEXT NOT NULL,
    "items" INTEGER NOT NULL,
    "qty" INTEGER NOT NULL,
    "tanggal" TEXT NOT NULL,
    "picker" TEXT NOT NULL,
    "status" TEXT NOT NULL,

    CONSTRAINT "OutboundDoc_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Alert" (
    "id" TEXT NOT NULL,
    "sku" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "kategori" TEXT NOT NULL,
    "stok" INTEGER NOT NULL,
    "min" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "lastOrder" TEXT NOT NULL,

    CONSTRAINT "Alert_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "inisial" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "lokasi" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "lastLogin" TEXT NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Product_sku_key" ON "Product"("sku");

-- CreateIndex
CREATE UNIQUE INDEX "InboundDoc_ref_key" ON "InboundDoc"("ref");

-- CreateIndex
CREATE UNIQUE INDEX "OutboundDoc_ref_key" ON "OutboundDoc"("ref");

-- CreateIndex
CREATE UNIQUE INDEX "Alert_sku_key" ON "Alert"("sku");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
