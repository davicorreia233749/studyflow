package com.studyflow.service;

import com.studyflow.dto.MateriaDtos.*;
import com.studyflow.exception.ApiException;
import com.studyflow.model.Materia;
import com.studyflow.repository.MateriaRepository;
import com.studyflow.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class MateriaService {
    private final MateriaRepository materias;
    private final UsuarioRepository usuarios;

    @Transactional(readOnly = true)
    public List<MateriaResponse> listar(Long uid) {
        return materias.findByUsuarioIdOrderByNome(uid).stream().map(MateriaResponse::de).toList();
    }

    public MateriaResponse criar(Long uid, MateriaRequest r) {
        Materia m = new Materia();
        m.setUsuario(usuarios.getReferenceById(uid));
        preencher(m, r);
        return MateriaResponse.de(materias.save(m));
    }

    public MateriaResponse atualizar(Long uid, Long id, MateriaRequest r) {
        Materia m = buscar(uid, id);
        preencher(m, r);
        return MateriaResponse.de(m);
    }

    public void excluir(Long uid, Long id) {
        materias.delete(buscar(uid, id));
    }

    private Materia buscar(Long uid, Long id) {
        return materias.findByIdAndUsuarioId(id, uid)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Matéria não encontrada"));
    }

    private void preencher(Materia m, MateriaRequest r) {
        m.setNome(r.nome().trim());
        m.setDescricao(r.descricao());
    }
}
