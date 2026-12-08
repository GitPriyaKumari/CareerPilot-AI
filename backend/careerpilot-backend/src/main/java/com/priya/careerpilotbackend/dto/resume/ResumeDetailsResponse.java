package com.priya.careerpilotbackend.dto.resume;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class ResumeDetailsResponse {

    private Long id;
    private String fileName;
    private String fileType;
    private Integer resumeScore;
    private String aiAnalysis;
    private LocalDateTime uploadedAt;
}