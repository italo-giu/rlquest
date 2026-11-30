package com.rlquest.backend.run.persistence;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class TrainingRunExceptionHandler {

    @ExceptionHandler(TrainingRunNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ApiError handleNotFound(TrainingRunNotFoundException exception) {
        return new ApiError(exception.getMessage());
    }

    @ExceptionHandler(CurriculumNotReadyException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiError handleNotReady(CurriculumNotReadyException exception) {
        return new ApiError(exception.getMessage());
    }

    public record ApiError(String message) {
    }
}