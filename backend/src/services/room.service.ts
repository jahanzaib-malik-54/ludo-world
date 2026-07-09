import { nanoid } from "nanoid";
import { RoomModel } from "../models/room.model";

export async function createRoom(ownerId: string, ownerName: string) {
  const roomCode = nanoid(6).toUpperCase();
  return RoomModel.create({
    roomCode,
    ownerId,
    players: [{ userId: ownerId, username: ownerName, ready: true }],
    settings: {
      maxPlayers: 4,
      gameMode: "free-for-all",
      diceMode: "single",
      allowSpectators: false,
    },
  });
}

export async function findRoomByCode(roomCode: string) {
  return RoomModel.findOne({ roomCode }).exec();
}

export async function addPlayerToRoom(roomId: string, player: { userId: string; username: string; avatar?: string }) {
  return RoomModel.findByIdAndUpdate(
    roomId,
    { $push: { players: { ...player, ready: false } } },
    { new: true },
  ).exec();
}

export async function findRoomById(roomId: string) {
  return RoomModel.findById(roomId).exec();
}

export async function removePlayerFromRoom(roomId: string, userId: string) {
  return RoomModel.findByIdAndUpdate(
    roomId,
    { $pull: { players: { userId } } },
    { new: true },
  ).exec();
}
