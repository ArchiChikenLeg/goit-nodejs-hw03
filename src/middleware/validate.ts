import type { NextFunction, Request, Response } from "express";
import { z, type ZodTypeAny } from "zod";

function parseValidationError(error: z.ZodError) {
  return error.flatten().fieldErrors;
}

export function validateBody(schema: ZodTypeAny) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: parseValidationError(result.error),
      });
    }

    req.body = result.data as typeof req.body;
    return next();
  };
}

export function validateParams(schema: ZodTypeAny) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.params);

    if (!result.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: parseValidationError(result.error),
      });
    }

    req.params = result.data as typeof req.params;
    return next();
  };
}

export function validateQuery(schema: ZodTypeAny) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: parseValidationError(result.error),
      });
    }

    req.query = result.data as typeof req.query;
    return next();
  };
}
