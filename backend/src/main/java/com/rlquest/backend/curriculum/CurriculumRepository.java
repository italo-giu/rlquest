package com.rlquest.backend.curriculum;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CurriculumRepository extends JpaRepository<CurriculumEntity, Long> {

    List<CurriculumEntity> findAllByOrderByUpdatedAtDesc();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT curriculum
        FROM CurriculumEntity curriculum
        WHERE curriculum.id = :id
        """)
    Optional<CurriculumEntity> findByIdForUpdate(@Param("id") Long id);
}