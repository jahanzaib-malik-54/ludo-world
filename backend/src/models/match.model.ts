import { Schema, model, Document, Types } from "mongoose";

export interface IMoveRecord {
  playerId: Types.ObjectId;
  tokenId: string;
  from: number | null;
  to: number;
  dice: number[];
  createdAt: Date;
}

export interface IMatch extends Document {
  roomId: Types.ObjectId;
  players: Types.ObjectId[];
  gameState: Record<string, any>;
  moves: IMoveRecord[];
  winnerIds: Types.ObjectId[];
  status: "pending" | "active" | "completed";
  createdAt: Date;
  updatedAt: Date;
}

const moveRecordSchema = new Schema<IMoveRecord>(
  {
    playerId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    tokenId: { type: String, required: true },
    from: { type: Schema.Types.Mixed, default: null },
    to: { type: Number, required: true },
    dice: { type: [Number], default: [] },
  },
  { timestamps: true },
);

const matchSchema = new Schema<IMatch>(
  {
    roomId: { type: Schema.Types.ObjectId, required: true, ref: "Room" },
    players: { type: [Schema.Types.ObjectId], required: true, ref: "User" },
    gameState: { type: Schema.Types.Mixed, default: {} },
    moves: { type: [moveRecordSchema], default: [] },
    winnerIds: { type: [Schema.Types.ObjectId], default: [] },
    status: { type: String, default: "pending" },
  },
  { timestamps: true },
);

export const MatchModel = model<IMatch>("Match", matchSchema);
