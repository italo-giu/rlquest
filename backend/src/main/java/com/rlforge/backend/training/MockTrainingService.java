package com.rlforge.backend.training;

import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class MockTrainingService {

    private final TrainingWebSocketHandler webSocketHandler;

    public MockTrainingService(TrainingWebSocketHandler webSocketHandler) {
        this.webSocketHandler = webSocketHandler;
    }

    public void startTraining(long runId, int episodes) {

        Thread.ofVirtual().start(() -> {

            Instant startedAt = Instant.now();

            int cumulativeSuccesses = 0;

            ArrayDeque<Boolean> recentResults = new ArrayDeque<>();

            for (int episode = 1; episode <= episodes; episode++) {
                try {
                    Thread.sleep(500);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    return;
                }

                double learningProgress = Math.min(1.0, episode / (double) episodes);

                double successProbability = 0.15 + 0.75 * learningProgress;

                boolean success = ThreadLocalRandom
                                .current()
                                .nextDouble()
                                < successProbability;


                if (success) {
                    cumulativeSuccesses++;
                }


                recentResults.addLast(success);

                if (recentResults.size() > 100) {
                    recentResults.removeFirst();
                }


                long successesInWindow =
                        recentResults
                                .stream()
                                .filter(value -> value)
                                .count();


                double rollingSuccessRate =
                        successesInWindow /
                                (double) recentResults.size();


                double maxProgress =
                        success
                                ? 1.0
                                : Math.min(
                                0.99,
                                0.25 +
                                        0.7 * learningProgress +
                                        ThreadLocalRandom
                                                .current()
                                                .nextDouble(-0.1, 0.1)
                        );


                double minGoalDistance =
                        success
                                ? 0.0
                                : (1.0 - maxProgress) * 10.0;


                double reward =
                        maxProgress * 100
                                +
                                ThreadLocalRandom
                                        .current()
                                        .nextDouble(-10, 10);


                double staminaUsed =
                        ThreadLocalRandom
                                .current()
                                .nextDouble(10, 30);


                double episodeDuration =
                        ThreadLocalRandom
                                .current()
                                .nextDouble(5, 12);


                EpisodeMetrics metrics =
                        new EpisodeMetrics(
                                reward,
                                success,
                                cumulativeSuccesses,
                                rollingSuccessRate,
                                staminaUsed,
                                maxProgress,
                                minGoalDistance,
                                episodeDuration
                        );


                long elapsedSeconds =
                        Duration.between(
                                startedAt,
                                Instant.now()
                        ).toSeconds();


                String message =
                        success
                                ? "Episode " + episode +
                                " completed successfully"
                                : "Episode " + episode +
                                " failed";


                TrainingEvent event =
                        new TrainingEvent(
                                "EPISODE_COMPLETED",
                                runId,
                                episode,

                                3,
                                5,
                                "Double Gap",

                                elapsedSeconds,

                                metrics,

                                message,

                                Instant.now()
                        );


                webSocketHandler.broadcast(event);
            }

        });
    }
}