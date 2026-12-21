# Drift – att göra

Driftsättning hos Broadview. Hela planen och frågorna till Broadview finns i [docs/driftsattning.md](../docs/driftsattning.md). Ägare bestäms per uppgift.

Statusarna är samma som i [README.md](README.md).

---

## D0. Stäm av med Broadview ⬜

Gå igenom frågorna under "Krav att stämma av med Broadview" i [docs/driftsattning.md](../docs/driftsattning.md): var servrar och backup ligger, personuppgiftsbiträdesavtal, databas, backup, fillagring, e-post, TLS, övervakning, tillgänglighet och hur driftsättning går till. Skriv in svaren i planen.

**Klart när:** alla frågor har svar och planen är uppdaterad.

---

## D1. Produktionskonfiguration ✅

Väntar på: D0.

- `backend/Dockerfile.prod`: utan `--reload`, utan utvecklingsberoenden, flera workers, kör som icke-root.
- `frontend/Dockerfile.prod`: `npm run build` och statiska filer.
- Proxy (Caddy eller nginx) med TLS, `/` till frontend och `/api` till backend på samma domän, och säkerhetsrubriker.
- **Realtid i Meddelanden (B11):** `/api/messages/events` är en ström (server-sent events) som får inte buffras. I nginx: `proxy_buffering off` och `proxy_read_timeout` på minst 11 minuter för den adressen. I Caddy: `flush_interval -1`. Varje inloggad med appen öppen har en anslutning öppen.
- `docker-compose.prod.yml` eller motsvarande hos Broadview.
- Migreringar som eget steg vid driftsättning.
- `.env.example` för produktion med alla variabler (utan värden).

**Klart när:** en produktionsbyggd version går att starta lokalt bakom proxyn med https.

Klart 2026-12-21: `docker-compose.prod.yml`, `backend/Dockerfile.prod` (2 workers, icke-root), `frontend/Dockerfile.prod` (bygger och serverar med Caddy), `deploy/Caddyfile` (https, säkerhetsrubriker, ingen buffring av Meddelanden-strömmen) och `deploy/env.example`. Lösenord för hela miljön läggs i `deploy/site/` på servern. Provat lokalt med https, migrering, demodata, lösenordet och demoraden. Så startar du: [docs/driftsattning.md](../docs/driftsattning.md).

---

## D2. Testmiljö ⬜

Väntar på: D1.

Testmiljö hos Broadview med egen databas och demodata från `seed_demo` (`ENVIRONMENT=test`). Används för demo och systemvisningen i Norrköping.

Demoraden (Texas plan för demot, 2026-12-18) är byggd: en rad längst ner där man byter mellan lärare, elev, handledare och skoladmin utan lösenord. Den syns bara med `DEMO_MODE=true`, och API:t vägrar starta med den påslagen i produktion. I testmiljön behövs också:
- `seed_demo` och `seed_showcase`, och en återställning av demoskolan varje natt så att demot börjar från samma läge: `scripts/reset_demo.py`, körs med cron på servern (se docs/driftsattning.md).
- Ett gemensamt lösenord för hela sidan i proxyn (basic auth), så att bara de vi ger det kan öppna demot.

**Klart när:** testmiljön nås på sin domän med https och demokontona fungerar.

---

## D3. Backup och återläsning ⬜

Väntar på: D0.

Daglig krypterad backup av PostgreSQL, sparad inom EU/EES. Dokumentera hur länge den sparas och hur återläsning går till.

**Klart när:** en återläsning till en tom databas har provats och dokumenterats.

---

## D4. E-post ⬜

Väntar på: D0. Behövs för B6.

Leverantör eller SMTP-relä, SPF och DKIM för domänen. Inga elevuppgifter i ämnesrader.

**Klart när:** ett testmejl från testmiljön kommer fram till Gmail och Outlook utan att hamna i skräpposten.

---

## D5. Fillagring ⬜

Väntar på: D0 och B5 (bilder i veckoredovisningar).

Lagring inom EU för uppladdade bilder, inte i containern. Bara inloggade med rätt behörighet ska kunna hämta en fil.

I dag sparas kontraktens PDF:er, företagens loggor och bilder och filer i Meddelanden (högst 10 MB) i databasen. Det räcker för en pilot. Räkna med det i backupen (D3).

---

## D6. Övervakning och loggar ⬜

Väntar på: D1.

Larm när tjänsten inte svarar (`/api/health`), loggar sparade en bestämd tid och utan personuppgifter.

**Klart när:** ett larm har testats genom att stänga av backend i testmiljön.

---

## D7. Automatisk driftsättning ⬜

Väntar på: D1 och D2.

Från `main` till testmiljön automatiskt när CI är grön. Till produktion efter manuellt godkännande.

---

## D8. Klart för första pilotskolan ⬜

Väntar på: B6, D1–D7.

- Begränsning av inloggningsförsök och loggning av ändringar (B6): byggt. Kör uvicorn med `--proxy-headers --forwarded-allow-ips=<proxyns IP>` så att försöken räknas per elevens IP och inte per proxy. Mejlen för Glömt lösenord kräver SMTP (D4).
- Konton utan skola flyttade eller borttagna, och `VALIDATE CONSTRAINT ck_users_school_matches_role` körd.
- `SESSION_COOKIE_SECURE=true` och säkerhetsrubriker kontrollerade.
- Personuppgiftsbiträdesavtal med skolan och med Broadview.
- Sårbarhetskontroll av beroenden.
- Skolans mål städade (Texas 2026-11-08): skolmål som har samma namn som klassens mål från läroplanen, till exempel Elsäkerhet och Ritningsläsning i demoskolan, tas bort eller byter namn. Annars syns samma namn två gånger när läraren väljer mål.
