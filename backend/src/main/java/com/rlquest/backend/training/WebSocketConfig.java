package com.rlquest.backend.training;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {

    private final TrainingWebSocketHandler trainingWebSocketHandler;

    public WebSocketConfig(TrainingWebSocketHandler trainingWebSocketHandler) {
        this.trainingWebSocketHandler = trainingWebSocketHandler;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(trainingWebSocketHandler, "/ws/training")
                .setAllowedOrigins("http://localhost:5173"); //Allow the frontend to register a websocket connection
    }
}

