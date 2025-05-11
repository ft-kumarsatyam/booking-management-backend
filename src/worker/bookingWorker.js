// workers/bookingWorker.js
import { Worker } from "bullmq";
import connection from "../../redis.js";
import { expireOldBookings } from "../service/expireBookingHandler.js";

const worker = new Worker(
  "bookingQueue",
  async (job) => {
    if (job.name === "expire-bookings") {
      console.log("Running expire bookings job...");
      await expireOldBookings();
    }
  },
  { connection, concurrency: 10 }
);

// Optional: logging
worker.on("completed", (job) => {
  console.log(`✅ Job ${job.id} completed.`);
});

worker.on("failed", (job, err) => {
  console.error(`❌ Job ${job.id} failed:`, err);
});
