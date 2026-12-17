package ro.ubm.paw.medmonitor.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import ro.ubm.paw.medmonitor.dto.AdaugaPacientRequest;
import ro.ubm.paw.medmonitor.dto.PacientResponse;
import ro.ubm.paw.medmonitor.service.AccesService;
import ro.ubm.paw.medmonitor.service.PacientService;

import java.util.List;

@RestController
@RequestMapping("/api")
public class PacientController {

    private final PacientService pacientService;
    private final AccesService accesService;

    public PacientController(PacientService pacientService, AccesService accesService) {
        this.pacientService = pacientService;
        this.accesService = accesService;
    }

    @GetMapping("/medici/{medicId}/pacienti")
    public List<PacientResponse> aiMedicului(@PathVariable Long medicId, @AuthenticationPrincipal String email) {
        accesService.verificaMedic(medicId, email);
        return pacientService.aiMedicului(medicId);
    }

    @PostMapping("/medici/{medicId}/pacienti")
    @ResponseStatus(HttpStatus.CREATED)
    public PacientResponse adauga(@PathVariable Long medicId, @Valid @RequestBody AdaugaPacientRequest req,
                                  @AuthenticationPrincipal String email) {
        accesService.verificaMedic(medicId, email);   // un medic isi modifica doar propria lista
        return pacientService.adaugaLaMedic(medicId, req.email());
    }

    // datele unui pacient (nume, ultima masuratoare): pentru pacientul insusi sau medicul lui
    @GetMapping("/pacienti/{pacientId}")
    public PacientResponse unul(@PathVariable Long pacientId, @AuthenticationPrincipal String email) {
        accesService.verificaPacient(pacientId, email);
        return pacientService.unul(pacientId);
    }
}
