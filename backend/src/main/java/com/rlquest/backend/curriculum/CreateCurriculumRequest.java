package com.rlquest.backend.curriculum;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateCurriculumRequest(

        @NotBlank
        @Size(max = 120)
        String name

) {
}