import { randomBytes } from "node:crypto";
import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../../prisma/client.ts";
import logger from "../logger.ts";

const JWT_SECRET = process.env.JWT_SECRET || "development-secret";

function sanitizeUser(user: {
  id: number;
  username: string;
  email: string;
  name: string;
  createdAt: Date;
}) {
  const { id, username, email, name, createdAt } = user;
  return { id, username, email, name, createdAt };
}

async function generateTokenPair(userId: number) {
  const accessToken = jwt.sign({ sub: userId }, JWT_SECRET, {
    expiresIn: "15m",
  });

  const refreshToken = randomBytes(32).toString("hex");

  await prisma.refreshToken.deleteMany({ where: { userId } });
  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId,
    },
  });

  return { accessToken, refreshToken };
}

export async function register(req: Request, res: Response) {
  const { username, email, password, name } = req.body;

  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [{ username }, { email }],
    },
  });

  if (existingUser) {
    return res.status(409).json({ message: "Username or email already taken" });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      username,
      email,
      password: passwordHash,
      name,
    },
  });

  const tokens = await generateTokenPair(user.id);

  logger.info({ userId: user.id, username, email }, "New user registered");

  return res.status(201).json({
    user: sanitizeUser(user),
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  });
}

export async function login(req: Request, res: Response) {
  const { username, password } = req.body;

  const user = await prisma.user.findUnique({
    where: { username },
  });

  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const tokens = await generateTokenPair(user.id);

  logger.info({ userId: user.id, username }, "User logged in");

  return res.status(200).json({
    user: sanitizeUser(user),
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  });
}

export async function refresh(req: Request, res: Response) {
  const { refreshToken } = req.body;

  try {
    const decoded = jwt.verify(refreshToken, JWT_SECRET);

    if (typeof decoded === "string" || typeof decoded.sub !== "number") {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const storedToken = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!storedToken || storedToken.userId !== decoded.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    await prisma.refreshToken.delete({
      where: { token: refreshToken },
    });

    const tokens = await generateTokenPair(storedToken.userId);

    return res.status(200).json({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch {
    return res.status(401).json({ message: "Unauthorized" });
  }
}

export async function logout(req: Request, res: Response) {
  const userId = req.user.sub;

  await prisma.refreshToken.deleteMany({
    where: { userId },
  });

  return res.status(204).end();
}

export async function me(req: Request, res: Response) {
  const user = await prisma.user.findUnique({
    where: { id: req.user.sub },
  });

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  return res.status(200).json(sanitizeUser(user));
}
