-- Colonnes et index nécessaires à l'authentification (Better Auth).
-- 100 % additif : n'efface rien, peut être rejoué sans risque (IF NOT EXISTS).
-- À exécuter UNE FOIS dans l'éditeur SQL de Neon AVANT d'activer DISABLE_AUTH=false.

ALTER TABLE "User"    ADD COLUMN IF NOT EXISTS "image" TEXT;
ALTER TABLE "Account" ADD COLUMN IF NOT EXISTS "idToken" TEXT;
ALTER TABLE "Account" ADD COLUMN IF NOT EXISTS "scope" TEXT;
ALTER TABLE "Account" ADD COLUMN IF NOT EXISTS "accessTokenExpiresAt" TIMESTAMP(3);
ALTER TABLE "Account" ADD COLUMN IF NOT EXISTS "refreshTokenExpiresAt" TIMESTAMP(3);

-- Un e-mail = un compte (échoue s'il existe déjà deux utilisateurs avec le même e-mail :
-- dans ce cas, corrigez les doublons avant de relancer cette ligne).
CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email");

-- APRÈS votre première inscription, pour récupérer les données déjà saisies sous le
-- compte principal (remplacez l'e-mail par le vôtre, puis décommentez) :
--
-- DO $$
-- DECLARE nouveau TEXT;
-- BEGIN
--   SELECT id INTO nouveau FROM "User" WHERE email = 'votre@email.com';
--   IF nouveau IS NULL THEN RAISE EXCEPTION 'Utilisateur introuvable'; END IF;
--   UPDATE "Animal"        SET "userId" = nouveau WHERE "userId" = 'main-account-user-id';
--   UPDATE "Aliment"       SET "userId" = nouveau WHERE "userId" = 'main-account-user-id';
--   UPDATE "Supplier"      SET "userId" = nouveau WHERE "userId" = 'main-account-user-id';
--   UPDATE "Stock"         SET "userId" = nouveau WHERE "userId" = 'main-account-user-id';
--   UPDATE "StockMovement" SET "userId" = nouveau WHERE "userId" = 'main-account-user-id';
--   UPDATE "PurchaseOrder" SET "userId" = nouveau WHERE "userId" = 'main-account-user-id';
-- END $$;
