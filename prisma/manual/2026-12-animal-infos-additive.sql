-- Informations propres à chaque espèce sur la fiche d'un animal (race, âge, gain, ponte).
-- 100 % additif : ajoute 5 colonnes facultatives à "Animal", ne modifie ni n'efface rien.
-- Peut être rejoué sans risque (IF NOT EXISTS).

ALTER TABLE "Animal" ADD COLUMN IF NOT EXISTS "race"       TEXT;
ALTER TABLE "Animal" ADD COLUMN IF NOT EXISTS "ageValue"   INTEGER;
ALTER TABLE "Animal" ADD COLUMN IF NOT EXISTS "ageUnit"    TEXT;
ALTER TABLE "Animal" ADD COLUMN IF NOT EXISTS "dailyGain"  DOUBLE PRECISION;
ALTER TABLE "Animal" ADD COLUMN IF NOT EXISTS "layingRate" DOUBLE PRECISION;
