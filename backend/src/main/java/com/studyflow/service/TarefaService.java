package com.studyflow.service;

import com.studyflow.dto.TarefaDtos.*;
import com.studyflow.exception.ApiException;
import com.studyflow.model.Materia;
import com.studyflow.model.StatusTarefa;
import com.studyflow.model.Tarefa;
import com.studyflow.repository.MateriaRepository;
import com.studyflow.repository.TarefaRepository;
import com.studyflow.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class TarefaService {
    private final TarefaRepository tarefas;
    private final MateriaRepository materias;
    private final UsuarioRepository usuarios;

    @Transactional(readOnly = true)
    public List<TarefaResponse> listar(Long uid) {
        return tarefas.findByUsuarioIdOrderByPrazoAsc(uid).stream().map(TarefaResponse::de).toList();
    }

    public TarefaResponse criar(Long uid, TarefaRequest r) {
        Tarefa t = new Tarefa();
        t.setUsuario(usuarios.getReferenceById(uid));
        t.setStatus(StatusTarefa.PENDENTE);
        preencher(uid, t, r);
        return TarefaResponse.de(tarefas.save(t));
    }

    public TarefaResponse atualizar(Long uid, Long id, TarefaRequest r) {
        Tarefa t = buscar(uid, id);
        preencher(uid, t, r);
        return TarefaResponse.de(t);
    }

    public TarefaResponse marcarConcluida(Long uid, Long id, boolean concluida) {
        Tarefa t = buscar(uid, id);
        t.setStatus(concluida ? StatusTarefa.CONCLUIDA : StatusTarefa.PENDENTE);
        return TarefaResponse.de(t);
    }

    public void excluir(Long uid, Long id) {
        tarefas.delete(buscar(uid, id));
    }

    @Transactional(readOnly = true)
    public ProgressoResponse progresso(Long uid) {
        long total = tarefas.countByUsuarioId(uid);
        long feitas = tarefas.countByUsuarioIdAndStatus(uid, StatusTarefa.CONCLUIDA);
        int pct = total == 0 ? 0 : (int) Math.round(feitas * 100.0 / total);
        return new ProgressoResponse(total, feitas, total - feitas, pct);
    }

    private Tarefa buscar(Long uid, Long id) {
        return tarefas.findByIdAndUsuarioId(id, uid)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Tarefa não encontrada"));
    }

    private void preencher(Long uid, Tarefa t, TarefaRequest r) {
        Materia m = null;
        if (r.idMateria() != null) {
            m = materias.findByIdAndUsuarioId(r.idMateria(), uid)
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Matéria não encontrada"));
        }
        t.setTitulo(r.titulo().trim());
        t.setDescricao(r.descricao());
        t.setPrazo(r.prazo());
        t.setMateria(m);
    }
}
