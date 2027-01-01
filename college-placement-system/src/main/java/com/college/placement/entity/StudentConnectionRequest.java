package com.college.placement.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "student_connection_requests",
    uniqueConstraints = @UniqueConstraint(
        name = "uk_connection_request_pair",
        columnNames = {"sender_student_id", "receiver_student_id"}
    ),
    indexes = {
        @Index(name = "idx_connection_receiver", columnList = "receiver_student_id,status"),
        @Index(name = "idx_connection_sender", columnList = "sender_student_id,status")
    })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(of = "id")
public class StudentConnectionRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sender_student_id", nullable = false)
    private StudentProfile sender;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "receiver_student_id", nullable = false)
    private StudentProfile receiver;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private ConnectionRequestStatus status = ConnectionRequestStatus.PENDING;

    @Builder.Default
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "responded_at")
    private LocalDateTime respondedAt;
}
