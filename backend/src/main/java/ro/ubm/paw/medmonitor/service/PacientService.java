package ro.ubm.paw.medmonitor.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import ro.ubm.paw.medmonitor.dto.PacientResponse;
import ro.ubm.paw.medmonitor.model.Medic;
import ro.ubm.paw.medmonitor.model.Pacient;
import ro.ubm.paw.medmonitor.repository.MasuratoareRepository;
import ro.ubm.paw.medmonitor.repository.MedicRepository;
import ro.ubm.paw.medmonitor.repository.PacientRepository;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class PacientService {

    private final PacientRepository pacientRepository;
    private final MedicRepository medicRepository;
    private final MasuratoareRepository masuratoareRepository;

    public PacientService(PacientRepository pacientRepository, MedicRepository medicRepository,
                          MasuratoareRepository masuratoareRepository) {
        this.pacientRepository = pacientRepository;
        this.medicRepository = medicRepository;
        this.masuratoareRepository = masuratoareRepository;
    }

    public List<PacientResponse> aiMedicului(Long medicId) {
        if (!medicRepository.existsById(medicId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Medicul nu exista");
        }
        return pacientRepository.findByMedicId(medicId).stream()
                .map(this::cuUltimaMasuratoare)
                .toList();
    }

    public PacientResponse unul(Long pacientId) {
        Pacient pacient = pacientRepository.findById(pacientId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pacientul nu exista"));
        return cuUltimaMasuratoare(pacient);
    }

    @Transactional
    public PacientResponse adaugaLaMedic(Long medicId, String emailPacient) {
        Medic medic = medicRepository.findById(medicId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Medicul nu exista"));
        Pacient pacient = pacientRepository.findByUtilizatorEmail(emailPacient)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nu exista pacient cu acest email"));
        // add() intoarce false daca pacientul era deja in lista
        if (!medic.getPacienti().add(pacient)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Pacientul este deja in lista");
        }
        return cuUltimaMasuratoare(pacient);
    }

    // shortcut: o interogare in plus pentru fiecare pacient (N+1), ok la zeci de pacienti; la sute, o singura interogare cu toate ultimele masuratori
    private PacientResponse cuUltimaMasuratoare(Pacient p) {
        return PacientResponse.din(p, masuratoareRepository.findFirstByPacientIdOrderByMasuratLaDesc(p.getId()).orElse(null));
    }
}
