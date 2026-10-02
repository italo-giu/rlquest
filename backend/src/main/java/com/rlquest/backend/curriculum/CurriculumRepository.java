package com.rlquest.backend.curriculum;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CurriculumRepository extends JpaRepository<CurriculumEntity, Long> {

    List<CurriculumEntity>
    findAllByOrderByUpdatedAtDesc();
}