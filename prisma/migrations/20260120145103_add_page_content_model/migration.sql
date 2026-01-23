-- CreateTable
CREATE TABLE "public"."PageContent" (
    "id" TEXT NOT NULL,
    "pageId" TEXT NOT NULL,
    "section" TEXT NOT NULL,
    "contentKey" TEXT NOT NULL,
    "contentValue" TEXT NOT NULL,
    "contentType" TEXT NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'en',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PageContent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PageContent_pageId_idx" ON "public"."PageContent"("pageId");

-- CreateIndex
CREATE INDEX "PageContent_isActive_idx" ON "public"."PageContent"("isActive");

-- CreateIndex
CREATE INDEX "PageContent_language_idx" ON "public"."PageContent"("language");

-- CreateIndex
CREATE UNIQUE INDEX "PageContent_pageId_section_contentKey_language_key" ON "public"."PageContent"("pageId", "section", "contentKey", "language");
