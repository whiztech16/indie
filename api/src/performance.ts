import { AsyncLocalStorage } from "node:async_hooks";
import { performance } from "node:perf_hooks";
import type { RequestHandler } from "express";

type Stage = "clerk" | "account" | "user" | "artist" | "release" | "signPut" | "readR2" | "validate" | "copyR2" | "signGet";
const round = (n: number) => Math.round(n * 10) / 10;

class Profile {
  readonly stages: Partial<Record<Stage, number>> = {};
  readonly queries: number[] = [];
  active = 0;
  since = 0;
  dbWallMs = 0;

  beginQuery() {
    const start = performance.now();
    if (this.active++ === 0) this.since = start;
    return () => {
      const end = performance.now();
      this.queries.push(round(end - start));
      if (--this.active === 0) this.dbWallMs += end - this.since;
    };
  }
}

const context = new AsyncLocalStorage<Profile>();

export function startStage(stage: Stage) {
  const profile = context.getStore();
  if (!profile) return () => {};
  const start = performance.now();
  return () => {
    profile.stages[stage] = round((profile.stages[stage] ?? 0) + performance.now() - start);
  };
}

export async function timed<T>(stage: Stage, operation: () => Promise<T>): Promise<T> {
  const end = startStage(stage);
  try {
    return await operation();
  } finally {
    end();
  }
}

// Drizzle's promise-based pool calls include checkout and network time.
// Forward callback calls untouched. Never inspect query text or parameters.
export function profilePool<T extends { query: (...args: never[]) => unknown }>(pool: T) {
  const query = pool.query;
  pool.query = new Proxy(query, {
    apply(target, receiver, args) {
      const profile = context.getStore();
      if (!profile || typeof args.at(-1) === "function") return Reflect.apply(target, receiver, args);
      const done = profile.beginQuery();
      try {
        const result = Reflect.apply(target, receiver, args);
        Promise.resolve(result).then(done, done);
        return result;
      } catch (error) {
        done();
        throw error;
      }
    },
  });
}

export function createLogger(enabled: boolean, slowRequest: number, slowQuery: number): RequestHandler {
  return (req, res, next) => {
    const start = performance.now();
    const profile = enabled ? new Profile() : undefined;
    // Only log known mount points and static Express route templates.
    const group = /^\/api\/(?:v1\/)?(auth|artists|onboarding|releases|files|dashboard|webhooks)(?=\/|\?|$)/.exec(req.originalUrl)?.[1];
    res.once("finish", () => {
      const path = typeof req.route?.path === "string" ? req.route.path : "/unmatched";
      const route = (group ?? "") + path;
      const ms = round(performance.now() - start);
      if (!profile) {
        console.log(`${req.method} ${route} ${res.statusCode} ${ms}ms`);
        return;
      }
      console.log(JSON.stringify({
        event: "performance", method: req.method, route, status: res.statusCode, ms,
        slow: ms >= slowRequest, stages: profile.stages,
        dbWallMs: round(profile.dbWallMs), queries: profile.queries.length,
        queryMs: profile.queries, slowQueries: profile.queries.filter(n => n >= slowQuery).length,
      }));
    });
    if (profile) context.run(profile, next);
    else next();
  };
}
