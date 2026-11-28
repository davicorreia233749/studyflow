package com.studyflow.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "materia")
@Getter @Setter @NoArgsConstructor
public class Materia {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_materia")
    private Long id;

    @Column(nullable = false, length = 100)
    private String nome;

    @Column(columnDefinition = "text")
    private String descricao;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_usuario")
    private Usuario usuario;
}
