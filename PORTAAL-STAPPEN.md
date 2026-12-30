# Partnerportaal: wat je eenmalig moet instellen

Het portaal staat op **/portaal**. Partners loggen daar in en zien realtime hoe vaak hun terminal(s) zijn gebruikt, de omzet en hun eigen deel. Jij ziet als beheerder alle partners en stelt per partner het percentage en de terminals in.

Er zijn drie stappen. Samen kost dit ongeveer 10 minuten. Je plakt nergens een geheime sleutel in de chat of in de code: de Stripe-sleutel zet je alleen in Vercel.

## Stap 1: Database (Supabase)
1. Open Supabase, ga naar **SQL Editor** en klik **New query**.
2. Open het bestand `supabase-partners.sql`, kopieer alles, plak het en klik **Run**. Je ziet "Success".
   Dit maakt twee afgeschermde tabellen: partners en gekoppelde terminals. Een partner kan alleen de eigen regel lezen.

## Stap 2: Stripe-sleutel met alleen leesrechten
1. Ga in Stripe naar **Ontwikkelaars** (Developers), dan **API-sleutels**, en klik **Beperkte sleutel maken** (Create restricted key).
2. Geef de sleutel een naam, bijvoorbeeld "ChargeLoop portaal".
3. Zet alleen deze rechten op **Lezen** (Read) en laat al het andere op "Geen":
   - **Charges** (Betalingen / Charges and Refunds)
   - **Balance** (Saldo en saldotransacties), nodig om de transactiekosten te lezen
   - **Terminal** (Terminal Readers)
4. Maak de sleutel aan en kopieer hem. Hij begint met `rk_live_`. Hij werkt alleen om te lezen, dus er kan niets mee betaald of terugbetaald worden.

## Stap 3: Sleutel en instellingen in Vercel
1. Open het project in Vercel, ga naar **Settings** en dan **Environment Variables**.
2. Voeg toe:
   | Naam | Waarde |
   |---|---|
   | `STRIPE_SECRET_KEY` | de sleutel uit stap 2 (begint met `rk_live_`) |
   | `DEPOSIT_CENTS` | `2000` (de borg van 20 euro telt niet mee als omzet). Zet op `0` om dit uit te zetten. |
3. Ga naar **Deployments** en klik bij de nieuwste op **Redeploy**, zodat de instellingen worden meegenomen.

## Een partner toevoegen
1. Ga naar `/portaal` en log in met je beheerders-account (hetzelfde als bij Beheer).
2. Klik op **Partners** en dan op **Nieuwe partner**.
3. Vul de naam, het e-mailadres, het percentage en de terminal(s) in. De terminals haalt het portaal zelf uit Stripe, je kiest ze uit een lijst. Een terminal kan maar aan één partner gekoppeld zijn.
4. Maak in Supabase een inlog aan met **hetzelfde e-mailadres**: **Authentication**, **Users**, **Add user**, **Create new user** (laat "Auto Confirm User" aan).
5. Stuur de partner de link naar `/portaal`. Via "Wachtwoord vergeten?" kiest de partner zelf een wachtwoord.
   Voor de herstellink moet in Supabase onder **Authentication**, **URL Configuration**, bij **Redirect URLs** het adres van het portaal staan, bijvoorbeeld `https://chargeloop.nl/portaal`.

## Hoe de cijfers worden berekend
- Per betaling kijkt het portaal naar de terminal waarop is betaald. Alleen betalingen op de terminals van die partner tellen.
- **Verhuren** is het aantal betaalde betalingen. **Omzet** is wat is betaald, minus terugbetalingen.
- Niet meegeteld: mislukte betalingen, alleen gereserveerde bedragen die niet zijn afgeschreven, en betalingen van precies de borg (`DEPOSIT_CENTS`).
- **Netto opbrengst** is de omzet min de transactiekosten van Stripe.
- **Jouw deel** is het ingestelde percentage van de netto opbrengst van die terminals.
- Het scherm ververst zichzelf elke 30 seconden.

## Als er cijfers ontbreken
Log in als beheerder en ga naar Partners. Zie je daar geen terminals in de lijst, dan is de Stripe-koppeling niet goed. Cijfers kloppen niet? Vergelijk een paar betalingen met het Stripe-dashboard. Bedragen zijn de bedragen zoals betaald via de terminal.

## Stap 4: wachtwoorden instellen (beheerder)
1. Supabase: Project Settings, API Keys, kopieer de **Secret key**.
2. Vercel: Settings, Environment Variables, voeg `SUPABASE_SERVICE_ROLE_KEY` toe met die waarde. Daarna **Redeploy**.
3. Portaal: Partners, kies de partner, onder "Inloggen" vul je een wachtwoord in (of "Genereer") en klik "Wachtwoord instellen".
4. Geef het wachtwoord door aan de partner. De partner kan het zelf wijzigen via "Wachtwoord wijzigen" in het portaal. Wachtwoorden worden nergens opgeslagen.

## Stap 5: uitbetalingen aanzetten
1. Supabase: **SQL Editor**, **New query**, plak alles uit `supabase-uitbetalingen.sql` en klik **Run**.
2. Stripe: geef de bestaande beperkte sleutel ook **Lezen** op **Balance** (Saldo). Zonder dat recht zet het portaal geen bedragen vast en zie je daar een melding van.

### Hoe het werkt
- Bij de eerste keer inloggen vult de partner verplicht het rekeningnummer en de rekeninghouder in en kiest hoe vaak er wordt uitbetaald (maand, kwartaal, halfjaar of jaar). Wijzigen kan later onder **Uitbetalingen**. Dit geldt ook voor bestaande partners die dit nog niet hebben ingevuld.
- Vijf dagen na het einde van een periode staat het bedrag vast, omdat borg en huur soms pas later worden afgeschreven of terugbetaald. Het vastzetten gebeurt zodra jij inlogt in het portaal, of vanzelf bij de maandmail.
- Stripe betaalt alles uit aan ChargeLoop. Jij ziet bij **Nu betalen** wat elke partner krijgt, met het bedrag per station, en maakt dat zelf in een keer over. Klik daarna op **Zet op overgemaakt**. Datum en tijd worden bewaard en staan bij **Overgemaakt**. Vergissing? Klik op **Zet op niet overgemaakt**.
- **Drempel van 10 euro:** open periodes van een partner tellen op. Pas bij 10 euro of meer (inclusief btw) staat het bij **Nu betalen**, als een overboeking. Tot die tijd staat het bij **Nog niet betalen**. De drempel staat bovenin `portal.js` als `MIN_CENTS`.
- **Btw:** alle bedragen zijn inclusief 21% btw. Het bedrag exclusief btw staat erbij. Het partnerdeel wordt dus als bedrag inclusief btw behandeld. Laat je boekhouder dit bevestigen, ook voor partners die onder de kleineondernemersregeling vallen.
- **Alleen voor ChargeLoop:** omzet, transactiekosten van Stripe en netto opbrengst. Een partner ziet alleen het eigen deel en het aantal verhuren. Je ziet ook de kosten op andere betalingen, zoals borg.
- Wisselt een partner van ritme, dan sluit de nieuwe periode aan op de laatste afgesloten periode.
- Een nieuw percentage geldt voor de hele lopende periode. Een terugbetaling na het vastzetten verandert het bedrag niet meer.
- Koppel een terminal pas los als de lopende periode is afgesloten.

## Stap 6: maandmail met de uitbetalingen
Op de 6e van elke maand krijg je een mail met het bedrag per partner en per station. Hij gaat naar hetzelfde adres als de aanvragen van de website (`MAIL_TO`, standaard info@chargeloop.nl).

1. Vercel, **Settings**, **Environment Variables**: voeg `CRON_SECRET` toe. Verzin zelf een lange, willekeurige waarde van minstens 32 letters en cijfers. Je hoeft hem nergens anders in te vullen.
2. Staat `SUPABASE_SERVICE_ROLE_KEY` er nog niet? Voeg die dan ook toe, zie stap 4.
3. Doe een **Redeploy**.
4. Portaal, **Uitbetalingen**, onderaan bij **Maandmail**: klik op **Stuur hem nu**. Komt de mail binnen zonder melding over `CRON_SECRET`, dan is alles goed ingesteld.
