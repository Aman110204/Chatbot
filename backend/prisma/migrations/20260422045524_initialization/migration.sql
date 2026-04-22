-- CreateEnum
CREATE TYPE "QaType" AS ENUM ('TEXT', 'YES_NO', 'OPTIONS');

-- CreateTable
CREATE TABLE "laptops" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "brand" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "ram" INTEGER NOT NULL,
    "storage" INTEGER NOT NULL,
    "processor" TEXT NOT NULL,
    "gpu" TEXT NOT NULL,
    "battery" INTEGER NOT NULL,
    "weight" DOUBLE PRECISION NOT NULL,
    "cpuScore" DOUBLE PRECISION NOT NULL,
    "gpuScore" DOUBLE PRECISION NOT NULL,
    "batteryScore" DOUBLE PRECISION NOT NULL,
    "purposes" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "laptops_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "chat_sessions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "messages" JSONB NOT NULL DEFAULT '[]',
    "context" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "chat_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "qa_entries" (
    "id" SERIAL NOT NULL,
    "questionText" VARCHAR(500) NOT NULL,
    "type" "QaType" NOT NULL DEFAULT 'TEXT',
    "options" JSONB,
    "answer" TEXT,
    "tags" JSONB NOT NULL DEFAULT '[]',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "qa_entries_pkey" PRIMARY KEY ("id")
);
