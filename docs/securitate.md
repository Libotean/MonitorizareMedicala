# Securitate - MedMonitor

## Alegerea: JWT, nu sesiune

Frontend-ul este o aplicatie React care cere doar date de la API, deci folosim **JWT**, un token semnat de server:

- la `POST /api/auth/login` serverul verifica emailul si parola (salvata ca hash BCrypt) si intoarce tokenul;
- clientul trimite tokenul la fiecare cerere in header-ul `Authorization: Bearer <token>`;
- serverul nu tine minte cine e logat (`SessionCreationPolicy.STATELESS`): `JwtFilter` verifica la fiecare cerere semnatura tokenului si daca a expirat (dupa 60 de minute);
- in token se afla emailul, rolul, data crearii si data expirarii; oricine are tokenul le poate citi, deci nu punem date sensibile in el. Nu le poate modifica, pentru ca semnatura nu s-ar mai potrivi.

**Protectia CSRF este dezactivata.** CSRF inseamna ca un site strain trimite cereri in numele utilizatorului, folosind cookie-urile pe care browserul le ataseaza automat. Noi nu folosim cookie-uri, iar tokenul nu este atasat automat, deci atacul nu functioneaza.

## Unde tinem tokenul in browser

Tokenul sta in `localStorage`, ca utilizatorul sa ramana logat dupa refresh. Riscul este **XSS**: daca cineva reuseste sa ruleze JavaScript-ul lui in pagina noastra, poate citi tokenul. Ce reduce riscul:

- React afiseaza textul scris de utilizatori ca text simplu, nu il executa ca si cod;
- tokenul expira dupa 60 de minute.

Alternativa este un cookie pe care JavaScript nu il poate citi (`HttpOnly`). Browserul l-ar trimite insa automat, deci ar fi nevoie de protectie CSRF.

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
| `GET /api/pacienti/{id}` | 401 | permis doar pentru **propriul** id, altfel 403 | permis doar pentru pacientii pe care ii **urmareste**, altfel 403 |
| `GET /api/pacienti/{id}/masuratori` | 401 | permis doar pentru **propriul** id, altfel 403 | permis doar pentru pacientii pe care ii **urmareste**, altfel 403 |
| `POST /api/pacienti/{id}/masuratori` | 401 | permis doar pentru **propriul** id, altfel 403 | 403 |
| `GET /api/medici/{id}/pacienti` | 401 | 403 | permis doar pentru **propriul** id, altfel 403 |
| `POST /api/medici/{id}/pacienti` | 401 | 403 | permis doar pentru **propriul** id, altfel 403 |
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

## WebSocket (alerte live)

WebSocket este o conexiune care ramane deschisa, ca serverul sa poata trimite alerta imediat. Adresa `/ws` este publica in `SecurityConfig`, pentru ca browserul nu poate trimite tokenul la deschiderea conexiunii. Verificarile se fac asa:

- la deschidere se accepta doar site-ul nostru (adresele din `app.cors.origini`);
- imediat dupa, clientul trimite tokenul, iar `StompAuthInterceptor` il verifica;
- la alerte se poate abona doar un utilizator cu rolul `MEDIC`;
- clientul doar primeste mesaje, nu poate trimite.

Alerta se trimite doar medicilor care urmaresc pacientul respectiv.

## Coduri de raspuns

| Cod | Cand |
|---|---|
| 401 Unauthorized | lipseste tokenul, este invalid, modificat sau expirat; email sau parola gresita la login (acelasi mesaj pentru ambele) |
| 403 Forbidden | tokenul este valid, dar rolul nu ajunge sau resursa nu este a utilizatorului |
| 409 Conflict | inregistrare cu un email deja folosit; pacient aflat deja in lista medicului |

## Conturi de test (din `V2__date_initiale.sql` si `V3__al_doilea_medic.sql`)

| Email | Rol | Parola |
|---|---|---|
| medic@test.ro | MEDIC (id 1, urmareste pacientii 1 si 2) | parola123 |
| medic2@test.ro | MEDIC (id 2, urmareste doar pacientul 2) | parola123 |
| pacient1@test.ro | PACIENT (id 1) | parola123 |
| pacient2@test.ro | PACIENT (id 2) | parola123 |
