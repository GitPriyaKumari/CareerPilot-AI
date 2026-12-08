package com.priya.careerpilotbackend.dto.interview;

import com.fasterxml.jackson.databind.JsonNode;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class InterviewResultResponse {

    private Long sessionId;
    private String targetRole;
    private String interviewType;
    private Integer totalQuestions;
    private Integer score;
    private String status;
    private JsonNode evaluation;
}