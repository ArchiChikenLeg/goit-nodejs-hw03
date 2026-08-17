import { describe, expect, it } from "vitest";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { loginSchema, registerSchema } from "../src/validators/auth.validator.ts";

describe("Auth helpers", () => {
  it("creates a valid JWT token for the user id", () => {
    const accessToken = jwt.sign({ sub: 42 }, "test-secret", { expiresIn: "15m" });
    const payload = jwt.verify(accessToken, "test-secret") as jwt.JwtPayload;

    expect(payload.sub).toBe(42);
  });

  it("hashes a password and verifies it correctly", async () => {
    const password = "super-secret-password";
    const hash = await bcrypt.hash(password, 10);
    const isValid = await bcrypt.compare(password, hash);

    expect(isValid).toBe(true);
    expect(hash).not.toBe(password);
  });

  it("rejects invalid register and login payloads", () => {
    const validRegister = registerSchema.safeParse({
      username: "ivan",
      email: "ivan@example.com",
      password: "password123",
      name: "Ivan",
    });

    const invalidLogin = loginSchema.safeParse({
      username: "ab",
      password: "123",
    });

    expect(validRegister.success).toBe(true);
    expect(invalidLogin.success).toBe(false);
  });
});
