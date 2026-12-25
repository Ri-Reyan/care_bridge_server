import app from "./app";
import { config } from "./config";
import { env } from "./config/env";
import { prisma } from "./infrastructure/db";
import redis from "./infrastructure/redis";

const PORT = Number(config.port || 5000);
const HOST = config.host || "0.0.0.0";

let isShuttingDown = false;

async function bootstrap() {
  try {
    // 1. Connect PostgreSQL
    await prisma.$connect();
    console.log("🟢 PostgreSQL connected successfully");

    // 2. Connect Redis
    if (!redis.isOpen) {
      await redis.connect();
    }
    console.log("🟢 Redis connected successfully");

    // 3. Start HTTP server
    const server = app.listen(PORT, HOST, () => {
      console.log(`🚀 Server running at http://${HOST}:${PORT}`);
    });

    // 4. Graceful shutdown
    const shutdown = async (signal: string) => {
      if (isShuttingDown) return;
      isShuttingDown = true;

      console.log(`🛑 ${signal} received. Shutting down...`);

      server.close(async () => {
        try {
          await Promise.allSettled([prisma.$disconnect(), redis.quit()]);

          console.log("🔌 All connections closed");
          process.exit(0);
        } catch (error) {
          console.error("⚠️ Shutdown error:", error);
          process.exit(1);
        }
      });

      // Prevent hanging forever
      setTimeout(() => {
        console.error("⚠️ Graceful shutdown timed out");
        process.exit(1);
      }, 10000).unref();
    };

    process.on("SIGTERM", () => void shutdown("SIGTERM"));
    process.on("SIGINT", () => void shutdown("SIGINT"));
  } catch (error) {
    console.error("❌ Application startup failed:", error);

    await Promise.allSettled([
      prisma.$disconnect(),
      redis.isOpen ? redis.quit() : Promise.resolve(),
    ]);

    process.exit(1);
  }
}

void bootstrap();
