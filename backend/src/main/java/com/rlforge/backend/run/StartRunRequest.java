package com.rlforge.backend.run;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Positive;

public record StartRunRequest(

        String environment,

        @Positive
        int episodes,

        @Positive
        double learningRate,

        @DecimalMin("0.0")
        @DecimalMax("1.0")
        double gamma

) {
}