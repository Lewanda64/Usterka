# Cloud HelpDesk Frontend

Frontend aplikacji Cloud HelpDesk zbudowany w React + Vite + TypeScript.
Projekt komunikuje sie z backendem mikroserwisowym przez REST API:

- AuthService
- TicketService

## Funkcje aplikacji

Uzytkownik:

- rejestracja,
- logowanie i wylogowanie,
- tworzenie zgloszenia,
- lista i filtrowanie zgloszen,
- podglad szczegolow zgloszenia,
- dodawanie komentarzy do wlasnych zgloszen.

Administrator:

- podglad zgloszen,
- filtrowanie zgloszen,
- zmiana statusu zgloszenia,
- dodawanie komentarzy do dowolnego zgloszenia.

## Technologie

- React
- Vite
- TypeScript
- React Router
- Axios
- CSS

## Wymagania lokalne

- Node.js 20+
- npm 10+

## Instalacja i uruchomienie

1. Przejdz do katalogu frontend:

   npm install

2. Przygotuj plik srodowiskowy:

   - skopiuj .env.example do .env,
   - uzupelnij adresy API.

3. Uruchom aplikacje developerska:

   npm run dev

Domyslnie aplikacja startuje pod adresem http://localhost:5173.

## Plik .env

Wymagane zmienne srodowiskowe:

- VITE_AUTH_API_URL
- VITE_TICKET_API_URL

Przyklad lokalny (plik .env.example):

VITE_AUTH_API_URL=http://localhost:5001
VITE_TICKET_API_URL=http://localhost:5002

Nie zapisuj w repozytorium sekretow ani produkcyjnych hasel/tokenow.

## Adresy API i kontrakt

Frontend oczekuje, ze backend udostepnia:

AuthService:

- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me

TicketService:

- POST /api/tickets
- GET /api/tickets
- GET /api/tickets/{id}
- PUT /api/tickets/{id}/status
- POST /api/tickets/{id}/comments
- GET /api/tickets/{id}/comments

Filtrowanie listy zgloszen korzysta z query params:

- status
- category
- priority

## Skrypty npm

- npm run dev - uruchamia serwer developerski
- npm run build - buduje wersje produkcyjna
- npm run preview - lokalny podglad builda
- npm run lint - uruchamia ESLint

## Build produkcyjny

Do zbudowania frontendu:

npm run build

Pliki produkcyjne trafiaja do katalogu dist.

## Przygotowanie pod Azure Static Web Apps

Aplikacja jest przygotowana do wdrozenia jako statyczny frontend.

W Azure Static Web Apps ustaw zmienne:

- VITE_AUTH_API_URL
- VITE_TICKET_API_URL

Rekomendowany sposob (GitHub Actions):

1. Dodaj sekrety repozytorium:
   - VITE_AUTH_API_URL
   - VITE_TICKET_API_URL
2. W workflow build/deploy przekaz je jako zmienne srodowiskowe dla kroku budowania frontendu.
3. Wykonaj ponowny deployment, aby Vite zbudowal frontend z nowymi wartosciami.

Nie uruchamiaj automatycznego provisioningu Azure CLI z poziomu tej aplikacji.
