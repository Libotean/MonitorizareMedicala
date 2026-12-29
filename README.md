# MedMonitor - monitorizare medicala

Proiect pentru disciplina Proiectarea aplicatiilor web (PAW).

Aplicatie web prin care pacientii isi trimit masuratorile (puls, tensiune, temperatura, glicemie), iar medicii ii urmaresc de la distanta. Cand o valoare iese din limite, medicul primeste **o alerta live**, fara sa reincarce pagina.

**Pacientul** isi face cont, adauga masuratori si isi vede graficele si istoricul.
**Medicul** isi adauga pacientii dupa email, le vede masuratorile, primeste alertele si le marcheaza ca citite.

| Masuratoare | Se genereaza alerta cand |
|---|---|
| Puls | sub 60 sau peste 100 bpm |
| Tensiune | sistolica sub 90 sau de la 140 in sus; diastolica de la 90 in sus (mmHg) |
| Temperatura | sub 35.0 sau de la 38.0 in sus (grade C) |
| Glicemie | sub 70 sau peste 180 mg/dL |

## Tehnologii

- **Backend:** Java 21, Spring Boot 4 (Web MVC, Data JPA, Security, Validation, WebSocket), Flyway
- **Frontend:** React 19, Vite, React Router, STOMP.js
- **Baza de date:** PostgreSQL 18
- **Rulare si CI:** Docker Compose, nginx, GitHub Actions

## Rulare cu Docker

Este nevoie doar de Docker Desktop, pornit. Din radacina proiectului:

```
cp .env.example .env
docker compose up --build
```

Aplicatia: **http://localhost:3000**. Tabelele si conturile de test se creeaza automat la prima pornire.

```
docker compose down       # opreste, datele raman
docker compose down -v    # opreste si sterge datele din Docker
```

`.env.example` contine valori demo, doar pentru rulare locala. Parola bazei (`DB_PASSWORD`) se schimba inainte de prima pornire; dupa aceea baza o pastreaza pe cea veche.

## Rulare locala (dezvoltare)

Este nevoie de Java 21, Node 22 si PostgreSQL, cu o baza goala numita `medmonitor` (utilizator `postgres`).

Variabile de mediu pentru backend:

| Variabila | Rol |
|---|---|
| `DB_PASSWORD` | parola utilizatorului `postgres` |
| `JWT_SECRET` | cheia de semnare a tokenurilor, base64, minim 32 de octeti (exemplu in `.env.example`) |

Backend, din `backend/` (http://localhost:8080), in PowerShell:

```
$env:DB_PASSWORD = "parola ta"
$env:JWT_SECRET = "cheia ta"
.\mvnw.cmd spring-boot:run
```

Pe Linux sau macOS: `export` pentru variabile, apoi `sh mvnw spring-boot:run`.

Frontend, din `frontend/` (http://localhost:5173):

```
npm ci
npm run dev
```

## Conturi de test

Parola pentru toate: `parola123`

| Email | Rol | Nume | Detalii |
|---|---|---|---|
| medic@test.ro | MEDIC | Popescu Ana | urmareste ambii pacienti |
| medic2@test.ro | MEDIC | Dumitrescu Radu | urmareste doar pe pacient2 |
| pacient1@test.ro | PACIENT | Ionescu Mihai | |
| pacient2@test.ro | PACIENT | Georgescu Elena | |

**Alerta live, de incercat:** intra ca `medic@test.ro`, iar intr-o fereastra incognito ca `pacient1@test.ro`. Adauga ca pacient un puls de 130: alerta apare imediat la medic.

## Documentatia API (Swagger)

- cu Docker: http://localhost:3000/swagger-ui.html
- local: http://localhost:8080/swagger-ui.html

Pentru rutele protejate: apeleaza `POST /api/auth/login`, copiaza `token` din raspuns, apasa **Authorize** si lipeste-l (fara `Bearer`).

## Teste

10 teste, rulate automat in GitHub Actions la fiecare push si pull request:

- **unitare:** generarea si verificarea tokenului JWT; autentificarea si abonarea la WebSocket;
- **de integrare:** 401 fara token, 403 pentru rolul gresit, 400 la date invalide, erori in format ProblemDetail, pornirea aplicatiei cu baza de date.

Local, din `backend/`, cu PostgreSQL pornit si variabilele de mai sus setate: `.\mvnw.cmd test`

## Cerinte si unde sunt rezolvate

Caile Java sunt relative la `backend/src/main/java/ro/ubm/paw/medmonitor/`.

| Cerinta | Unde |
|---|---|
| Spring Boot | `backend/` |
| Frontend | React, in `frontend/` |
| Baza de date relationala | PostgreSQL; schema in [docs/model-date.drawio.png](docs/model-date.drawio.png) |
| JPA | `model/`, `repository/` |
| Dependency Injection | prin constructor, in `controller/` si `service/` |
| WebSockets | `realtime/`; in frontend `src/realtime/useAbonare.js` |
| Securitate JWT | `config/SecurityConfig`, `config/JwtFilter`, `service/JwtService` |
| Migrari Flyway, fara `ddl-auto=update` | `backend/src/main/resources/db/migration/` |
| API REST cu DTO-uri | `controller/`, `dto/` |
| Validare si ProblemDetail | adnotarile din `dto/`; `spring.mvc.problemdetails.enabled` in `application.properties` |
| OpenAPI / Swagger UI | `config/OpenApiConfig` |
| Doua roluri verificate pe server | `config/SecurityConfig` (rol), `service/AccesService` (date proprii); detalii in [docs/securitate.md](docs/securitate.md) |
| Parole BCrypt, secrete in variabile de mediu | `service/AuthService`, `application.properties`, `.env` (ignorat de Git) |
| Minim 5 teste in GitHub Actions | `backend/src/test/`, `.github/workflows/ci.yml` |
| Pornire cu `docker compose up` | `compose.yaml`, `backend/Dockerfile`, `frontend/Dockerfile`, `frontend/nginx.conf` |
