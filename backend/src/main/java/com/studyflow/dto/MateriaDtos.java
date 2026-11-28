package com.studyflow.dto;

import com.studyflow.model.Materia;
import jakarta.validation.constraints.*;

public final class MateriaDtos {
    private MateriaDtos() {}

    public record MateriaRequest(@NotBlank @Size(max = 100) String nome, String descricao) {}

    public record MateriaResponse(Long id, String nome, String descricao) {
        public static MateriaResponse de(Materia m) {
            return new MateriaResponse(m.getId(), m.getNome(), m.getDescricao());
        }
    }
}
