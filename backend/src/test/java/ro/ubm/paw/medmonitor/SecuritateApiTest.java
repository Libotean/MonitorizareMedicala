package ro.ubm.paw.medmonitor;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import ro.ubm.paw.medmonitor.model.Rol;
import ro.ubm.paw.medmonitor.model.Utilizator;
import ro.ubm.paw.medmonitor.service.JwtService;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest        // porneste toata aplicatia (ca MedmonitorApplicationTests)
@AutoConfigureMockMvc  // ne da MockMvc: trimitem cereri HTTP fara server pornit
class SecuritateApiTest {

    @Autowired MockMvc mvc;
    @Autowired JwtService jwt;  // tokenuri reale, semnate cu JWT_SECRET, pentru conturile din V2

    // Utilizatorul nu se salveaza: genereaza() foloseste doar emailul si rolul
    private String token(String email, Rol rol) {
        return "Bearer " + jwt.genereaza(new Utilizator(email, "x", rol));
    }

    @Test  // securitate
    void faraTokenRutaDeMedicDa401() throws Exception {
        mvc.perform(get("/api/medici/1/alerte"))
                .andExpect(status().isUnauthorized());
    }

    @Test  // securitate: rolul e verificat pe server
    void pacientulPeRutaDeMedicPrimeste403() throws Exception {
        mvc.perform(get("/api/medici/1/alerte")
                        .header("Authorization", token("pacient1@test.ro", Rol.PACIENT)))
                .andExpect(status().isForbidden());
    }

    @Test
    void loginCuParolaGresitaDa401InFormatProblemDetail() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "medic@test.ro", "parola": "gresita"}"""))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value("Email sau parola gresita"));
    }

    @Test  // Bean Validation: puls 999 depaseste @Max(250); se respinge inainte sa ajunga in baza de date
    void masuratoareInvalidaDa400() throws Exception {
        mvc.perform(post("/api/pacienti/1/masuratori").contentType(MediaType.APPLICATION_JSON)
                        .header("Authorization", token("pacient1@test.ro", Rol.PACIENT))
                        .content("""
                                {"puls": 999}"""))
                .andExpect(status().isBadRequest());
    }
}
