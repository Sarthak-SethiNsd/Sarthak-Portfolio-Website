import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import type { CompetitiveProgrammingData } from "./types";

export interface CPCache {
  lastSuccessTimestamp: number;
  data: CompetitiveProgrammingData;
}

export interface CPStore {
  get(): Promise<CPCache | null>;
  set(cache: CPCache): Promise<void>;
}

/**
 * Filesystem-based CP store with /tmp fallback for read-only serverless
 * environments (e.g., Vercel), using data/details/cp-cache.json as seed.
 */
class FileCPStore implements CPStore {
  private repoCachePath = path.join(
    process.cwd(),
    "data",
    "details",
    "cp-cache.json",
  );
  private tmpCachePath = path.join(os.tmpdir(), "cp-cache.json");

  private async readCacheFile(filePath: string): Promise<CPCache | null> {
    try {
      const raw = await fs.readFile(filePath, "utf8");
      return JSON.parse(raw) as CPCache;
    } catch {
      return null;
    }
  }

  async get(): Promise<CPCache | null> {
    const [tmpCache, repoCache] = await Promise.all([
      this.readCacheFile(this.tmpCachePath),
      this.readCacheFile(this.repoCachePath),
    ]);

    if (tmpCache && repoCache) {
      return tmpCache.lastSuccessTimestamp >= repoCache.lastSuccessTimestamp
        ? tmpCache
        : repoCache;
    }
    return tmpCache ?? repoCache;
  }

  async set(cache: CPCache): Promise<void> {
    const payload = JSON.stringify(cache, null, 2);
    try {
      await fs.mkdir(path.dirname(this.repoCachePath), { recursive: true });
      await fs.writeFile(this.repoCachePath, payload, "utf8");
    } catch {
      try {
        await fs.writeFile(this.tmpCachePath, payload, "utf8");
      } catch (tmpError) {
        console.error("Failed to write CP cache file:", tmpError);
      }
    }
  }
}

/**
 * Global store instance.
 * To use Vercel KV or Redis in production, swap this instance out with a RedisCPStore.
 */
export const cpStore: CPStore = new FileCPStore();
