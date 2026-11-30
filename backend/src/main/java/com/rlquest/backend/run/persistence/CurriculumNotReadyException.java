package com.rlquest.backend.run.persistence;

public class CurriculumNotReadyException extends RuntimeException {

    public CurriculumNotReadyException(String message) {
        super(message);
    }
}