package com.studyflow.controller;

import com.studyflow.dto.MateriaDtos.*;
import com.studyflow.service.MateriaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/materias")
@RequiredArgsConstructor
public class MateriaController {
    private final MateriaService service;

    @GetMapping
    public List<MateriaResponse> listar(@AuthenticationPrincipal Long uid) { return service.listar(uid); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MateriaResponse criar(@AuthenticationPrincipal Long uid, @Valid @RequestBody MateriaRequest r) {
        return service.criar(uid, r);
    }

    @PutMapping("/{id}")
    public MateriaResponse atualizar(@AuthenticationPrincipal Long uid, @PathVariable Long id,
                                     @Valid @RequestBody MateriaRequest r) {
        return service.atualizar(uid, id, r);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@AuthenticationPrincipal Long uid, @PathVariable Long id) { service.excluir(uid, id); }
}
