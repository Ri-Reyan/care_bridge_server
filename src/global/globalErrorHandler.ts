import type { ErrorRequestHandler } from "express";
import AppError from "./appError";

const isPrismaError = (
  error: unknown,
): error is {
  code: string;
  meta?: {
    target?: string[] | string;
  };
} => {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string" &&
    error.code.startsWith("P")
  );
};

const normalizeError = (err: unknown): AppError => {
  if (err instanceof AppError) {
    return err;
  }

  if (isPrismaError(err)) {
    switch (err.code) {
      case "P2002": {
        const target = err.meta?.target;

        const field = Array.isArray(target)
          ? target.join(", ")
          : target || "field";

        return new AppError(`A record with this ${field} already exists.`, {
          statusCode: 409,
          code: "DUPLICATE_RECORD",
        });
      }

      case "P2025":
        return new AppError("The requested record was not found.", {
          statusCode: 404,
          code: "RECORD_NOT_FOUND",
        });
    }
  }

  const message = err instanceof Error ? err.message : "Unknown error";

  return new AppError(message, {
    statusCode: 500,
    code: "INTERNAL_SERVER_ERROR",
    isOperational: false,
  });
};

export const globalErrorHandler: ErrorRequestHandler = (
  err,
  req,
  res,
  next,
) => {
  if (res.headersSent) {
    return next(err);
  }

  const error = normalizeError(err);

  const statusCode = error.statusCode;
  const isProduction = process.env.NODE_ENV === "production";

  if (!error.isOperational) {
    console.error("UNHANDLED ERROR 💥", {
      message: error.message,
      stack: error.stack,
      method: req.method,
      path: req.originalUrl,
    });
  }

  const response = {
    success: false,
    statusCode,
    code: error.code,
    message:
      isProduction && !error.isOperational
        ? "Something went wrong! Please try again later."
        : error.message,
    ...(error.details !== undefined && error.isOperational
      ? { details: error.details }
      : {}),
    ...(!isProduction ? { stack: error.stack } : {}),
  };

  return res.status(statusCode).json(response);
};
