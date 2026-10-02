package com.rlquest.backend.curriculum;

public class CurriculumNotFoundException extends RuntimeException {

    public CurriculumNotFoundException(long id) {
        super("Curriculum not found: " + id);
    }
}