package com.studyflow.controller;

import com.studyflow.dto.TarefaDtos.*;
import com.studyflow.service.TarefaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/tarefas")
@RequiredArgsConstructor
public class TarefaController {
    private final TarefaService service;

    @GetMapping
    public List<TarefaResponse> listar(@AuthenticationPrincipal Long uid) { return service.listar(uid); }

    @GetMapping("/progresso")
    public ProgressoResponse progresso(@AuthenticationPrincipal Long uid) { return service.progresso(uid); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TarefaResponse criar(@AuthenticationPrincipal Long uid, @Valid @RequestBody TarefaRequest r) {
        return service.criar(uid, r);
    }

    @PutMapping("/{id}")
    public TarefaResponse atualizar(@AuthenticationPrincipal Long uid, @PathVariable Long id,
                                    @Valid @RequestBody TarefaRequest r) {
        return service.atualizar(uid, id, r);
    }

    @PatchMapping("/{id}/concluir")
    public TarefaResponse concluir(@AuthenticationPrincipal Long uid, @PathVariable Long id,
                                   @RequestParam(defaultValue = "true") boolean concluida) {
        return service.marcarConcluida(uid, id, concluida);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@AuthenticationPrincipal Long uid, @PathVariable Long id) { service.excluir(uid, id); }
}
