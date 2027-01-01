package com.college.placement.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "student_connections",
    uniqueConstraints = @UniqueConstraint(
        name = "uk_student_connection",
        columnNames = {"student_a_id", "student_b_id"}
    ),
    indexes = {
        @Index(name = "idx_student_connection_a", columnList = "student_a_id"),
        @Index(name = "idx_student_connection_b", columnList = "student_b_id")
    })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(of = "id")
public class StudentConnection {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_a_id", nullable = false)
    private StudentProfile studentA;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_b_id", nullable = false)
    private StudentProfile studentB;

    @Builder.Default
    @Column(name = "connected_at", nullable = false, updatable = false)
    private LocalDateTime connectedAt = LocalDateTime.now();
}
