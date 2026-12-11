import { AppError } from "./errors.js";

/**
 * Validates request body against a Zod schema.
 */
export function validateBody(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const issues = result.error.issues || result.error.errors || [];
      const formatted = issues.map((e) => ({
        field: e.path.join("."),
        message: e.message,
      }));
      return next(new AppError("VALIDATION_ERROR", 422, formatted[0]?.message || "Request payload validation failed.", formatted));
    }
    req.body = result.data;
    next();
  };
}

/**
 * Validates request query parameters against a Zod schema.
 */
export function validateQuery(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      const issues = result.error.issues || result.error.errors || [];
      const formatted = issues.map((e) => ({
        param: e.path.join("."),
        message: e.message,
      }));
      return next(new AppError("VALIDATION_ERROR", 400, formatted[0]?.message || "Query parameter validation failed.", formatted));
    }
    req.query = result.data;
    next();
  };
}
