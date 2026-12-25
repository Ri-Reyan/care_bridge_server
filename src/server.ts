import { createServer } from "http";
import app from "./app";

const port = 4000;

const main = () => {
  try {
    const server = createServer(app);

    server.listen(port, () => {
      console.log(`Server is listening on ${port}`);
    });
  } catch (error) {
    process.exit(1);
  }
};

main();
