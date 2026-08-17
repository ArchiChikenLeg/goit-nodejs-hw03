import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

declare global {
  namespace Express {
    interface Request {
      user: {
        sub: number;
        iat: number;
        exp: number;
      };
    }
  }
}

export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const token = authHeader.replace("Bearer ", "").trim();

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "development-secret");

    if (typeof payload === "string" || !payload.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    req.user = {
      sub: Number(payload.sub),
      iat: typeof payload.iat === "number" ? payload.iat : 0,
      exp: typeof payload.exp === "number" ? payload.exp : 0,
    };

    return next();
  } catch {
    return res.status(401).json({ message: "Unauthorized" });
  }
}
