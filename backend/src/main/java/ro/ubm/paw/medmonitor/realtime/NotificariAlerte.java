package ro.ubm.paw.medmonitor.realtime;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import ro.ubm.paw.medmonitor.dto.AlertaResponse;

@Component
public class NotificariAlerte {

    private final SimpMessagingTemplate mesagerie;

    public NotificariAlerte(SimpMessagingTemplate mesagerie) {
        this.mesagerie = mesagerie;
    }

    // AFTER_COMMIT: daca salvarea esueaza, medicul nu primeste o alerta care nu exista in baza de date
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void laAlerteNoi(AlerteNoi e) {
        for (String email : e.emailuriMedici()) {
            for (AlertaResponse alerta : e.alerte()) {
                // ajunge doar la conexiunile acestui medic, abonate la /user/queue/alerte
                mesagerie.convertAndSendToUser(email, "/queue/alerte", alerta);
            }
        }
    }
}
