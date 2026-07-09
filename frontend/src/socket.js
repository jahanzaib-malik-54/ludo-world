import { io } from "socket.io-client";
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:4000";
let socket = null;
export function getSocket() {
    if (!socket) {
        socket = io(SOCKET_URL, {
            transports: ["websocket"],
        });
    }
    return socket;
}
export function connectToRoom(roomCode, userId, username) {
    const client = getSocket();
    client.emit("joinRoom", { roomCode, userId, username });
    return client;
}
export function leaveRoom(roomId, userId) {
    const client = getSocket();
    client.emit("leaveRoom", { roomId, userId });
}
export function startGame(roomId) {
    const client = getSocket();
    client.emit("startGame", { roomId });
}
export function rollDice(matchId, diceCount = 1) {
    const client = getSocket();
    client.emit("rollDice", { matchId, diceCount });
}
export function moveToken(matchId, move) {
    const client = getSocket();
    client.emit("moveToken", { matchId, move });
}
export function endTurn(matchId, playerId) {
    const client = getSocket();
    client.emit("endTurn", { matchId, playerId });
}
