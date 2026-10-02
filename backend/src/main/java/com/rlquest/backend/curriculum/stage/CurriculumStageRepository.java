package com.rlquest.backend.curriculum.stage;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CurriculumStageRepository extends JpaRepository<CurriculumStageEntity, Long> {

    List<CurriculumStageEntity> findAllByCurriculum_IdOrderByPositionAsc(Long curriculumId);

    Optional<CurriculumStageEntity> findByIdAndCurriculum_Id(Long id, Long curriculumId);

    Optional<CurriculumStageEntity> findFirstByCurriculum_IdOrderByPositionDesc(Long curriculumId);

    long countByCurriculum_Id(Long curriculumId);

    @Modifying
    @Query("""
        UPDATE CurriculumStageEntity stage
        SET stage.position = stage.position - 1
        WHERE stage.curriculum.id = :curriculumId
          AND stage.position > :removedPosition
        """)
    void shiftPositionsAfterDeletion(
            @Param("curriculumId") Long curriculumId,
            @Param("removedPosition") int removedPosition
    );
}