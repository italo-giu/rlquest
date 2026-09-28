package com.rlforge.backend.training;

import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

@Service
public class TrainingProcessService {

    private final ObjectMapper objectMapper;

    public TrainingProcessService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    /**
     * Starts the external Python training process.
     *
     * <p>The trainer runs independently of the HTTP request thread. Its
     * standard output is read on a background virtual thread so that training
     * metrics can be processed while the application remains responsive.</p>
     */
    public void startTrainer(){
        try {
            ProcessBuilder processBuilder = new ProcessBuilder(
                    "python",
                    "../trainer/main.py"
            );

            Process process = processBuilder.start();
            Thread.startVirtualThread(() -> readTrainerOutput(process)); //The training happens in a separate process on a separate thread.
        } catch (IOException e) {
            throw new RuntimeException("Could not start the python trainer", e);
        }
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
    private void readTrainerOutput(Process process){
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()))){
            String line;
            while ((line = reader.readLine()) != null){
                TrainingEvent event = objectMapper.readValue(line, TrainingEvent.class); //Convert JSON to TrainingEvent
                System.out.println("Received training event: " + event);
            }
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
    }
}
