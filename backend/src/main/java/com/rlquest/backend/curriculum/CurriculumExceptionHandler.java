package com.rlquest.backend.curriculum;

import com.rlquest.backend.curriculum.stage.CurriculumStageNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class CurriculumExceptionHandler {

    @ExceptionHandler(CurriculumNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ApiError handleCurriculumNotFound(CurriculumNotFoundException exception) {
        return new ApiError(exception.getMessage());
    }

    @ExceptionHandler(CurriculumStageNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ApiError handleStageNotFound(CurriculumStageNotFoundException exception) {
        return new ApiError(exception.getMessage());
    }

    public record ApiError(String message) {
    }
}