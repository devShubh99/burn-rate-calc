-- CreateTable
CREATE TABLE "FounderProfile" (
    "id" TEXT NOT NULL,
    "clerkUserId" TEXT NOT NULL,
    "companyName" TEXT,
    "industry" TEXT,
    "stage" TEXT,
    "foundedDate" TIMESTAMP(3),
    "encryptedApiKey" TEXT,
    "theme" TEXT NOT NULL DEFAULT 'dark',
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FounderProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BurnSnapshot" (
    "id" TEXT NOT NULL,
    "founderId" TEXT NOT NULL,
    "snapshotDate" TIMESTAMP(3) NOT NULL,
    "periodLabel" TEXT NOT NULL,
    "inputs" JSONB NOT NULL,
    "metrics" JSONB NOT NULL,
    "notes" TEXT,
    "isAutoSave" BOOLEAN NOT NULL DEFAULT false,
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BurnSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FounderProfile_clerkUserId_key" ON "FounderProfile"("clerkUserId");

-- CreateIndex
CREATE INDEX "BurnSnapshot_founderId_snapshotDate_idx" ON "BurnSnapshot"("founderId", "snapshotDate");

-- CreateIndex
CREATE INDEX "BurnSnapshot_founderId_isAutoSave_idx" ON "BurnSnapshot"("founderId", "isAutoSave");

-- CreateIndex
CREATE UNIQUE INDEX "BurnSnapshot_founderId_periodLabel_key" ON "BurnSnapshot"("founderId", "periodLabel");

-- AddForeignKey
ALTER TABLE "BurnSnapshot" ADD CONSTRAINT "BurnSnapshot_founderId_fkey" FOREIGN KEY ("founderId") REFERENCES "FounderProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
