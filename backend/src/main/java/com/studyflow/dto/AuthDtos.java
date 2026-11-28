package com.studyflow.dto;

import jakarta.validation.constraints.*;

public final class AuthDtos {
    private AuthDtos() {}

    public record RegistroRequest(
            @NotBlank @Size(max = 100) String nome,
            @NotBlank @Email @Size(max = 150) String email,
            @NotBlank @Size(min = 6, max = 72) String senha) {}

    public record LoginRequest(@NotBlank String email, @NotBlank String senha) {}

    public record AuthResponse(String token, String nome) {}
}
