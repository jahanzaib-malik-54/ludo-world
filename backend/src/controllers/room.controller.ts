import { Request, Response } from "express";
import { createRoom, findRoomByCode, addPlayerToRoom } from "../services/room.service";

export async function createRoomHandler(req: Request, res: Response) {
  const ownerId = req.body.ownerId;
  const ownerName = req.body.ownerName;
  if (!ownerId || !ownerName) return res.status(400).json({ message: "ownerId and ownerName are required." });

  const room = await createRoom(ownerId, ownerName);
  return res.json(room);
}

export async function getRoomByCode(req: Request, res: Response) {
  const { code } = req.params;
  const room = await findRoomByCode(code.toUpperCase());
  if (!room) return res.status(404).json({ message: "Room not found." });
  return res.json(room);
}

export async function joinRoomHandler(req: Request, res: Response) {
  const roomId = req.params.id;
  const { userId, username, avatar } = req.body;
  if (!userId || !username) return res.status(400).json({ message: "userId and username are required." });

  const room = await addPlayerToRoom(roomId, { userId, username, avatar });
  if (!room) return res.status(404).json({ message: "Room not found." });
  return res.json(room);
}
