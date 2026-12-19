package ro.ubm.paw.medmonitor.realtime;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final StompAuthInterceptor autentificare;
    private final String[] origini;

    public WebSocketConfig(StompAuthInterceptor autentificare, @Value("${app.cors.origini}") String[] origini) {
        this.autentificare = autentificare;
        this.origini = origini;
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // ws://localhost:8080/ws ; originea se verifica la handshake, ca la CORS
        registry.addEndpoint("/ws").setAllowedOriginPatterns(origini);
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        // broker in memorie; /queue = cozi personale, ajunse la client prin prefixul /user
        registry.enableSimpleBroker("/queue");
        registry.setUserDestinationPrefix("/user");
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        // fiecare cadru STOMP venit din browser trece prin interceptor
        registration.interceptors(autentificare);
    }
}
