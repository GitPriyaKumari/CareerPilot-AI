
package com.priya.careerpilotbackend.service.skillgap;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.priya.careerpilotbackend.client.GeminiClient;
import com.priya.careerpilotbackend.entity.Resume;
import com.priya.careerpilotbackend.entity.SkillGapAnalysis;
import com.priya.careerpilotbackend.repository.SkillGapAnalysisRepository;
import com.priya.careerpilotbackend.service.ResumeService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SkillGapService {

    private final GeminiClient geminiClient;
    private final ResumeService resumeService;
    private final ObjectMapper objectMapper;
    private final SkillGapAnalysisRepository skillGapAnalysisRepository;

    // Generate and save skill gap analysis
    public JsonNode analyzeSkillGap(
            Long resumeId,
            String email,
            String targetRole
    ) {

        if (targetRole == null || targetRole.isBlank()) {
            throw new IllegalArgumentException(
                    "Target role cannot be empty."
            );
        }

        Resume resume = resumeService.getResumeById(
                resumeId,
                email
        );

        if (resume.getAiAnalysis() == null ||
                resume.getAiAnalysis().isBlank()) {

            throw new IllegalStateException(
                    "Please analyze your resume first."
            );
        }

        try {

            JsonNode resumeAnalysis =
                    objectMapper.readTree(resume.getAiAnalysis());

            JsonNode skillsNode = resumeAnalysis.get("skills");

            if (skillsNode == null ||
                    !skillsNode.isArray() ||
                    skillsNode.isEmpty()) {

                throw new IllegalStateException(
                        "No skills found in resume analysis."
                );
            }

            String resumeSkills = skillsNode.toString();

            JsonNode skillGapResult =
                    geminiClient.analyzeSkillGap(
                            resumeSkills,
                            targetRole
                    );

            SkillGapAnalysis analysis = new SkillGapAnalysis();

            analysis.setResumeId(resumeId);
            analysis.setUserEmail(email);
            analysis.setTargetRole(targetRole);
            analysis.setAnalysis(skillGapResult.toString());

            skillGapAnalysisRepository.save(analysis);

            return skillGapResult;

        } catch (Exception e) {

            throw new RuntimeException(
                    "Unable to perform skill gap analysis.",
                    e
            );
        }
    }

    // Retrieve all skill gap analyses of the logged-in user
    public List<SkillGapAnalysis> getMyAnalyses(String email) {

        return skillGapAnalysisRepository
                .findByUserEmailOrderByCreatedAtDesc(email);
    }
}
