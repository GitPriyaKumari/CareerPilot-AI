
package com.priya.careerpilotbackend.repository;

import com.priya.careerpilotbackend.entity.InterviewSession;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InterviewSessionRepository
        extends JpaRepository<InterviewSession, Long> {

    List<InterviewSession> findByUserEmailOrderByCreatedAtDesc(
            String userEmail
    );

    List<InterviewSession> findByResumeIdAndUserEmail(
            Long resumeId,
            String userEmail
    );

    Optional<InterviewSession> findByIdAndUserEmail(
            Long id,
            String userEmail
    );
}
