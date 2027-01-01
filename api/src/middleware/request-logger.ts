import { pool } from "@indie/db";
import { env } from "../env";
import { createLogger, profilePool } from "../performance";

if (env.PERFORMANCE_LOGGING) profilePool(pool);
export const requestLogger = createLogger(env.PERFORMANCE_LOGGING, env.SLOW_REQUEST_MS, env.SLOW_QUERY_MS);
