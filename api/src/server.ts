import { app } from "./app";
import { env } from "./env";
import { logError } from "./errors";

process.on("uncaughtException", (err) => {
  logError(err, { where: "uncaughtException" });
  process.exit(1);
});
process.on("unhandledRejection", (reason) => {
  logError(reason, { where: "unhandledRejection" });
  process.exit(1);
});

app.listen(env.PORT, () => {
  console.log(`API listening on port ${env.PORT}`);
});