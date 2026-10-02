package com.rlquest.backend.training;

import org.springframework.stereotype.Component;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.util.Set;
import java.util.concurrent.CopyOnWriteArraySet;

@Component
public class TrainingWebSocketHandler extends TextWebSocketHandler {

    private final Set<WebSocketSession> sessions =
            new CopyOnWriteArraySet<>();

    @Override
    public void afterConnectionEstablished(
            WebSocketSession session
    ) {
        sessions.add(session);
    }

    @Override
    public void afterConnectionClosed(
            WebSocketSession session,
            org.springframework.web.socket.CloseStatus status
    ) {
        sessions.remove(session);
    }

    public void broadcastJson(String json) {

        TextMessage message =
                new TextMessage(json);

        for (WebSocketSession session : sessions) {

            if (!session.isOpen()) {
                continue;
            }

            try {
                session.sendMessage(message);

            } catch (IOException e) {
                throw new RuntimeException(
                        "Could not send WebSocket message",
                        e
                );
            }
        }
    }
}
