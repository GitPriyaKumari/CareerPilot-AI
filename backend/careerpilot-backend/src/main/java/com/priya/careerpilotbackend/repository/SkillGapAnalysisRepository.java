
package com.priya.careerpilotbackend.repository;

import com.priya.careerpilotbackend.entity.SkillGapAnalysis;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SkillGapAnalysisRepository
        extends JpaRepository<SkillGapAnalysis, Long> {

    List<SkillGapAnalysis> findByUserEmailOrderByCreatedAtDesc(
            String userEmail
    );
}
