import express from "express";
import { Request, Response } from "express";

const app = express();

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

export default app;
