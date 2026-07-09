import { IRoomPlayer } from "../models/room.model";

export interface GamePlayerState {
  userId: string;
  tokens: number[];
  finished: boolean;
}

export interface GameState {
  turnIndex: number;
  players: GamePlayerState[];
  lastDice: number[] | null;
  boardEvents: any[];
}

export function createInitialGameState(players: IRoomPlayer[]): GameState {
  return {
    turnIndex: 0,
    players: players.map((player) => ({
      userId: player.userId.toString(),
      tokens: [0, 0, 0, 0],
      finished: false,
    })),
    lastDice: null,
    boardEvents: [],
  };
}

export function rollDice(count = 1): number[] {
  return Array.from({ length: count }, () => Math.floor(Math.random() * 6) + 1);
}

export function validateMove(state: GameState, move: { playerId: string; tokenIndex: number; dice: number[] }): boolean {
  const player = state.players.find((item) => item.userId === move.playerId);
  if (!player) return false;
  if (move.tokenIndex < 0 || move.tokenIndex >= player.tokens.length) return false;
  if (!move.dice || move.dice.length === 0) return false;
  if (!move.dice.every((value) => Number.isInteger(value) && value >= 1 && value <= 6)) return false;
  if (player.finished) return false;
  if (state.players[state.turnIndex].userId !== move.playerId) return false;

  const fromPosition = player.tokens[move.tokenIndex];
  const totalDistance = move.dice.reduce((sum, value) => sum + value, 0);
  if (fromPosition === 0 && totalDistance !== 6) {
    return false;
  }

  return true;
}

export function applyMove(state: GameState, move: { playerId: string; tokenIndex: number; dice: number[] }) {
  if (!validateMove(state, move)) return state;

  const nextState: GameState = JSON.parse(JSON.stringify(state));
  const playerIndex = nextState.players.findIndex((item) => item.userId === move.playerId);
  const player = nextState.players[playerIndex];

  const distance = move.dice.reduce((sum, value) => sum + value, 0);
  player.tokens[move.tokenIndex] = player.tokens[move.tokenIndex] + distance;
  player.finished = player.tokens.every((position) => position >= 57);

  nextState.lastDice = move.dice;
  nextState.turnIndex = (nextState.turnIndex + 1) % nextState.players.length;

  return nextState;
}

export function advanceTurn(state: GameState) {
  const nextState: GameState = JSON.parse(JSON.stringify(state));
  nextState.lastDice = null;
  nextState.turnIndex = (nextState.turnIndex + 1) % nextState.players.length;
  return nextState;
}

export function isGameComplete(state: GameState) {
  return state.players.every((player) => player.finished);
}
