package ro.ubm.paw.medmonitor.dto;

// id = id-ul de medic sau de pacient, dupa rol (null pentru ADMIN)
public record TokenResponse(String token, String rol, Long id) { }
