import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import { UserModel } from "../models/user.model";

export async function getCurrentUser(req: AuthRequest, res: Response) {
  if (!req.userId) return res.status(401).json({ message: "Unauthorized." });

  const user = await UserModel.findById(req.userId).select("username displayName avatar email").exec();
  if (!user) return res.status(404).json({ message: "User not found." });

  return res.json(user);
}
