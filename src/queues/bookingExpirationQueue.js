import { Queue } from "bullmq";
import  connection  from "../../redis.js";

export const bookingQueue = new Queue("bookingQueue", { connection });

(async () => {
  await bookingQueue.add(
    "expire-bookings",
    {},
    {
      repeat: { cron: "0 0 * * *" },
      removeOnComplete: true,
    }
  );

  console.log("⏰ Scheduled daily expire-bookings job.");
})();
