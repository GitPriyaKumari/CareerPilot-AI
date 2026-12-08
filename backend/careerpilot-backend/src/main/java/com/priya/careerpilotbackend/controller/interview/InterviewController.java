
package com.priya.careerpilotbackend.controller.interview;

import com.fasterxml.jackson.databind.JsonNode;
import com.priya.careerpilotbackend.dto.interview.InterviewAnswerRequest;
import com.priya.careerpilotbackend.entity.InterviewSession;
import com.priya.careerpilotbackend.service.interview.InterviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.priya.careerpilotbackend.dto.interview.InterviewResultResponse;

import java.util.List;

@RestController
@RequestMapping("/api/interview")
@RequiredArgsConstructor
public class InterviewController {

        private final InterviewService interviewService;

        // Generate a new mock interview

        @PostMapping("/generate/{resumeId}")
        public JsonNode generateInterview(
                        @PathVariable Long resumeId,
                        @RequestParam String targetRole,
                        @RequestParam String interviewType,
                        @RequestParam(defaultValue = "10") int totalQuestions,
                        Authentication authentication) {

                String email = authentication.getName();

                return interviewService.generateInterview(
                                resumeId,
                                email,
                                targetRole,
                                interviewType,
                                totalQuestions);
        }

        // Get all previous interviews
        @GetMapping("/result/{sessionId}")
        public InterviewResultResponse getInterviewResult(
                        @PathVariable Long sessionId,
                        Authentication authentication) {

                String email = authentication.getName();

                return interviewService.getInterviewResult(
                                sessionId,
                                email);
        }

        @GetMapping("/my-interviews")
        public List<InterviewSession> getMyInterviews(
                        Authentication authentication) {

                String email = authentication.getName();

                return interviewService.getMyInterviews(email);
        }

        // Submit answers and get AI evaluation

        @PostMapping("/submit/{sessionId}")
        public JsonNode submitAnswers(
                        @PathVariable Long sessionId,
                        @RequestBody InterviewAnswerRequest request,
                        Authentication authentication) {

                String email = authentication.getName();

                return interviewService.submitAnswers(
                                sessionId,
                                email,
                                request);
        }
}
