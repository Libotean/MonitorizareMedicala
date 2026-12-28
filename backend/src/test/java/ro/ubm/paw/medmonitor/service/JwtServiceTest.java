package ro.ubm.paw.medmonitor.service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Test;
import ro.ubm.paw.medmonitor.model.Rol;
import ro.ubm.paw.medmonitor.model.Utilizator;

import java.util.Base64;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    // chei de test de 32 octeti (256 biti, minimul pentru HS256), in Base64 ca JWT_SECRET
    static final String CHEIE = Base64.getEncoder().encodeToString("a".repeat(32).getBytes());
    static final String ALTA_CHEIE = Base64.getEncoder().encodeToString("b".repeat(32).getBytes());

    private final JwtService jwt = new JwtService(CHEIE, 60);

    @Test
    void tokenulValidContineEmailulSiRolul() {
        String token = jwt.genereaza(new Utilizator("medic@test.ro", "x", Rol.MEDIC));
        Claims date = jwt.valideaza(token);
        assertThat(date.getSubject()).isEqualTo("medic@test.ro");
        assertThat(date.get("rol", String.class)).isEqualTo("MEDIC");
    }

    @Test  // securitate: un atacator nu poate fabrica tokenuri fara cheia serverului
    void tokenulSemnatCuAltaCheieEsteRespins() {
        String fals = new JwtService(ALTA_CHEIE, 60).genereaza(new Utilizator("medic@test.ro", "x", Rol.MEDIC));
        assertThatThrownBy(() -> jwt.valideaza(fals)).isInstanceOf(JwtException.class);
    }
}
