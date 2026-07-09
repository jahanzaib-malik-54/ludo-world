import { Schema, model, Document, Types } from "mongoose";

export interface IRoomPlayer {
  userId: Types.ObjectId;
  username: string;
  avatar?: string;
  ready: boolean;
}

export interface IRoom extends Document {
  roomCode: string;
  ownerId: Types.ObjectId;
  name: string;
  status: "waiting" | "active" | "finished";
  settings: Record<string, any>;
  players: IRoomPlayer[];
  matchId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const roomPlayerSchema = new Schema<IRoomPlayer>({
  userId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
  username: { type: String, required: true },
  avatar: { type: String },
  ready: { type: Boolean, default: false },
});

const roomSchema = new Schema<IRoom>(
  {
    roomCode: { type: String, required: true, unique: true },
    ownerId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    name: { type: String, default: "Ludo Room" },
    status: { type: String, default: "waiting" },
    settings: { type: Schema.Types.Mixed, default: {} },
    players: { type: [roomPlayerSchema], default: [] },
    matchId: { type: Schema.Types.ObjectId, ref: "Match" },
  },
  { timestamps: true },
);

export const RoomModel = model<IRoom>("Room", roomSchema);
