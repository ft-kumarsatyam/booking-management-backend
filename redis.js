import Redis from "ioredis";

const redis = new Redis({
  host: "127.0.0.1",
  port: 6379,
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  lazyConnect: true,
  // Add authentication if required
  // password: "your_redis_password"
});

redis.on("connect", () => console.log("🚀 Connected to Redis"));
redis.on("error", (err) => console.error("Redis Error:", err));

export default redis;
