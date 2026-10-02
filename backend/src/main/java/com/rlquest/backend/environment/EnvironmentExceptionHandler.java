package com.rlquest.backend.environment;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class EnvironmentExceptionHandler {

    @ExceptionHandler(EnvironmentNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ApiError handleEnvironmentNotFound(
            EnvironmentNotFoundException exception
    ) {
        return new ApiError(exception.getMessage());
    }

    @ExceptionHandler(EnvironmentVersionNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ApiError handleEnvironmentVersionNotFound(
            EnvironmentVersionNotFoundException exception
    ) {
        return new ApiError(exception.getMessage());
    }

    public record ApiError(String message) {
    }
}