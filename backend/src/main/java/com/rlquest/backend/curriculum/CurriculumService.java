package com.rlquest.backend.curriculum;

import com.rlquest.backend.curriculum.stage.CurriculumStageRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CurriculumService {

    private final CurriculumRepository repository;
    private final CurriculumStageRepository stageRepository;

    public CurriculumService(
            CurriculumRepository repository,
            CurriculumStageRepository stageRepository
    ) {
        this.repository = repository;
        this.stageRepository = stageRepository;
    }

    @Transactional(readOnly = true)
    public List<CurriculumSummary> getAll() {
        return repository
                .findAllByOrderByUpdatedAtDesc()
                .stream()
                .map(this::toSummary)
                .toList();
    }

    @Transactional(readOnly = true)
    public CurriculumSummary get(long id) {
        CurriculumEntity curriculum = repository
                .findById(id)
                .orElseThrow(() -> new CurriculumNotFoundException(id));

        return toSummary(curriculum);
    }

    @Transactional
    public CurriculumSummary create(CreateCurriculumRequest request) {
        CurriculumEntity curriculum =
                new CurriculumEntity(request.name().trim());

        CurriculumEntity saved =
                repository.save(curriculum);

        return toSummary(saved);
    }

    private CurriculumSummary toSummary(CurriculumEntity curriculum) {
        int stageCount = Math.toIntExact(
                stageRepository.countByCurriculum_Id(
                        curriculum.getId()
                )
        );

        return new CurriculumSummary(
                curriculum.getId(),
                curriculum.getName(),
                curriculum.getModelId(),
                stageCount,
                curriculum.getCreatedAt(),
                curriculum.getUpdatedAt()
        );
    }
}