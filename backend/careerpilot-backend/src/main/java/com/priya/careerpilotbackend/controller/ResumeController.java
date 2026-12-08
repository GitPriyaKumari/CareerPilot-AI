
package com.priya.careerpilotbackend.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.priya.careerpilotbackend.ai.ResumeAnalyzerService;
import com.priya.careerpilotbackend.dto.resume.ResumeAnalysisResponse;
import com.priya.careerpilotbackend.dto.resume.ResumeDetailsResponse;
import com.priya.careerpilotbackend.dto.resume.ResumeHistoryResponse;
import com.priya.careerpilotbackend.dto.resume.ResumeUploadResponse;
import com.priya.careerpilotbackend.entity.Resume;
import com.priya.careerpilotbackend.service.ResumeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/resume")
@RequiredArgsConstructor
public class ResumeController {

        private final ResumeService resumeService;
        private final ResumeAnalyzerService resumeAnalyzerService;
        private final ObjectMapper objectMapper;

        @PostMapping("/upload")
        public ResumeUploadResponse uploadResume(
                        @RequestParam MultipartFile file,
                        @AuthenticationPrincipal UserDetails userDetails) {

                System.out.println("UPLOAD ENDPOINT REACHED");

                return resumeService.uploadResume(
                                userDetails.getUsername(),
                                file);
        }

        @GetMapping("/my-resumes")
        public List<ResumeHistoryResponse> getMyResumes(
                        @AuthenticationPrincipal UserDetails userDetails) {

                String email = userDetails.getUsername();
                List<Resume> resumes = resumeService.getResumesByUser(email);

                List<ResumeHistoryResponse> responseList = new ArrayList<>();

                for (Resume resume : resumes) {
                        ResumeHistoryResponse response = ResumeHistoryResponse.builder()
                                        .id(resume.getId())
                                        .fileName(resume.getFileName())
                                        .fileType(resume.getFileType())
                                        .resumeScore(resume.getResumeScore())
                                        .uploadedAt(resume.getUploadedAt())
                                        .build();

                        responseList.add(response);
                }

                return responseList;
        }

        @GetMapping("/{resumeId}")
        public ResumeDetailsResponse getResumeDetails(
                        @PathVariable Long resumeId,
                        @AuthenticationPrincipal UserDetails userDetails) {

                Resume resume = resumeService.getResumeById(
                                resumeId,
                                userDetails.getUsername());

                return ResumeDetailsResponse.builder()
                                .id(resume.getId())
                                .fileName(resume.getFileName())
                                .fileType(resume.getFileType())
                                .resumeScore(resume.getResumeScore())
                                .aiAnalysis(resume.getAiAnalysis())
                                .uploadedAt(resume.getUploadedAt())
                                .build();
        }

        @GetMapping("/analyze/{resumeId}")
        public ResumeAnalysisResponse analyzeResume(
                        @PathVariable Long resumeId,
                        @AuthenticationPrincipal UserDetails userDetails) {

                System.out.println("ANALYZE ENDPOINT REACHED. Resume ID: " + resumeId);

                try {
                        String email = userDetails.getUsername();

                        System.out.println("Authenticated user: " + email);

                        Resume resume = resumeService.getResumeById(resumeId, email);

                        System.out.println("Resume found. Starting AI analysis.");

                        ResumeAnalysisResponse analysis = resumeAnalyzerService
                                        .analyzeResume(resume.getExtractedText());

                        System.out.println("AI analysis returned. Saving result.");

                        String analysisJson = objectMapper.writeValueAsString(analysis);

                        resumeService.saveAnalysis(
                                        resumeId,
                                        email,
                                        analysis.getResumeScore(),
                                        analysisJson);

                        System.out.println("ANALYSIS SAVED SUCCESSFULLY");

                        return analysis;

                } catch (Exception e) {

                        System.err.println("RESUME ANALYSIS ERROR: " + e.getClass().getName());
                        System.err.println("ERROR MESSAGE: " + e.getMessage());
                        e.printStackTrace();

                        throw new ResponseStatusException(
                                        HttpStatus.INTERNAL_SERVER_ERROR,
                                        "Resume analysis failed: " + e.getMessage());
                }
        }
}
