-- al doilea medic de test (parola: parola123), urmareste doar pacientul 2
INSERT INTO utilizator (email, parola, rol) VALUES
    ('medic2@test.ro', '$2b$10$IjknqLpwvhRH/zW.VDN9zuCbfUgyK0m8Fc8HM5aEYvw/mS6h8s0U6', 'MEDIC');

INSERT INTO medic (utilizator_id, nume, prenume, specializare)
SELECT id, 'Dumitrescu', 'Radu', 'Endocrinologie' FROM utilizator WHERE email = 'medic2@test.ro';

INSERT INTO medic_pacient (medic_id, pacient_id)
SELECT m.id, p.id FROM medic m, pacient p, utilizator um, utilizator up
WHERE m.utilizator_id = um.id AND um.email = 'medic2@test.ro'
  AND p.utilizator_id = up.id AND up.email = 'pacient2@test.ro';
