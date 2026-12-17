package ro.ubm.paw.medmonitor.dto;

import ro.ubm.paw.medmonitor.model.Masuratoare;
import ro.ubm.paw.medmonitor.model.Pacient;

import java.time.LocalDate;

// ultimaMasuratoare e null daca pacientul nu are inca nicio masuratoare
public record PacientResponse(Long id, String nume, String prenume, LocalDate dataNasterii,
                              MasuratoareResponse ultimaMasuratoare) {
    public static PacientResponse din(Pacient p, Masuratoare ultima) {
        return new PacientResponse(p.getId(), p.getNume(), p.getPrenume(), p.getDataNasterii(),
                ultima == null ? null : MasuratoareResponse.din(ultima));
    }
}
