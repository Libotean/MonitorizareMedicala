package ro.ubm.paw.medmonitor.dto;

import ro.ubm.paw.medmonitor.model.Alerta;
import ro.ubm.paw.medmonitor.model.Masuratoare;
import ro.ubm.paw.medmonitor.model.Pacient;
import ro.ubm.paw.medmonitor.model.TipAlerta;

import java.time.LocalDateTime;

public record AlertaResponse(
        Long id, TipAlerta tip, String mesaj, String valoare, boolean citita, LocalDateTime creatLa,
        Long masuratoareId, Long pacientId, String pacientNume
) {
    public static AlertaResponse din(Alerta a) {
        Masuratoare m = a.getMasuratoare();
        Pacient p = m.getPacient();
        return new AlertaResponse(a.getId(), a.getTip(), a.getMesaj(), valoare(a.getTip(), m), a.isCitita(),
                a.getCreatLa(), m.getId(), p.getId(), p.getPrenume() + " " + p.getNume());
    }

    // doar valoarea care a declansat alerta, cu unitatea ei (coloana "Valoare" din panoul medicului)
    private static String valoare(TipAlerta tip, Masuratoare m) {
        return switch (tip) {
            case PULS -> m.getPuls() + " bpm";
            case TENSIUNE -> m.getTensiuneSistolica() + "/" + m.getTensiuneDiastolica() + " mmHg";
            case TEMPERATURA -> m.getTemperatura() + " °C";
            case GLICEMIE -> m.getGlicemie() + " mg/dL";
        };
    }
}
