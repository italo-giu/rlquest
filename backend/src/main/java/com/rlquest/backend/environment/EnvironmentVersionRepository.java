package com.rlquest.backend.environment;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EnvironmentVersionRepository
        extends JpaRepository<EnvironmentVersionEntity, Long> {

    List<EnvironmentVersionEntity> findAllByEnvironment_IdOrderByVersionDesc(
            Long environmentId
    );

    Optional<EnvironmentVersionEntity> findFirstByEnvironment_IdOrderByVersionDesc(
            Long environmentId
    );

    Optional<EnvironmentVersionEntity> findByIdAndEnvironment_Id(
            Long versionId,
            Long environmentId
    );
}