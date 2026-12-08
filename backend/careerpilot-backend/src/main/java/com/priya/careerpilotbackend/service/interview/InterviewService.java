
package com.priya.careerpilotbackend.service.interview;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.priya.careerpilotbackend.client.GeminiClient;
import com.priya.careerpilotbackend.dto.interview.InterviewAnswerRequest;
import com.priya.careerpilotbackend.dto.interview.InterviewResultResponse;
import com.priya.careerpilotbackend.entity.InterviewSession;
import com.priya.careerpilotbackend.entity.Resume;
import com.priya.careerpilotbackend.repository.InterviewSessionRepository;
import com.priya.careerpilotbackend.service.ResumeService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class InterviewService {

        private final GeminiClient geminiClient;
        private final ResumeService resumeService;
        private final InterviewSessionRepository interviewSessionRepository;
        private final ObjectMapper objectMapper;

        public JsonNode generateInterview(
                        Long resumeId,
                        String email,
                        String targetRole,
                        String interviewType,
                        int totalQuestions) {

                if (totalQuestions < 1 || totalQuestions > 20) {
                        throw new IllegalArgumentException(
                                        "Total questions must be between 1 and 20.");
                }

                Resume resume = resumeService.getResumeById(resumeId, email);

                if (resume.getAiAnalysis() == null ||
                                resume.getAiAnalysis().isBlank()) {
                        throw new IllegalStateException(
                                        "Please analyze your resume first.");
                }

                JsonNode questions = geminiClient.generateInterviewQuestions(
                                resume.getAiAnalysis(),
                                targetRole,
                                interviewType,
                                totalQuestions);

                if (questions == null ||
                                !questions.has("questions") ||
                                !questions.get("questions").isArray() ||
                                questions.get("questions").size() != totalQuestions) {
                        throw new IllegalStateException(
                                        "Unable to generate the requested number of questions.");
                }

                InterviewSession session = new InterviewSession();

                session.setResumeId(resumeId);
                session.setUserEmail(email);
                session.setTargetRole(targetRole);
                session.setInterviewType(interviewType);
                session.setTotalQuestions(totalQuestions);
                session.setQuestions(questions.toString());
                session.setAnswers("[]");
                session.setScore(0);
                session.setStatus("PENDING");

                session = interviewSessionRepository.save(session);

                // Return BOTH the saved session ID and generated questions.
                ObjectNode response = objectMapper.createObjectNode();
                response.put("sessionId", session.getId());
                response.set("questions", questions.get("questions"));

                return response;
        }

        public List<InterviewSession> getMyInterviews(String email) {

                return interviewSessionRepository
                                .findByUserEmailOrderByCreatedAtDesc(email);
        }

        public JsonNode submitAnswers(
                        Long sessionId,
                        String email,
                        InterviewAnswerRequest request) {

                Optional<InterviewSession> optionalSession = interviewSessionRepository.findByIdAndUserEmail(
                                sessionId,
                                email);

                if (optionalSession.isEmpty()) {
                        throw new RuntimeException("Interview session not found.");
                }

                InterviewSession session = optionalSession.get();

                if ("COMPLETED".equals(session.getStatus())) {
                        throw new IllegalStateException(
                                        "This interview has already been completed.");
                }

                if (request == null || request.getAnswers() == null) {
                        throw new IllegalArgumentException(
                                        "Please submit your interview answers.");
                }

                int totalQuestions = session.getTotalQuestions();

                if (totalQuestions == 0 ||
                                request.getAnswers().size() != totalQuestions) {
                        throw new IllegalArgumentException(
                                        "Please answer all " + totalQuestions + " questions.");
                }

                boolean[] answered = new boolean[totalQuestions + 1];

                for (InterviewAnswerRequest.Answer answer : request.getAnswers()) {

                        if (answer == null || answer.getQuestionNumber() == null) {
                                throw new IllegalArgumentException(
                                                "Question number cannot be empty.");
                        }

                        int questionNumber = answer.getQuestionNumber();

                        if (questionNumber < 1 || questionNumber > totalQuestions) {
                                throw new IllegalArgumentException(
                                                "Invalid question number: " + questionNumber);
                        }

                        if (answered[questionNumber]) {
                                throw new IllegalArgumentException(
                                                "Duplicate question number: " + questionNumber);
                        }

                        if (answer.getAnswer() == null ||
                                        answer.getAnswer().isBlank()) {
                                throw new IllegalArgumentException(
                                                "Answer cannot be empty for question " + questionNumber);
                        }

                        answered[questionNumber] = true;
                }

                for (int i = 1; i <= totalQuestions; i++) {
                        if (!answered[i]) {
                                throw new IllegalArgumentException(
                                                "Answer missing for question " + i);
                        }
                }

                try {

                        JsonNode questions = objectMapper.readTree(session.getQuestions());

                        if (questions == null ||
                                        !questions.has("questions") ||
                                        !questions.get("questions").isArray() ||
                                        questions.get("questions").size() != totalQuestions) {
                                throw new IllegalStateException(
                                                "Invalid interview questions.");
                        }

                        JsonNode answers = objectMapper.valueToTree(request.getAnswers());

                        JsonNode evaluation = geminiClient.evaluateInterviewAnswers(
                                        questions.get("questions"),
                                        answers);

                        if (evaluation == null ||
                                        !evaluation.has("overallScore") ||
                                        !evaluation.get("overallScore").canConvertToInt()) {
                                throw new IllegalStateException(
                                                "Gemini returned an invalid evaluation.");
                        }

                        int score = evaluation.get("overallScore").asInt();

                        if (score < 0 || score > 100) {
                                throw new IllegalStateException(
                                                "Gemini returned an invalid score.");
                        }

                        session.setAnswers(answers.toString());
                        session.setEvaluation(evaluation.toString());
                        session.setScore(score);
                        session.setStatus("COMPLETED");

                        interviewSessionRepository.save(session);

                        return evaluation;

                } catch (Exception e) {
                        throw new RuntimeException(
                                        "Unable to submit and evaluate interview answers.",
                                        e);
                }
        }

        public InterviewResultResponse getInterviewResult(
                        Long sessionId,
                        String email) {

                InterviewSession session = interviewSessionRepository.findByIdAndUserEmail(
                                sessionId,
                                email).orElseThrow(() -> new RuntimeException("Interview session not found."));

                if (!"COMPLETED".equals(session.getStatus())) {
                        throw new IllegalStateException(
                                        "Interview has not been completed yet.");
                }

                try {

                        InterviewResultResponse response = new InterviewResultResponse();

                        response.setSessionId(session.getId());
                        response.setTargetRole(session.getTargetRole());
                        response.setInterviewType(session.getInterviewType());
                        response.setTotalQuestions(session.getTotalQuestions());
                        response.setScore(session.getScore());
                        response.setStatus(session.getStatus());

                        JsonNode evaluation = objectMapper.readTree(session.getEvaluation());

                        response.setEvaluation(evaluation);

                        return response;

                } catch (Exception e) {
                        throw new RuntimeException(
                                        "Unable to retrieve interview result.",
                                        e);
                }
        }
}
