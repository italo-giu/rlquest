package com.rlforge.backend.training;

import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

import java.io.*;
import java.nio.charset.StandardCharsets;

@Service
public class TrainingProcessService {

    private final ObjectMapper objectMapper;
    private final TrainingWebSocketHandler webSocketHandler;

    public TrainingProcessService(ObjectMapper objectMapper, TrainingWebSocketHandler webSocketHandler) {
        this.objectMapper = objectMapper;
        this.webSocketHandler = webSocketHandler;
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
            ProcessBuilder processBuilder = new ProcessBuilder(
                    "python",
                    "../trainer/main.py"
            );

            Process process = processBuilder.start();

            sendStartCommand(process, command);

            //The training happens in a separate process on a separate thread.
            Thread.startVirtualThread(() -> readTrainerOutput(process));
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
    private void readTrainerOutput(Process process) {
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(process.getInputStream()))
        ) {
            String line;

            while ((line = reader.readLine()) != null) {
                TrainingEvent event = objectMapper.readValue(line, TrainingEvent.class); //Convert JSON to TrainingEvent
                System.out.println("Received training event: " + event);
                webSocketHandler.broadcast(event);
            }
        } catch (IOException e) {
            throw new RuntimeException("Could not read trainer output", e);
        }
    }
}
