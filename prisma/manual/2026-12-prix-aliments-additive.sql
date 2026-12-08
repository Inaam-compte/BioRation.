-- Table des prix des aliments (Aliments > Gestion financière), en dinars tunisiens par kg brut.
-- 100 % additif : crée une nouvelle table, ne modifie ni n'efface rien d'existant.
-- Peut être rejoué sans risque (IF NOT EXISTS).

CREATE TABLE IF NOT EXISTS "PrixAliment" (
  "id"        TEXT             NOT NULL,
  "userId"    TEXT             NOT NULL,
  "cle"       TEXT             NOT NULL,
  "nom"       TEXT             NOT NULL,
  "prixParKg" DOUBLE PRECISION NOT NULL,
  "updatedAt" TIMESTAMP(3)     NOT NULL,
  CONSTRAINT "PrixAliment_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "PrixAliment_userId_cle_key" ON "PrixAliment"("userId", "cle");
CREATE INDEX IF NOT EXISTS "PrixAliment_userId_idx" ON "PrixAliment"("userId");
