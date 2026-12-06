-- CreateTable
CREATE TABLE "RentalListing" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "town" TEXT NOT NULL,
    "estate" TEXT NOT NULL,
    "address" TEXT,
    "propertyType" TEXT NOT NULL,
    "bedrooms" INTEGER NOT NULL DEFAULT 0,
    "monthlyRent" INTEGER NOT NULL,
    "distanceToTown" DOUBLE PRECISION,
    "security" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "amenities" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "imageUrl" TEXT,
    "contactName" TEXT NOT NULL,
    "contactPhone" TEXT NOT NULL,
    "available" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RentalListing_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RentalListing_town_idx" ON "RentalListing"("town");

-- CreateIndex
CREATE INDEX "RentalListing_estate_idx" ON "RentalListing"("estate");

-- CreateIndex
CREATE INDEX "RentalListing_monthlyRent_idx" ON "RentalListing"("monthlyRent");

-- CreateIndex
CREATE INDEX "RentalListing_propertyType_idx" ON "RentalListing"("propertyType");

-- CreateIndex
CREATE INDEX "RentalListing_available_idx" ON "RentalListing"("available");
