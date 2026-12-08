
package com.priya.careerpilotbackend.service.skillgap;

import com.fasterxml.jackson.databind.JsonNode;
import com.priya.careerpilotbackend.entity.SkillGapAnalysis;
import com.priya.careerpilotbackend.service.skillgap.SkillGapService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/skill-gap")
@RequiredArgsConstructor
public class SkillGapController {

    private final SkillGapService skillGapService;

    // Generate skill gap analysis
    @PostMapping("/analyze/{resumeId}")
    public JsonNode analyzeSkillGap(
            @PathVariable Long resumeId,
            @RequestParam String targetRole,
            Authentication authentication) {

        String email = authentication.getName();

        return skillGapService.analyzeSkillGap(
                resumeId,
                email,
                targetRole);
    }

    // Get all previous skill gap analyses
    @GetMapping("/my-analyses")
    public List<SkillGapAnalysis> getMyAnalyses(
            Authentication authentication) {

        String email = authentication.getName();

        return skillGapService.getMyAnalyses(email);
    }
}
