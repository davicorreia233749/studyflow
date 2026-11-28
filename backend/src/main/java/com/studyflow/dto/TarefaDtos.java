package com.studyflow.dto;

import com.studyflow.model.StatusTarefa;
import com.studyflow.model.Tarefa;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

public final class TarefaDtos {
    private TarefaDtos() {}

    public record TarefaRequest(
            @NotBlank @Size(max = 150) String titulo,
            String descricao,
            LocalDateTime prazo,
            Long idMateria) {}

    public record TarefaResponse(Long id, String titulo, String descricao, LocalDateTime prazo,
                                 StatusTarefa status, Long idMateria) {
        public static TarefaResponse de(Tarefa t) {
            return new TarefaResponse(t.getId(), t.getTitulo(), t.getDescricao(), t.getPrazo(),
                    t.getStatus(), t.getMateria() != null ? t.getMateria().getId() : null);
        }
    }

    public record ProgressoResponse(long total, long concluidas, long pendentes, int percentual) {}
}
