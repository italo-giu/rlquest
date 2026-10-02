package com.rlquest.backend.checkpoint;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

@Service
public class CheckpointStorageService {

    private final Path checkpointRoot;

    public CheckpointStorageService(
            @Value("${rlquest.storage.checkpoints}")
            String checkpointRoot
    ) {
        this.checkpointRoot = Path
                .of(checkpointRoot)
                .toAbsolutePath()
                .normalize();
    }

    public Path getRunDirectory(long trainingRunId) {
        return checkpointRoot.resolve("run-" + trainingRunId);
    }

    public Path prepareRunDirectory(long trainingRunId) {
        Path directory = getRunDirectory(trainingRunId);

        try {
            Files.createDirectories(directory);
        } catch (IOException exception) {
            throw new IllegalStateException(
                    "Could not create checkpoint directory " + directory, exception
            );
        }

        return directory;
    }

    public Path resolveCheckpoint(long trainingRunId, String fileName) {
        if (fileName.contains("/") || fileName.contains("\\")) {
            throw new IllegalArgumentException("Checkpoint file name must not contain path separators");
        }

        return getRunDirectory(trainingRunId).resolve(fileName).normalize();
    }

    public String toStoredPath(Path path) {
        Path normalized = path.toAbsolutePath().normalize();

        if (!normalized.startsWith(checkpointRoot)) {
            throw new IllegalArgumentException("Checkpoint is outside the configured storage directory");
        }

        return checkpointRoot
                .relativize(normalized)
                .toString()
                .replace('\\', '/');
    }

    public Path fromStoredPath(String storagePath) {
        Path resolved = checkpointRoot.resolve(storagePath).normalize();

        if (!resolved.startsWith(checkpointRoot)) {
            throw new IllegalArgumentException("Invalid checkpoint storage path");
        }

        return resolved;
    }
}