
package com.priya.careerpilotbackend.dto.interview;

import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class InterviewAnswerRequest {

    private List<Answer> answers;

    @Getter
    @Setter
    public static class Answer {

        private Integer questionNumber;

        private String answer;
    }
}
