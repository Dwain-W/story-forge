-- AlterTable
ALTER TABLE "public"."Project" ADD COLUMN     "errorMessage" TEXT,
ADD COLUMN     "outputUrl" TEXT,
ADD COLUMN     "providerJobId" TEXT,
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'completed',
ADD COLUMN     "type" TEXT NOT NULL DEFAULT 'image',
ALTER COLUMN "imageUrl" DROP NOT NULL;
