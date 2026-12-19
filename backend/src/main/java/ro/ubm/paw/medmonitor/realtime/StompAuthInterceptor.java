package ro.ubm.paw.medmonitor.realtime;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;
import ro.ubm.paw.medmonitor.service.JwtService;

import java.security.Principal;
import java.util.List;

// Filtrele HTTP vad doar handshake-ul catre /ws; cadrele STOMP de dupa se verifica aici
@Component
public class StompAuthInterceptor implements ChannelInterceptor {

    static final String COADA_ALERTE = "/user/queue/alerte";

    private final JwtService jwtService;

    public StompAuthInterceptor(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor cadru = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (cadru == null || cadru.getCommand() == null) return message;
        switch (cadru.getCommand()) {
            case CONNECT -> autentifica(cadru);
            case SUBSCRIBE -> verificaAbonarea(cadru);
            // browserul doar primeste; nu avem @MessageMapping
            case SEND -> throw new AccessDeniedException("Trimiterea de mesaje nu este permisa");
            default -> { }
        }
        return message;
    }

    // browserul nu poate pune Authorization pe handshake-ul WebSocket, deci tokenul vine in cadrul CONNECT
    private void autentifica(StompHeaderAccessor cadru) {
        String header = cadru.getFirstNativeHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            throw new BadCredentialsException("Lipseste tokenul: Bearer <token>");
        }
        try {
            Claims claims = jwtService.valideaza(header.substring(7));
            // acelasi utilizator ca in JwtFilter; numele (emailul) decide coada /user/... in care ajung mesajele
            cadru.setUser(new UsernamePasswordAuthenticationToken(claims.getSubject(), null,
                    List.of(new SimpleGrantedAuthority("ROLE_" + claims.get("rol", String.class)))));
        } catch (JwtException | IllegalArgumentException e) {
            throw new BadCredentialsException("Token invalid sau expirat", e);
        }
    }

    private void verificaAbonarea(StompHeaderAccessor cadru) {
        if (!COADA_ALERTE.equals(cadru.getDestination())) {
            throw new AccessDeniedException("Destinatie necunoscuta: " + cadru.getDestination());
        }
        if (!areRol(cadru.getUser(), "ROLE_MEDIC")) {
            throw new AccessDeniedException("Doar medicii primesc alerte");
        }
    }

    private static boolean areRol(Principal utilizator, String rol) {
        return utilizator instanceof Authentication auth
                && auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals(rol));
    }
}
