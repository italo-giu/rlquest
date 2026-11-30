package com.rlquest.backend.training;

import com.rlquest.backend.run.persistence.TrainingRunLifecycleService;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.OutputStreamWriter;
import java.nio.charset.StandardCharsets;

@Service
public class TrainingProcessService {

    private final ObjectMapper objectMapper;
    private final TrainingWebSocketHandler webSocketHandler;
    private final TrainingLiveStateService trainingLiveStateService;
    private final TrainingRunLifecycleService lifecycleService;

    public TrainingProcessService(
            ObjectMapper objectMapper,
            TrainingWebSocketHandler webSocketHandler,
            TrainingLiveStateService trainingLiveStateService,
            TrainingRunLifecycleService lifecycleService
    ) {
        this.objectMapper = objectMapper;
        this.webSocketHandler = webSocketHandler;
        this.trainingLiveStateService = trainingLiveStateService;
        this.lifecycleService = lifecycleService;
    }

    public Process startTrainer(TrainerStartCommand command) {
        try {
            Process process = new ProcessBuilder("python", "../trainer/main.py").start();

            try {
                sendStartCommand(process, command);
            } catch (IOException exception) {
                process.destroyForcibly();
                throw exception;
            }

            Thread.startVirtualThread(() -> readTrainerOutput(process, command));
            Thread.startVirtualThread(() -> readTrainerErrors(process));

            return process;
        } catch (IOException exception) {
            throw new RuntimeException("Could not start the Python trainer", exception);
        }
    }

    public void monitorTrainer(Process process, long runId) {
        Thread.startVirtualThread(() -> {
            try {
                int exitCode = process.waitFor();

                if (exitCode == 0) {
                    lifecycleService.markCompleted(runId);
                } else {
                    lifecycleService.markFailed(runId);
                }
            } catch (InterruptedException exception) {
                Thread.currentThread().interrupt();
                lifecycleService.markFailed(runId);
            }
        });
    }

    private void sendStartCommand(Process process, TrainerStartCommand command) throws IOException {
        String json = objectMapper.writeValueAsString(command);

        BufferedWriter writer = new BufferedWriter(
                new OutputStreamWriter(process.getOutputStream(), StandardCharsets.UTF_8)
        );

        writer.write(json);
        writer.newLine();
        writer.flush();
    }

    private void readTrainerOutput(Process process, TrainerStartCommand command) {
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(process.getInputStream(), StandardCharsets.UTF_8)
        )) {
            String line;

            while ((line = reader.readLine()) != null) {
                JsonNode message;

                try {
                    message = objectMapper.readTree(line);
                    validateRunId(message, command);
                } catch (RuntimeException exception) {
                    process.destroyForcibly();

                    throw new IllegalStateException(
                            "Trainer emitted invalid protocol output: " + line,
                            exception
                    );
                }

                String type = message.path("type").asText();

                if (!"SIMULATION_FRAME".equals(type)) {
                    System.out.println("Received trainer message: " + type);
                }

                trainingLiveStateService.accept(message);
                webSocketHandler.broadcastJson(line);
            }
        } catch (IOException exception) {
            if (process.isAlive()) {
                process.destroyForcibly();
            }

            System.err.println(
                    "Could not read trainer output: " + exception.getMessage()
            );
        }
    }

    private void validateRunId(JsonNode message, TrainerStartCommand command) {
        JsonNode runIdNode = message.get("runId");

        if (runIdNode == null) {
            throw new IllegalStateException(
                    "Trainer message does not contain runId"
            );
        }

        long messageRunId = runIdNode.asLong();

        if (messageRunId != command.runId()) {
            throw new IllegalStateException(
                    "Trainer emitted message for run "
                            + messageRunId
                            + " but process belongs to run "
                            + command.runId()
            );
        }
    }

    private void readTrainerErrors(Process process) {
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(process.getErrorStream(), StandardCharsets.UTF_8)
        )) {
            String line;

            while ((line = reader.readLine()) != null) {
                System.err.println("[Python trainer] " + line);
            }
        } catch (IOException exception) {
            System.err.println(
                    "Could not read trainer stderr: " + exception.getMessage()
            );
        }
    }
}