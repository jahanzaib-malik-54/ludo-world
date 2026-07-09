import { Request, Response } from "express";
import { comparePassword, createAccessToken, createRefreshToken, findOrCreateGuest, hashPassword } from "../services/auth.service";
import { UserModel } from "../models/user.model";

export async function guestLogin(req: Request, res: Response) {
  const { username } = req.body;
  if (!username) return res.status(400).json({ message: "Username is required." });

  const user = await findOrCreateGuest(username);
  const accessToken = createAccessToken(user);
  const refreshToken = createRefreshToken(user);

  res.cookie("refreshToken", refreshToken, { httpOnly: true, sameSite: "lax" });
  return res.json({ accessToken, user: { id: user._id, username: user.username, displayName: user.displayName } });
}

export async function register(req: Request, res: Response) {
  const { username, email, password } = req.body;
  if (!username || !email || !password) return res.status(400).json({ message: "Missing fields." });

  const existing = await UserModel.findOne({ $or: [{ username }, { email }] }).exec();
  if (existing) return res.status(409).json({ message: "User already exists." });

  const passwordHash = await hashPassword(password);
  const user = await UserModel.create({ username, email, displayName: username, passwordHash, authProviders: ["email"] });

  const accessToken = createAccessToken(user);
  const refreshToken = createRefreshToken(user);
  res.cookie("refreshToken", refreshToken, { httpOnly: true, sameSite: "lax" });
  return res.json({ accessToken, user: { id: user._id, username: user.username, displayName: user.displayName } });
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: "Missing fields." });

  const user = await UserModel.findOne({ email }).exec();
  if (!user || !user.passwordHash) return res.status(401).json({ message: "Invalid credentials." });

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) return res.status(401).json({ message: "Invalid credentials." });

  const accessToken = createAccessToken(user);
  const refreshToken = createRefreshToken(user);
  res.cookie("refreshToken", refreshToken, { httpOnly: true, sameSite: "lax" });
  return res.json({ accessToken, user: { id: user._id, username: user.username, displayName: user.displayName } });
}
