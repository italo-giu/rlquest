import type { TrainingSocketMessage } from "../types/Training";

export function connectTrainingSocket(
    onMessage: (message: TrainingSocketMessage) => void
) {
    const socket = new WebSocket("ws://localhost:8080/ws/training");

    socket.onmessage = (event) => {
        const message = JSON.parse(event.data) as TrainingSocketMessage;
        onMessage(message);
    };

    return socket;
}