package com.rlquest.backend.curriculum;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestControllerAdvice
public class CurriculumExceptionHandler {

    @ExceptionHandler(CurriculumNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ApiError handleNotFound(CurriculumNotFoundException exception) {
        return new ApiError(exception.getMessage());
    }

    public record ApiError(String message) {
    }
}