
package com.priya.careerpilotbackend.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.genai.Client;
import com.google.genai.types.GenerateContentResponse;
import com.google.genai.types.HttpOptions;
import com.priya.careerpilotbackend.dto.resume.ResumeAnalysisResponse;
import org.springframework.stereotype.Component;

@Component
public class GeminiClient {

        private static final String MODEL_NAME = "gemini-3.5-flash-lite";

        private final Client client;
        private final ObjectMapper objectMapper;

        public GeminiClient(ObjectMapper objectMapper) {

                this.objectMapper = objectMapper;

                String apiKey = System.getenv("GOOGLE_API_KEY");

                if (apiKey == null || apiKey.isBlank()) {
                        throw new IllegalStateException(
                                        "GOOGLE_API_KEY environment variable is missing.");
                }

                this.client = Client.builder()
                                .apiKey(apiKey)
                                .httpOptions(
                                                HttpOptions.builder()
                                                                .timeout(120000)
                                                                .build())
                                .build();
        }

        private String generateContent(String prompt) {

                GenerateContentResponse response = client.models.generateContent(
                                MODEL_NAME,
                                prompt,
                                null);

                String result = response.text();

                if (result == null || result.isBlank()) {
                        throw new RuntimeException("Gemini returned an empty response.");
                }

                return cleanJson(result);
        }

        private String cleanJson(String response) {

                String result = response.trim();

                if (result.startsWith("```")) {
                        result = result
                                        .replaceAll("^```(?:json)?\\s*", "")
                                        .replaceAll("\\s*```$", "");
                }

                return result.trim();
        }

        // RESUME ANALYSIS

        public ResumeAnalysisResponse analyzeResume(String resumeText) {

                if (resumeText == null || resumeText.isBlank()) {
                        throw new IllegalArgumentException(
                                        "Resume text cannot be empty.");
                }

                String prompt = """
                                Analyze the following resume and return ONLY valid JSON.

                                Return exactly these fields with these data types:

                                {
                                  "resumeScore": 0,
                                  "skills": ["skill name"],
                                  "education": ["education detail"],
                                  "experience": ["experience detail"],
                                  "projects": ["project detail"],
                                  "certifications": ["certification detail"],
                                  "strengths": ["strength detail"],
                                  "improvements": ["improvement suggestion"]
                                }

                                Rules:
                                - resumeScore must be an integer between 0 and 100.
                                - Every field except resumeScore must be an array of strings.
                                - NEVER return objects inside arrays.
                                - Do not use nested JSON objects.
                                - Include only information supported by the resume.
                                - Do not invent education, experience, projects or certifications.
                                - Provide specific and useful improvement suggestions.
                                - If information is unavailable, return an empty array.
                                - Return ONLY valid JSON.
                                - Do not use Markdown or code blocks.

                                Resume:
                                %s
                                """.formatted(resumeText);

                try {

                        System.out.println("Starting Gemini Resume Analysis...");
                        System.out.println("Using model: " + MODEL_NAME);

                        String jsonResponse = generateContent(prompt);

                        System.out.println("Gemini response received.");
                        System.out.println("Parsing resume analysis...");

                        ResumeAnalysisResponse analysis = objectMapper.readValue(
                                        jsonResponse,
                                        ResumeAnalysisResponse.class);

                        System.out.println("Resume analysis completed successfully.");

                        return analysis;

                } catch (Exception e) {

                        System.err.println(
                                        "Gemini resume analysis failed: " + e.getMessage());

                        throw new RuntimeException(
                                        "Gemini resume analysis failed: " + e.getMessage(),
                                        e);
                }
        }

        // SKILL GAP ANALYSIS

        public JsonNode analyzeSkillGap(
                        String resumeSkills,
                        String targetRole) {

                if (resumeSkills == null || resumeSkills.isBlank()) {
                        throw new IllegalArgumentException(
                                        "Resume skills cannot be empty.");
                }

                if (targetRole == null || targetRole.isBlank()) {
                        throw new IllegalArgumentException(
                                        "Target role cannot be empty.");
                }

                String prompt = """
                                You are an expert technical career advisor.

                                Analyze the candidate's existing skills and compare them
                                with the skills required for the target job role.

                                Target Role: %s

                                Candidate's Existing Skills:
                                %s

                                Return ONLY valid JSON with exactly these fields:

                                {
                                  "targetRole": "",
                                  "existingSkills": [],
                                  "missingSkills": [],
                                  "recommendedSkills": [],
                                  "strengths": [],
                                  "improvements": [],
                                  "learningRoadmap": []
                                }

                                Rules:
                                - Identify skills relevant to the target role.
                                - Do not mark an existing skill as missing.
                                - Recommend important skills the candidate should learn.
                                - Keep suggestions realistic for a student.
                                - Create a learning roadmap in a logical order.
                                - Do not invent skills the candidate already possesses.
                                - Return only valid JSON without Markdown or code blocks.
                                """.formatted(targetRole, resumeSkills);

                try {

                        System.out.println("Starting Gemini Skill Gap Analysis...");

                        String jsonResponse = generateContent(prompt);

                        JsonNode result = objectMapper.readTree(jsonResponse);

                        System.out.println("Skill Gap Analysis completed successfully.");

                        return result;

                } catch (Exception e) {

                        System.err.println(
                                        "Skill Gap Analysis failed: " + e.getMessage());

                        throw new RuntimeException(
                                        "Gemini Skill Gap Analysis failed: " + e.getMessage(),
                                        e);
                }
        }

        // MOCK INTERVIEW - GENERATE QUESTIONS

        public JsonNode generateInterviewQuestions(
                        String resumeAnalysis,
                        String targetRole,
                        String interviewType,
                        int totalQuestions) {

                if (resumeAnalysis == null || resumeAnalysis.isBlank()) {
                        throw new IllegalArgumentException(
                                        "Resume analysis cannot be empty.");
                }

                if (targetRole == null || targetRole.isBlank()) {
                        throw new IllegalArgumentException(
                                        "Target role cannot be empty.");
                }

                if (interviewType == null || interviewType.isBlank()) {
                        throw new IllegalArgumentException(
                                        "Interview type cannot be empty.");
                }

                if (totalQuestions < 1 || totalQuestions > 20) {
                        throw new IllegalArgumentException(
                                        "Question count must be between 1 and 20.");
                }

                String prompt = """
                                You are an experienced technical interviewer.

                                Generate interview questions based on the candidate's
                                resume and target job role.

                                Target Role: %s

                                Interview Type: %s

                                Candidate Resume Analysis:
                                %s

                                Generate exactly %d questions.

                                Return ONLY valid JSON in this format:

                                {
                                  "targetRole": "",
                                  "interviewType": "",
                                  "totalQuestions": 0,
                                  "questions": [
                                    {
                                      "questionNumber": 1,
                                      "question": "",
                                      "topic": "",
                                      "difficulty": ""
                                    }
                                  ]
                                }

                                Rules:
                                - Questions must be relevant to the target role.
                                - Consider the candidate's actual resume and projects.
                                - Include practical and conceptual questions.
                                - Difficulty must be Easy, Medium, or Hard.
                                - Avoid duplicate questions.
                                - Return exactly the requested number of questions.
                                - Return only valid JSON without Markdown or code blocks.
                                """.formatted(
                                targetRole,
                                interviewType,
                                resumeAnalysis,
                                totalQuestions);

                try {

                        System.out.println("Generating Mock Interview Questions...");

                        String jsonResponse = generateContent(prompt);

                        JsonNode result = objectMapper.readTree(jsonResponse);

                        if (!result.has("questions")
                                        || !result.get("questions").isArray()
                                        || result.get("questions").size() != totalQuestions) {

                                throw new RuntimeException(
                                                "Gemini returned an invalid number of questions.");
                        }

                        System.out.println(
                                        "Mock Interview Questions Generated Successfully.");

                        return result;

                } catch (Exception e) {

                        System.err.println(
                                        "Mock Interview Generation Failed: " + e.getMessage());

                        throw new RuntimeException(
                                        "Unable to generate interview questions: " + e.getMessage(),
                                        e);
                }
        }

        // MOCK INTERVIEW - EVALUATE ANSWERS

        public JsonNode evaluateInterviewAnswers(
                        JsonNode questions,
                        JsonNode answers) {

                if (questions == null || !questions.isArray()
                                || questions.isEmpty()) {

                        throw new IllegalArgumentException(
                                        "Interview questions cannot be empty.");
                }

                if (answers == null || !answers.isArray()
                                || answers.isEmpty()) {

                        throw new IllegalArgumentException(
                                        "Interview answers cannot be empty.");
                }

                String prompt = """
                                You are an experienced technical interviewer.

                                Evaluate the candidate's answers against the
                                corresponding interview questions.

                                Interview Questions:
                                %s

                                Candidate Answers:
                                %s

                                Return ONLY valid JSON in this format:

                                {
                                  "totalQuestions": 0,
                                  "answeredQuestions": 0,
                                  "overallScore": 0,
                                  "evaluations": [
                                    {
                                      "questionNumber": 1,
                                      "score": 0,
                                      "maxScore": 10,
                                      "correctness": "",
                                      "strengths": [],
                                      "improvements": [],
                                      "idealAnswer": "",
                                      "feedback": ""
                                    }
                                  ],
                                  "overallFeedback": "",
                                  "overallStrengths": [],
                                  "areasToImprove": []
                                }

                                Rules:
                                - Evaluate every submitted answer.
                                - Give each answer a score between 0 and 10.
                                - Consider technical accuracy and completeness.
                                - Accept alternative correct approaches.
                                - Do not reward incorrect technical information.
                                - If an answer is empty, give it zero.
                                - Provide constructive and specific feedback.
                                - Provide an ideal answer for every question.
                                - Calculate overallScore as a percentage
                                  based on the submitted answers.
                                - Do not invent candidate responses.
                                - Return only valid JSON without Markdown or code blocks.
                                """.formatted(
                                questions.toString(),
                                answers.toString());

                try {

                        System.out.println("Evaluating Mock Interview Answers...");

                        String jsonResponse = generateContent(prompt);

                        JsonNode result = objectMapper.readTree(jsonResponse);

                        if (!result.has("evaluations")
                                        || !result.get("evaluations").isArray()) {

                                throw new RuntimeException(
                                                "Gemini returned an invalid evaluation.");
                        }

                        System.out.println(
                                        "Mock Interview Evaluation Completed Successfully.");

                        return result;

                } catch (Exception e) {

                        System.err.println(
                                        "Mock Interview Evaluation Failed: " + e.getMessage());

                        throw new RuntimeException(
                                        "Unable to evaluate interview answers: " + e.getMessage(),
                                        e);
                }
        }
}
