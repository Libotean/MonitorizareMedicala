# Securitate - MedMonitor

## Alegerea: JWT (stateless), nu sesiune

Frontend-ul este o aplicatie React (SPA) care cere doar date de la API, deci folosim **JWT**:

- la `POST /api/auth/login` serverul verifica emailul si parola (hash BCrypt) si intoarce un token semnat HMAC-SHA256;
- clientul trimite tokenul la fiecare cerere in header-ul `Authorization: Bearer <token>`;
- serverul nu pastreaza nicio sesiune (`SessionCreationPolicy.STATELESS`): `JwtFilter` verifica semnatura si expirarea (60 de minute) la fiecare cerere;
- payload-ul contine `sub` (email), `rol`, `iat`, `exp`; este doar codat Base64URL, nu criptat, deci nu punem date sensibile in el.

**CSRF este dezactivat** pentru ca nu folosim cookie-uri: browserul nu ataseaza automat header-ul `Authorization`, deci un site strain nu poate trimite cereri in numele utilizatorului.

## Roluri

| Rol | Cine | Cum se creeaza |
|---|---|---|
| `PACIENT` | pacientul monitorizat | `POST /api/auth/register` (rolul este mereu PACIENT) |
| `MEDIC` | medicul care urmareste pacienti | doar din baza de date (migrare), nu prin inregistrare |
| anonim | fara token | - |

In Spring Security, rolul `MEDIC` devine autoritatea `ROLE_MEDIC`.

## Resursa x rol

| Resursa | Anonim | PACIENT | MEDIC |
|---|---|---|---|
| `POST /api/auth/login` | permis | permis | permis |
| `POST /api/auth/register` | permis | permis | permis |
| `GET /api/pacienti/{id}/masuratori` | 401 | permis doar pentru **propriul** id, altfel 403 | permis doar pentru pacientii pe care ii **urmareste**, altfel 403 |
| `POST /api/pacienti/{id}/masuratori` | 401 | permis doar pentru **propriul** id, altfel 403 | 403 |
| `GET /api/medici/{id}/pacienti` | 401 | 403 | permis doar pentru **propriul** id, altfel 403 |
| `GET /api/medici/{id}/alerte` | 401 | 403 | permis doar pentru **propriul** id, altfel 403 |
| `PATCH /api/alerte/{id}/citita` | 401 | 403 | permis doar pentru alertele pacientilor sai, altfel 403 |

## Doua niveluri de verificare

1. **Pe URL si rol**, in `SecurityConfig`, inainte de controller:
   - `/api/auth/**` si `/error`: `permitAll()`;
   - `/api/medici/**`, `/api/alerte/**`: `hasRole("MEDIC")`;
   - `POST /api/pacienti/*/masuratori`: `hasRole("PACIENT")`;
   - orice altceva: `authenticated()`.
2. **Pe date proprii**, in `AccesService`, apelat din controller cu emailul din token (`@AuthenticationPrincipal`):
   - `verificaMedic`: id-ul medicului apartine utilizatorului logat;
   - `verificaPacient`: utilizatorul este pacientul insusi **sau** un medic care il urmareste;
   - `verificaAlerta`: alerta apartine unui pacient al medicului logat.

Un id inexistent primeste tot 403, nu 404, ca sa nu aflam cine exista in baza de date.

## Coduri de raspuns

| Cod | Cand |
|---|---|
| 401 Unauthorized | lipseste tokenul, este invalid, modificat sau expirat; email sau parola gresita la login (acelasi mesaj pentru ambele) |
| 403 Forbidden | tokenul este valid, dar rolul nu ajunge sau resursa nu este a utilizatorului |
| 409 Conflict | inregistrare cu un email deja folosit |

## Conturi de test (din `V2__date_initiale.sql`)

| Email | Rol | Parola |
|---|---|---|
| medic@test.ro | MEDIC (id 1, urmareste pacientii 1 si 2) | parola123 |
| pacient1@test.ro | PACIENT (id 1) | parola123 |
| pacient2@test.ro | PACIENT (id 2) | parola123 |
