package com.rlquest.backend.environment;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EnvironmentRepository extends JpaRepository<EnvironmentEntity, Long> {

    List<EnvironmentEntity> findAllByOrderByUpdatedAtDesc();
}