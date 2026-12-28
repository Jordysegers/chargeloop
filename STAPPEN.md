# ChargeLoop online zetten (Supabase + Vercel)

## Deel 1: Supabase (de database)
1. Open je project in Supabase en klik links op **SQL Editor** > **New query**.
2. Open het bestand `supabase.sql`, kopieer alles, plak het in de editor en klik **Run**. Je ziet "Success".
3. Klik links op **Authentication** > **Users** > **Add user** > **Create new user**.
   Vul je e-mailadres en een wachtwoord in en laat "Auto Confirm User" aanstaan. Dit is je inlog voor Beheer.
4. Ga naar **Authentication** > **Sign In / Providers** en zet **Allow new users to sign up** UIT. Zo kan niemand anders een account maken.

## Deel 2: Vercel (de website)
Met GitHub (aanbevolen):
1. Maak op github.com een nieuwe, lege repository (bijvoorbeeld `chargeloop-site`).
2. Klik **Add file** > **Upload files**, sleep alle bestanden uit deze map erin (geen zip, de losse bestanden) en klik **Commit changes**.
3. Ga naar vercel.com > **Add New** > **Project**, kies je repository en klik **Deploy**. Framework Preset: **Other**. Verder niets invullen.
4. Na een minuut staat de site online op een adres als `chargeloop-site.vercel.app`.

Eigen domein: in Vercel bij **Settings** > **Domains** voeg je `chargeloop.nl` toe en volg je de DNS-aanwijzingen.

## Beheer
Ga naar `jouwadres/beheer.html` en log in met het e-mailadres en wachtwoord uit stap 3.
Wijzigingen staan meteen op de site. Nieuwe berichten uit de formulieren zie je onder **Berichten**.

## Later aanpassen
Een bestand wijzigen in GitHub (of mij een nieuwe versie laten maken) en opnieuw committen: Vercel zet de nieuwe versie zelf online.

## Foto's echt verwijderen vanuit Beheer
Met **Media** > **Verwijderen** wordt het bestand zelf uit het project gehaald. Daarvoor heeft de website eenmalig een sleutel nodig:
1. GitHub: klik op je profielfoto, **Settings**, **Developer settings**, **Personal access tokens**, **Fine-grained tokens**, **Generate new token**.
2. Kies bij **Repository access** voor **Only select repositories** en dan alleen `chargeloop`.
3. Zet bij **Permissions** alleen **Contents** op **Read and write**. Kies een einddatum en maak de sleutel aan.
4. Vercel: open het project, **Settings**, **Environment Variables**. Naam `GITHUB_TOKEN`, plak de sleutel als waarde en sla op. Daarna **Deployments**, laatste versie, **Redeploy**.

Zonder sleutel wordt een foto alleen geblokkeerd. Beheer meldt dat dan.

Zet het project ook op privé (GitHub, project, **Settings**, onderaan **Change visibility**). In een openbaar project blijven oude versies van verwijderde foto's voor iedereen terug te vinden.
