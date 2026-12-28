package ro.ubm.paw.medmonitor.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import org.springframework.context.annotation.Configuration;

// Swagger UI: http://localhost:8080/swagger-ui.html
@Configuration
@OpenAPIDefinition(
        info = @Info(title = "MedMonitor API", version = "1.0",
                description = "Monitorizare medicala: pacienti, masuratori, alerte"),
        security = @SecurityRequirement(name = "jwt"))
// butonul "Authorize": lipesti tokenul de la /api/auth/login, iar Swagger trimite "Authorization: Bearer ..."
@SecurityScheme(name = "jwt", type = SecuritySchemeType.HTTP, scheme = "bearer", bearerFormat = "JWT")
public class OpenApiConfig { }
