package com.rlquest.backend.model;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ModelExceptionHandler {

    @ExceptionHandler(ModelNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ApiError handleModelNotFound(
            ModelNotFoundException exception
    ) {
        return new ApiError(
                exception.getMessage()
        );
    }

    public record ApiError(String message) {
    }
}