import type { Response } from "express";

type PayloadType<T> = {
  statusCode: number;
  message: string;
  data?: T;
  error?: unknown;
};

const sendResponse = <T>(res: Response, payload: PayloadType<T>) => {
  const success = payload.statusCode < 400;

  return res.status(payload.statusCode).json({
    success,
    statusCode: payload.statusCode,
    message: payload.message,
    ...(payload.data !== undefined && {
      data: payload.data,
    }),
    ...(payload.error !== undefined && {
      error: payload.error,
    }),
  });
};

export default sendResponse;
