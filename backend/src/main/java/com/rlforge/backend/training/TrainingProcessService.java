package com.rlforge.backend.training;

import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.io.*;
import java.nio.charset.StandardCharsets;

@Service
public class TrainingProcessService {

    private final ObjectMapper objectMapper;
    private final TrainingWebSocketHandler webSocketHandler;
    private final TrainingLiveStateService trainingLiveStateService;

    public TrainingProcessService(ObjectMapper objectMapper, TrainingWebSocketHandler webSocketHandler, TrainingLiveStateService liveStateService) {
        this.objectMapper = objectMapper;
        this.webSocketHandler = webSocketHandler;
        this.trainingLiveStateService = liveStateService;
    }

    /**
     * Starts the external Python training process.
     *
     * <p>The trainer runs independently of the HTTP request thread. Its
     * standard output is read on a background virtual thread so that training
     * metrics can be processed while the application remains responsive.</p>
     */
    public void startTrainer(TrainerStartCommand command) {
        try {
            ProcessBuilder processBuilder = new ProcessBuilder("python", "../trainer/main.py");

            Process process = processBuilder.start();

            sendStartCommand(process, command);

            //The training happens in a separate process on a separate thread.
            Thread.startVirtualThread(() -> readTrainerOutput(process, command));
            Thread.startVirtualThread(() -> readTrainerErrors(process));
        } catch (IOException e) {
            throw new RuntimeException("Could not start the python trainer", e);
        }
    }

    /**
     * Serializes the training configuration as JSON and writes it to
     * the trainer's standard input.
     *
     * @param process the running Python trainer process
     * @param command the start command with training setup info
     */
    private void sendStartCommand(Process process, TrainerStartCommand command) throws IOException {
        String json = objectMapper.writeValueAsString(command);

        BufferedWriter writer = new BufferedWriter(
                new OutputStreamWriter(
                        process.getOutputStream(),
                        StandardCharsets.UTF_8
                )
        );

        writer.write(json);
        writer.newLine();
        writer.flush();
    }

    /**
     * Continuously reads JSON training events emitted by the Python process
     * and converts each line into a {@link TrainingEvent}.
     *
     * <p>The trainer writes one JSON object per line to standard output.
     * Jackson is used to deserialize those messages into Java objects.</p>
     *
     * @param process the running Python trainer process
     */
    private void readTrainerOutput(Process process, TrainerStartCommand command) {
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(process.getInputStream()))
        ) {
            String line;

            while ((line = reader.readLine()) != null) {
                JsonNode message = objectMapper.readTree(line);
                validateRunId(message, command);
                String type = message.path("type").asText();

                if (!"SIMULATION_FRAME".equals(type)) {
                    System.out.println("Received trainer message: " + type);
                }

                trainingLiveStateService.accept(message);
                webSocketHandler.broadcastJson(line);
            }
        } catch (IOException e) {
            throw new RuntimeException("Could not read trainer output", e);
        }
    }

    /**
     * Makes sure that a trainer process cannot accidentally emit messages for
     * another training run.
     */
    private void validateRunId(JsonNode message, TrainerStartCommand command) {
        JsonNode runIdNode = message.get("runId");

        if (runIdNode == null) {
            throw new IllegalStateException("Trainer message does not contain runId");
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

    /**
     * Python stdout is reserved for machine-readable JSON.
     *
     * Human-readable Python logs should go to stderr so that they cannot break
     * the JSON protocol.
     */
    private void readTrainerErrors(Process process) {
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(process.getErrorStream(), StandardCharsets.UTF_8)
        )) {
            String line;

            while ((line = reader.readLine()) != null) {
                System.err.println("[Python trainer] " + line);
            }

        } catch (IOException e) {
            throw new RuntimeException(
                    "Could not read trainer error output",
                    e
            );
        }
    }
}
