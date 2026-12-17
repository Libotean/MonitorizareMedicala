package ro.ubm.paw.medmonitor.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ro.ubm.paw.medmonitor.model.Masuratoare;

import java.util.List;
import java.util.Optional;

public interface MasuratoareRepository extends JpaRepository<Masuratoare, Long> {

    List<Masuratoare> findByPacientIdOrderByMasuratLaDesc(Long pacientId);

    // cea mai recenta masuratoare a pacientului (ca ->latest()->first() in Laravel)
    Optional<Masuratoare> findFirstByPacientIdOrderByMasuratLaDesc(Long pacientId);
}
