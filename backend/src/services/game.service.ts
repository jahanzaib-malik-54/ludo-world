import { MatchModel } from "../models/match.model";
import { RoomModel } from "../models/room.model";
import { applyMove, createInitialGameState, GameState, isGameComplete, advanceTurn } from "./game-engine";

export async function createMatchForRoom(roomId: string) {
  const room = await RoomModel.findById(roomId).exec();
  if (!room) throw new Error("Room not found");

  const match = await MatchModel.create({
    roomId: room._id,
    players: room.players.map((player) => player.userId),
    gameState: createInitialGameState(room.players),
    status: "active",
  });

  await RoomModel.findByIdAndUpdate(room._id, { status: "active", matchId: match._id }).exec();
  return match;
}

export async function setMatchDice(matchId: string, dice: number[]) {
  const match = await MatchModel.findById(matchId).exec();
  if (!match) return null;
  const gameState = match.gameState as GameState;
  gameState.lastDice = dice;
  match.gameState = gameState as any;
  await match.save();
  return match;
}

export async function endTurn(matchId: string, playerId: string) {
  const match = await MatchModel.findById(matchId).exec();
  if (!match) return null;

  const gameState = match.gameState as GameState;
  if (gameState.players[gameState.turnIndex]?.userId !== playerId) {
    return null;
  }

  const nextState = advanceTurn(gameState);
  match.gameState = nextState as any;
  await match.save();
  return match;
}

export async function recordMove(matchId: string, move: any) {
  const match = await MatchModel.findById(matchId).exec();
  if (!match) return null;

  const currentState = match.gameState as GameState;
  const playerState = currentState.players.find((player) => player.userId === move.playerId);
  if (!playerState) return null;

  const fromPosition = playerState.tokens[move.tokenIndex] ?? 0;
  const totalDistance = (move.dice || []).reduce((sum: number, value: number) => sum + value, 0);
  const toPosition = fromPosition + totalDistance;

  const nextState = applyMove(currentState, move);
  match.gameState = nextState as any;
  if (isGameComplete(nextState)) {
    match.status = "completed";
    match.winnerIds = [move.playerId];
  }
  match.moves.push({
    playerId: move.playerId,
    tokenId: `${move.playerId}-${move.tokenIndex}`,
    from: fromPosition,
    to: toPosition,
    dice: move.dice,
    createdAt: new Date(),
  } as any);
  await match.save();
  return match;
}
