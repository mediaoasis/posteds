-- CreateIndex
CREATE INDEX "BrandDNA_userId_isActive_idx" ON "public"."BrandDNA"("userId", "isActive");

-- CreateIndex
CREATE INDEX "BrandDNA_createdAt_idx" ON "public"."BrandDNA"("createdAt");

-- CreateIndex
CREATE INDEX "Config_key_idx" ON "public"."Config"("key");

-- CreateIndex
CREATE INDEX "ContentStrategy_userId_isActive_idx" ON "public"."ContentStrategy"("userId", "isActive");

-- CreateIndex
CREATE INDEX "ContentStrategy_createdAt_idx" ON "public"."ContentStrategy"("createdAt");

-- CreateIndex
CREATE INDEX "CreditTransaction_action_idx" ON "public"."CreditTransaction"("action");

-- CreateIndex
CREATE INDEX "CreditTransaction_userId_createdAt_idx" ON "public"."CreditTransaction"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "Log_userId_idx" ON "public"."Log"("userId");

-- CreateIndex
CREATE INDEX "Log_createdAt_idx" ON "public"."Log"("createdAt");

-- CreateIndex
CREATE INDEX "Log_action_idx" ON "public"."Log"("action");

-- CreateIndex
CREATE INDEX "Log_userId_createdAt_idx" ON "public"."Log"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "MediaAsset_userId_type_idx" ON "public"."MediaAsset"("userId", "type");

-- CreateIndex
CREATE INDEX "MediaAsset_userId_createdAt_idx" ON "public"."MediaAsset"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "MediaAsset_usageCount_idx" ON "public"."MediaAsset"("usageCount");

-- CreateIndex
CREATE INDEX "MonetizationPlan_userId_isActive_idx" ON "public"."MonetizationPlan"("userId", "isActive");

-- CreateIndex
CREATE INDEX "MonetizationPlan_createdAt_idx" ON "public"."MonetizationPlan"("createdAt");
