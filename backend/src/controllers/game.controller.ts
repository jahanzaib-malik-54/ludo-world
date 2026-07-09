import { Request, Response } from "express";
import { createMatchForRoom, recordMove } from "../services/game.service";
import { MatchModel } from "../models/match.model";

export async function startMatchHandler(req: Request, res: Response) {
  const roomId = req.params.id;
  if (!roomId) return res.status(400).json({ message: "Room ID is required." });

  const match = await createMatchForRoom(roomId);
  return res.json(match);
}

export async function getMatchHandler(req: Request, res: Response) {
  const matchId = req.params.id;
  const match = await MatchModel.findById(matchId).exec();
  if (!match) return res.status(404).json({ message: "Match not found." });
  return res.json(match);
}

export async function recordMoveHandler(req: Request, res: Response) {
  const matchId = req.params.id;
  const move = req.body;
  if (!matchId || !move) return res.status(400).json({ message: "Match ID and move are required." });

  const updatedMatch = await recordMove(matchId, move);
  if (!updatedMatch) return res.status(404).json({ message: "Match not found." });
  return res.json(updatedMatch);
}
