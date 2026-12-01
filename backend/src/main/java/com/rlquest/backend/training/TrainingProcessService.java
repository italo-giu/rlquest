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
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TrainingProcessService {

    private final ObjectMapper objectMapper;
    private final TrainingWebSocketHandler webSocketHandler;
    private final TrainingLiveStateService trainingLiveStateService;
    private final TrainingRunLifecycleService lifecycleService;
    private final ConcurrentHashMap<Long, TrainerSession> sessions = new ConcurrentHashMap<>();
    private static final Set<String> COMMANDS = Set.of("PAUSE", "RESUME", "SAVE_CHECKPOINT",
            "FINISH_STAGE", "NEXT_STAGE", "END_SAVE", "END_DISCARD");
    private record TrainerSession(Process process, BufferedWriter writer, Thread outputReader) { }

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
            BufferedWriter writer = new BufferedWriter(
                    new OutputStreamWriter(process.getOutputStream(), StandardCharsets.UTF_8));

            try {
                writer.write(objectMapper.writeValueAsString(command));
                writer.newLine();
                writer.flush();
            } catch (IOException exception) {
                process.destroyForcibly();
                throw exception;
            }

            Thread outputReader = Thread.startVirtualThread(() -> readTrainerOutput(process, command));
            sessions.put(command.runId(), new TrainerSession(process, writer, outputReader));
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
                TrainerSession session = sessions.get(runId);
                if (session != null) session.outputReader().join();

                if (exitCode == 0) {
                    lifecycleService.markCompleted(runId);
                } else {
                    lifecycleService.markFailed(runId);
                }
            } catch (InterruptedException exception) {
                Thread.currentThread().interrupt();
                lifecycleService.markFailed(runId);
            } finally {
                TrainerSession session = sessions.remove(runId);
                if (session != null) {
                    try { session.writer().close(); } catch (IOException ignored) { }
                }
            }
        });
    }

    public void sendControl(long runId, String command) {
        if (command == null || !COMMANDS.contains(command)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown training command");
        }
        TrainerSession session = sessions.get(runId);
        if (session == null || !session.process().isAlive()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Trainer is not running");
        }
        synchronized (session.writer()) {
            try {
                session.writer().write(objectMapper.writeValueAsString(Map.of("command", command)));
                session.writer().newLine();
                session.writer().flush();
            } catch (IOException exception) {
                throw new IllegalStateException("Could not send trainer command", exception);
            }
        }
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
                if ("RUN_CONTROL".equals(type) && "STOPPED".equals(message.path("state").asText())) {
                    lifecycleService.markStopped(command.runId());
                }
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
