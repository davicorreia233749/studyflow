package com.studyflow.repository;

import com.studyflow.model.StatusTarefa;
import com.studyflow.model.Tarefa;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TarefaRepository extends JpaRepository<Tarefa, Long> {
    List<Tarefa> findByUsuarioIdOrderByPrazoAsc(Long usuarioId);
    Optional<Tarefa> findByIdAndUsuarioId(Long id, Long usuarioId);
    long countByUsuarioId(Long usuarioId);
    long countByUsuarioIdAndStatus(Long usuarioId, StatusTarefa status);
}
