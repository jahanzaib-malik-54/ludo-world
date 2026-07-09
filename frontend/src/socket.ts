import { io, Socket } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:4000";

let socket: Socket | null = null;

export function getSocket() {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ["websocket"],
    });
  }
  return socket;
}

export function connectToRoom(roomCode: string, userId: string, username: string) {
  const client = getSocket();
  client.emit("joinRoom", { roomCode, userId, username });
  return client;
}

export function leaveRoom(roomId: string, userId: string) {
  const client = getSocket();
  client.emit("leaveRoom", { roomId, userId });
}

export function startGame(roomId: string) {
  const client = getSocket();
  client.emit("startGame", { roomId });
}

export function rollDice(matchId: string, diceCount = 1) {
  const client = getSocket();
  client.emit("rollDice", { matchId, diceCount });
}

export function moveToken(matchId: string, move: { playerId: string; tokenIndex: number; dice: number[] }) {
  const client = getSocket();
  client.emit("moveToken", { matchId, move });
}

export function endTurn(matchId: string, playerId: string) {
  const client = getSocket();
  client.emit("endTurn", { matchId, playerId });
}
