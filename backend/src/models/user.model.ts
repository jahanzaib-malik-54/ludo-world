import { Schema, model, Document } from "mongoose";

export interface IUser extends Document {
  email?: string;
  username: string;
  displayName: string;
  passwordHash?: string;
  authProviders: string[];
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, lowercase: true, trim: true },
    username: { type: String, required: true, unique: true },
    displayName: { type: String, required: true },
    passwordHash: { type: String },
    authProviders: { type: [String], default: ["guest"] },
    avatar: { type: String },
  },
  { timestamps: true },
);

export const UserModel = model<IUser>("User", userSchema);
