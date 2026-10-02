package com.rlquest.backend.curriculum.stage;

public class CurriculumStageNotFoundException extends RuntimeException {

    public CurriculumStageNotFoundException(long curriculumId, long stageId) {
        super(
                "Stage " + stageId
                        + " was not found in curriculum "
                        + curriculumId
        );
    }
}