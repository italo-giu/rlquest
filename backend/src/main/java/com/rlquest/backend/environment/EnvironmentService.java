package com.rlquest.backend.environment;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EnvironmentService {

    private final EnvironmentRepository environmentRepository;
    private final EnvironmentVersionRepository versionRepository;

    public EnvironmentService(
            EnvironmentRepository environmentRepository,
            EnvironmentVersionRepository versionRepository
    ) {
        this.environmentRepository = environmentRepository;
        this.versionRepository = versionRepository;
    }

    @Transactional(readOnly = true)
    public List<EnvironmentSummary> getAll() {
        return environmentRepository
                .findAllByOrderByUpdatedAtDesc()
                .stream()
                .map(this::toSummary)
                .toList();
    }

    @Transactional(readOnly = true)
    public EnvironmentVersionResponse getLatestVersion(
            long environmentId
    ) {
        EnvironmentEntity environment = getEnvironment(environmentId);

        EnvironmentVersionEntity version = versionRepository
                .findFirstByEnvironment_IdOrderByVersionDesc(environmentId)
                .orElseThrow(
                        () -> new EnvironmentVersionNotFoundException(
                                environmentId,
                                -1
                        )
                );

        return toResponse(environment, version);
    }

    @Transactional(readOnly = true)
    public EnvironmentVersionResponse getVersion(
            long environmentId,
            long versionId
    ) {
        EnvironmentEntity environment = getEnvironment(environmentId);

        EnvironmentVersionEntity version = versionRepository
                .findByIdAndEnvironment_Id(versionId, environmentId)
                .orElseThrow(
                        () -> new EnvironmentVersionNotFoundException(
                                environmentId,
                                versionId
                        )
                );

        return toResponse(environment, version);
    }

    @Transactional
    public EnvironmentVersionResponse create(
            CreateEnvironmentRequest request
    ) {
        EnvironmentEntity environment = new EnvironmentEntity(
                request.name().trim(),
                request.environmentType(),
                false
        );

        environment = environmentRepository.save(environment);

        EnvironmentVersionEntity version =
                new EnvironmentVersionEntity(
                        environment,
                        1,
                        request.config()
                );

        version = versionRepository.save(version);

        versionRepository.flush();

        return toResponse(environment, version);
    }

    @Transactional
    public EnvironmentVersionResponse createVersion(
            long environmentId,
            CreateEnvironmentVersionRequest request
    ) {
        EnvironmentEntity environment = getEnvironment(environmentId);

        int nextVersion = versionRepository
                .findFirstByEnvironment_IdOrderByVersionDesc(environmentId)
                .map(version -> version.getVersion() + 1)
                .orElse(1);

        EnvironmentVersionEntity version =
                new EnvironmentVersionEntity(
                        environment,
                        nextVersion,
                        request.config()
                );

        version = versionRepository.save(version);

        environment.markUpdated();

        versionRepository.flush();

        return toResponse(environment, version);
    }

    private EnvironmentEntity getEnvironment(long environmentId) {
        return environmentRepository
                .findById(environmentId)
                .orElseThrow(
                        () -> new EnvironmentNotFoundException(
                                environmentId
                        )
                );
    }

    private EnvironmentSummary toSummary(
            EnvironmentEntity environment
    ) {
        EnvironmentVersionEntity latestVersion = versionRepository
                .findFirstByEnvironment_IdOrderByVersionDesc(
                        environment.getId()
                )
                .orElseThrow(
                        () -> new IllegalStateException(
                                "Environment "
                                        + environment.getId()
                                        + " has no versions"
                        )
                );

        return new EnvironmentSummary(
                environment.getId(),
                environment.getName(),
                environment.getEnvironmentType(),
                environment.isBuiltIn(),
                latestVersion.getVersion(),
                latestVersion.getId(),
                environment.getCreatedAt(),
                environment.getUpdatedAt()
        );
    }

    private EnvironmentVersionResponse toResponse(
            EnvironmentEntity environment,
            EnvironmentVersionEntity version
    ) {
        return new EnvironmentVersionResponse(
                version.getId(),
                environment.getId(),
                environment.getName(),
                environment.getEnvironmentType(),
                version.getVersion(),
                version.getConfig(),
                version.getCreatedAt()
        );
    }
}