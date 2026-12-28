package ro.ubm.paw.medmonitor.realtime;

import org.junit.jupiter.api.Test;
import org.springframework.messaging.Message;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import ro.ubm.paw.medmonitor.model.Rol;
import ro.ubm.paw.medmonitor.model.Utilizator;
import ro.ubm.paw.medmonitor.service.JwtService;

import java.util.Base64;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class StompAuthInterceptorTest {

    private static final String CHEIE = Base64.getEncoder().encodeToString("a".repeat(32).getBytes());

    private final JwtService jwt = new JwtService(CHEIE, 60);
    private final StompAuthInterceptor interceptor = new StompAuthInterceptor(jwt);

    // construieste un cadru STOMP, ca cel trimis de browser
    private static Message<byte[]> cadru(StompHeaderAccessor antet) {
        antet.setLeaveMutable(true); // interceptorul pune utilizatorul pe cadru, deci trebuie sa-l poata modifica
        return MessageBuilder.createMessage(new byte[0], antet.getMessageHeaders());
    }

    @Test  // securitate
    void connectFaraTokenEsteRespins() {
        StompHeaderAccessor antet = StompHeaderAccessor.create(StompCommand.CONNECT);
        assertThatThrownBy(() -> interceptor.preSend(cadru(antet), null))
                .isInstanceOf(BadCredentialsException.class);
    }

    @Test
    void connectCuTokenValidRetineUtilizatorul() {
        StompHeaderAccessor antet = StompHeaderAccessor.create(StompCommand.CONNECT);
        antet.addNativeHeader("Authorization",
                "Bearer " + jwt.genereaza(new Utilizator("medic@test.ro", "x", Rol.MEDIC)));
        interceptor.preSend(cadru(antet), null);
        assertThat(antet.getUser().getName()).isEqualTo("medic@test.ro");
    }

    @Test  // securitate: alertele sunt doar pentru medici
    void pacientulNuSePoateAbonaLaAlerte() {
        StompHeaderAccessor antet = StompHeaderAccessor.create(StompCommand.SUBSCRIBE);
        antet.setDestination("/user/queue/alerte");
        antet.setUser(new UsernamePasswordAuthenticationToken("pacient1@test.ro", null,
                List.of(new SimpleGrantedAuthority("ROLE_PACIENT"))));
        assertThatThrownBy(() -> interceptor.preSend(cadru(antet), null))
                .isInstanceOf(AccessDeniedException.class);
    }
}
