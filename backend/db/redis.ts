import Redis from 'ioredis';
import dotenv from 'dotenv';
dotenv.config();

const REDIS_HOST = process.env.REDIS_HOST || '127.0.0.1';
const REDIS_PORT = Number(process.env.REDIS_PORT) || 6379;
const REDIS_PASSWORD = process.env.REDIS_PASSWORD || undefined;

let redisClient: Redis | null = null;
let isRedisConnected = false;

try {
  redisClient = new Redis({
    host: REDIS_HOST,
    port: REDIS_PORT,
    password: REDIS_PASSWORD,
    lazyConnect: true,
    maxRetriesPerRequest: 1,
    retryStrategy(times) {
      if (times > 3) {
        return null; // Stop retrying if not available, smoothly fallback to memory
      }
      return Math.min(times * 100, 2000);
    },
    connectTimeout: 2000,
  });

  redisClient.on('connect', () => {
    isRedisConnected = true;
    console.log(`[Redis] 🚀 Connected to Redis at ${REDIS_HOST}:${REDIS_PORT}`);
  });

  redisClient.on('ready', () => {
    isRedisConnected = true;
  });

  redisClient.on('error', (err) => {
    isRedisConnected = false;
    // Log as a subtle note rather than crashing the app
    if (process.env.NODE_ENV !== 'production') {
      // In dev, silently fallback without spamming
    }
  });

  redisClient.on('close', () => {
    isRedisConnected = false;
  });

  // Attempt initial connect asynchronously
  redisClient.connect().catch(() => {
    isRedisConnected = false;
  });
} catch (e) {
  isRedisConnected = false;
  redisClient = null;
}

export class CacheService {
  public static isConnected(): boolean {
    return isRedisConnected && redisClient !== null;
  }

  public static async get<T>(key: string): Promise<T | null> {
    if (!this.isConnected() || !redisClient) return null;
    try {
      const data = await redisClient.get(key);
      if (!data) return null;
      return JSON.parse(data) as T;
    } catch {
      return null;
    }
  }

  public static async set(key: string, value: unknown, ttlSeconds = 60): Promise<void> {
    if (!this.isConnected() || !redisClient) return;
    try {
      const payload = JSON.stringify(value);
      if (ttlSeconds > 0) {
        await redisClient.set(key, payload, 'EX', ttlSeconds);
      } else {
        await redisClient.set(key, payload);
      }
    } catch {}
  }

  public static async del(key: string): Promise<void> {
    if (!this.isConnected() || !redisClient) return;
    try {
      await redisClient.del(key);
    } catch {}
  }

  public static async delPrefix(prefix: string): Promise<void> {
    if (!this.isConnected() || !redisClient) return;
    try {
      const keys = await redisClient.keys(`${prefix}*`);
      if (keys.length > 0) {
        await redisClient.del(...keys);
      }
    } catch {}
  }
}

export { redisClient };
