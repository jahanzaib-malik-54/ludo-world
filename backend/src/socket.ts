import { Server as SocketIOServer } from "socket.io";
import { createMatchForRoom, recordMove, setMatchDice, endTurn } from "./services/game.service";
import { rollDice } from "./services/game-engine";
import { findRoomByCode, findRoomById, removePlayerFromRoom } from "./services/room.service";

export function registerSocketHandlers(io: SocketIOServer) {
  io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);

    socket.on("joinRoom", async ({ roomCode, userId, username }) => {
      if (!roomCode) return;
      const room = await findRoomByCode(roomCode.toUpperCase());
      if (!room) return;
      socket.join(room._id.toString());
      io.to(room._id.toString()).emit("playerJoined", { userId, username, roomCode });
      io.to(room._id.toString()).emit("roomUpdated", room);
    });

    socket.on("leaveRoom", async ({ roomId, userId }) => {
      socket.leave(roomId);
      const room = await removePlayerFromRoom(roomId, userId);
      io.to(roomId).emit("playerLeft", { userId });
      if (room) io.to(roomId).emit("roomUpdated", room);
    });

    socket.on("joinMatch", ({ matchId }) => {
      socket.join(`match-${matchId}`);
    });

    socket.on("rollDice", async ({ matchId, diceCount = 1 }) => {
      const dice = rollDice(diceCount);
      const updatedMatch = await setMatchDice(matchId, dice);
      io.to(`match-${matchId}`).emit("diceRolled", { matchId, dice });
      if (updatedMatch) {
        io.to(`match-${matchId}`).emit("gameStateUpdate", { matchId, gameState: updatedMatch.gameState });
      }
    });

    socket.on("moveToken", async ({ matchId, move }) => {
      const updatedMatch = await recordMove(matchId, move);
      if (!updatedMatch) return;
      io.to(`match-${matchId}`).emit("moveMade", { matchId, move, gameState: updatedMatch.gameState });
      io.to(`match-${matchId}`).emit("gameStateUpdate", { matchId, gameState: updatedMatch.gameState });
      if (updatedMatch.status === "completed") {
        io.to(`match-${matchId}`).emit("gameEnded", { matchId, winnerIds: updatedMatch.winnerIds, gameState: updatedMatch.gameState });
      }
    });

    socket.on("endTurn", async ({ matchId, playerId }) => {
      const updatedMatch = await endTurn(matchId, playerId);
      if (!updatedMatch) return;
      io.to(`match-${matchId}`).emit("gameStateUpdate", { matchId, gameState: updatedMatch.gameState });
    });

    socket.on("startGame", async ({ roomId }) => {
      const match = await createMatchForRoom(roomId);
      const room = await findRoomById(roomId);
      io.to(roomId).emit("gameStarted", { match, roomCode: room?.roomCode });
      if (room) io.to(roomId).emit("roomUpdated", room);
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected:", socket.id);
    });
  });
}
