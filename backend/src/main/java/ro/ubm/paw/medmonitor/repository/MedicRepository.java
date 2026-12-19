package ro.ubm.paw.medmonitor.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import ro.ubm.paw.medmonitor.model.Medic;

import java.util.List;
import java.util.Optional;

public interface MedicRepository extends JpaRepository<Medic, Long> {

    boolean existsByIdAndUtilizatorEmail(Long id, String email);

    Optional<Medic> findByUtilizatorEmail(String email);

    @Query("select count(p) > 0 from Medic m join m.pacienti p where m.utilizator.email = :email and p.id = :pacientId")
    boolean urmarestePacient(String email, Long pacientId);

    // medicii care urmaresc pacientul: lor le trimitem alertele live
    @Query("select m.utilizator.email from Medic m join m.pacienti p where p.id = :pacientId")
    List<String> emailuriMediciPentru(Long pacientId);
}
