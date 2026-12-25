import express from "express";
import { Request, Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { config } from "./config";
import { globalErrorHandler } from "./global/globalErrorHandler";

const app = express();

app.use(
  cors({
    origin: config.client_url,
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/health", (req: Request, res: Response) => {
  const now = new Date();
  res.send({
    msg: "Hello world",
    day: now.toLocaleDateString("en-US", { weekday: "long" }), // "Friday"
    date: now.toLocaleDateString("en-US", { month: "short", day: "numeric" }), // "Dec 25"
    year: now.getFullYear(), // 2026
  });
});

app.use(globalErrorHandler);

export default app;
