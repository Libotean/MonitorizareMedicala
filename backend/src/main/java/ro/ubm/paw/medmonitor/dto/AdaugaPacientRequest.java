package ro.ubm.paw.medmonitor.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record AdaugaPacientRequest(@NotBlank @Email String email) { }
