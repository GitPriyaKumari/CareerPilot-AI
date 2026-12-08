
package com.priya.careerpilotbackend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "interview_sessions")
@Getter
@Setter
public class InterviewSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long resumeId;

    private String userEmail;

    private String targetRole;

    private String interviewType;

    private Integer totalQuestions;

    private Integer score;

    @Column(columnDefinition = "LONGTEXT")
    private String questions;

    @Column(columnDefinition = "LONGTEXT")
    private String answers;

    @Column(columnDefinition = "LONGTEXT")
    private String evaluation;

    private String status;

    private LocalDateTime createdAt;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
