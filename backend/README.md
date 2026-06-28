# Cloud HelpDesk – Backend

Cloud HelpDesk to prosty system zgłaszania usterek zbudowany w architekturze mikroserwisowej.
Projekt jest przygotowany do uruchamiania lokalnie (Docker Compose) oraz do późniejszego wdrożenia na Azure.

## Mikroserwisy

### 1) CloudHelpDesk.AuthService
Odpowiada za:
- rejestrację użytkowników,
- logowanie,
- generowanie tokenów JWT,
- role `User` i `Admin`,
- endpoint bieżącego użytkownika `/api/auth/me`.

Własna baza danych: `cloudhelpdesk_auth`.

### 2) CloudHelpDesk.TicketService
Odpowiada za:
- tworzenie zgłoszeń usterek,
- listowanie i filtrowanie zgłoszeń,
- podgląd szczegółów zgłoszenia,
- zmianę statusu (Admin),
- komentarze do zgłoszeń.

Własna baza danych: `cloudhelpdesk_tickets`.

### 3) CloudHelpDesk.Shared
Wspólne elementy dla serwisów:
- stałe ról,
- model błędu API,
- globalna obsługa wyjątków (middleware).

## Architektura (diagram tekstowy)

```text
[React + Vite Frontend]
		  |
		  | HTTP + JWT
		  v
+---------------------------+        +-----------------------------+
| CloudHelpDesk.AuthService |        | CloudHelpDesk.TicketService |
| - register/login/me       |        | - tickets/comments/status   |
+-------------+-------------+        +---------------+-------------+
			  |                                      |
			  v                                      v
	  PostgreSQL DB:                         PostgreSQL DB:
	  cloudhelpdesk_auth                     cloudhelpdesk_tickets

Wspólne: CloudHelpDesk.Shared (role, middleware błędów, modele błędów)
```

## Wymagania lokalne

- .NET SDK 10.x (aktualny stan workspace)
- Docker Desktop
- Docker Compose

## Uruchomienie lokalne (Docker Compose)

Z katalogu `backend/`:

1. Uruchom kontenery:
   - `docker compose up --build`
2. Zatrzymaj kontenery:
   - `docker compose down`
3. Usunięcie danych PostgreSQL (opcjonalnie):
   - `docker compose down -v`

Compose uruchamia:
- `postgres` na porcie `5432`,
- `auth-service` na porcie `5001`,
- `ticket-service` na porcie `5002`.

Skrypt `docker/postgres/init/01-create-databases.sql` tworzy bazy:
- `cloudhelpdesk_auth`,
- `cloudhelpdesk_tickets`.

## Lokalne adresy Swagger

- AuthService: `http://localhost:5001/swagger`
- TicketService: `http://localhost:5002/swagger`

## Endpointy API

### AuthService
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me` (JWT)

### TicketService
- `POST /api/tickets` (JWT)
- `GET /api/tickets` (JWT)
- `GET /api/tickets/{id}` (JWT)
- `PUT /api/tickets/{id}/status` (JWT, Admin)
- `POST /api/tickets/{id}/comments` (JWT)
- `GET /api/tickets/{id}/comments` (JWT)

Filtrowanie listy zgłoszeń (`GET /api/tickets`):
- `?status=New`
- `?category=Hardware`
- `?priority=High`
- filtry można łączyć.

## Przykładowe zmienne środowiskowe (bez sekretów)

```env
ASPNETCORE_ENVIRONMENT=Development
ASPNETCORE_URLS=http://0.0.0.0:5001
ConnectionStrings__DefaultConnection=Host=postgres;Port=5432;Database=cloudhelpdesk_auth;Username=cloudhelpdesk;Password=<DB_PASSWORD>
Jwt__Issuer=CloudHelpDesk.AuthService
Jwt__Audience=CloudHelpDesk.Client
Jwt__Secret=<JWT_SECRET>
Cors__AllowedOrigins__0=http://localhost:5173
```

Dla TicketService zmień:
- `ASPNETCORE_URLS` na `http://0.0.0.0:5002`,
- `ConnectionStrings__DefaultConnection` na bazę `cloudhelpdesk_tickets`.

## EF Core – migracje

### AuthService
Dodanie migracji:
- `dotnet ef migrations add <NazwaMigracji> --project src/CloudHelpDesk.AuthService/CloudHelpDesk.AuthService.csproj --startup-project src/CloudHelpDesk.AuthService/CloudHelpDesk.AuthService.csproj --output-dir Data/Migrations`

Aktualizacja bazy:
- `dotnet ef database update --project src/CloudHelpDesk.AuthService/CloudHelpDesk.AuthService.csproj --startup-project src/CloudHelpDesk.AuthService/CloudHelpDesk.AuthService.csproj`

### TicketService
Dodanie migracji:
- `dotnet ef migrations add <NazwaMigracji> --project src/CloudHelpDesk.TicketService/CloudHelpDesk.TicketService.csproj --startup-project src/CloudHelpDesk.TicketService/CloudHelpDesk.TicketService.csproj --output-dir Data/Migrations`

Aktualizacja bazy:
- `dotnet ef database update --project src/CloudHelpDesk.TicketService/CloudHelpDesk.TicketService.csproj --startup-project src/CloudHelpDesk.TicketService/CloudHelpDesk.TicketService.csproj`

Uwaga: nie uruchamiaj automatycznych migracji w produkcji.

## Docelowe wdrożenie na Azure (skrót)

1. Zbuduj obrazy Docker dla obu mikroserwisów.
2. Wypchnij obrazy do Azure Container Registry (ACR).
3. Utwórz osobne usługi w Azure Container Apps dla AuthService i TicketService.
4. Ustaw connection stringi do Azure Database for PostgreSQL Flexible Server jako zmienne środowiskowe.
5. Skonfiguruj CORS pod adres frontendu z Azure Static Web Apps.
