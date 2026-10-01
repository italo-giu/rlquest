package com.rlforge.backend.training;

import org.springframework.stereotype.Component;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.util.Set;
import java.util.concurrent.CopyOnWriteArraySet;

@Component
public class TrainingWebSocketHandler extends TextWebSocketHandler {

    private final Set<WebSocketSession> sessions = new CopyOnWriteArraySet<>(); //Thread safe.
    private final ObjectMapper objectMapper;

    public TrainingWebSocketHandler(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    /**
     * Registers a browser session when it establishes a WebSocket connection.
     * @param session the session to register
     */
    @Override
    public void afterConnectionEstablished(WebSocketSession session){
        sessions.add(session);
    }

    /**
     * Removes a browser session when its WebSocket connection closes.
     * @param session the session that closed the connection
     */
    @Override
    public void afterConnectionClosed(WebSocketSession session, org.springframework.web.socket.CloseStatus status) {
        sessions.remove(session);
    }

    /**
     * Sends a training event to every currently connected client.
     *
     * @param event training event received from Python
     */
    public void broadcast(TrainingEvent event){
        String json = objectMapper.writeValueAsString(event);
        broadcastJson(json);
    }


    /**
     * Broadcasts JSON that has already been serialized.
     *
     * Python sends JSON strings
     */
    public void broadcastJson(String json) {
        TextMessage message = new TextMessage(json);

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
