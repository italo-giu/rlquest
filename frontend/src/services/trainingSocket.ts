import type { TrainingEvent } from "../types/Training";

export function connectTrainingSocket(
    onEvent: (event: TrainingEvent) => void
): WebSocket {

    const socket = new WebSocket(
        "ws://localhost:8080/ws/training"
    );

    socket.onmessage = (message) => {
        const event: TrainingEvent =
            JSON.parse(message.data);

        onEvent(event);
    };

    return socket;
}