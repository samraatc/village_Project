import { NextFunction, Request, Response } from "express";
import { AnyZodObject, ZodEffects, ZodError } from "zod";

type ZodSchema = AnyZodObject | ZodEffects<AnyZodObject>;

interface ValidateOptions {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}

/** Validates request parts against Zod schemas and mutates req with parsed (typed/coerced) data. */
export function validate(schemas: ValidateOptions) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (schemas.body) req.body = schemas.body.parse(req.body);
      if (schemas.query) {
        const parsed = schemas.query.parse(req.query);
        // Express's query is read-only in some versions; reassign individual keys
        Object.keys(parsed).forEach((k) => {
          (req.query as Record<string, unknown>)[k] = (parsed as Record<string, unknown>)[k];
        });
      }
      if (schemas.params) req.params = schemas.params.parse(req.params) as Request["params"];
      next();
    } catch (err) {
      if (err instanceof ZodError) return next(err);
      next(err);
    }
  };
}
