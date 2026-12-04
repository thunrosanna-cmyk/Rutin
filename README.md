# RUTIN

Familjens vardag på ett ställe: rutiner, schema och växelvis boende, lov, läxor och prov, mat och Familjen AB.
Webbapp (PWA) som läggs på hemskärmen: **https://thunrosanna-cmyk.github.io/rutin/**

## Så fungerar det
- En förälder skapar konto och startar en familj.
- Vuxna bjuds in med en kod på sex tecken (gäller 7 dagar, en gång).
- Barnens telefoner kopplas med en egen kod, utan konto (Supabase anonym inloggning).
- Varje familj ser bara sin egen data (Row Level Security i `supabase/schema.sql`).

## Teknik
- `site/` är hela appen, utan byggsteg. Publiceras till GitHub Pages av `.github/workflows/deploy.yml` vid varje push till `main`.
- `site/index.html` är appen. `site/gate.js` sköter inloggning, familj, inbjudningar och kopplar appens lagring till Supabase.
- `site/config.js` har Supabase-adressen och publishable key (publika, säkra att ligga i koden). Tomt = appen körs bara lokalt på enheten.
- `site/supabase.js` är supabase-js 2.119.0 (UMD), sparad här så att appen inte beror på ett CDN.

## Sätta upp Supabase
1. Nytt projekt, region Stockholm (eu-north-1).
2. SQL Editor: klistra in `supabase/schema.sql` och kör.
3. Authentication → Sign In / Providers: slå på **Allow anonymous sign-ins** (för barnens telefoner).
4. Authentication → URL Configuration: Site URL `https://thunrosanna-cmyk.github.io/rutin/`.
5. Lägg in Project URL och publishable key i `site/config.js`.

## Testa lokalt
```
cd site && python3 -m http.server 8080
```
