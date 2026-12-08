-- Table des rations sauvegardées (bouton « Sauvegarder la ration »).
-- 100 % additif : crée une nouvelle table, ne modifie ni n'efface rien d'existant.
-- Peut être rejoué sans risque (IF NOT EXISTS).

CREATE TABLE IF NOT EXISTS "Ration" (
  "id"         TEXT         NOT NULL,
  "userId"     TEXT         NOT NULL,
  "titre"      TEXT         NOT NULL,
  "animalType" TEXT         NOT NULL,
  "besoins"    JSONB        NOT NULL,
  "aliments"   JSONB        NOT NULL,
  "resume"     JSONB        NOT NULL,
  "createdAt"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Ration_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "Ration_userId_idx" ON "Ration"("userId");
