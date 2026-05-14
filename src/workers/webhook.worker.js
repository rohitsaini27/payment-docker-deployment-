const { Worker } = require("bullmq");
const axios = require("axios");
const prisma = require("../lib/prisma");
const connection = require("../lib/redis");
const crypto = require("crypto");

const worker = new Worker(
  "webhook-queue",
  async (job) => {
    const { eventId } = job.data;

    const eventLog = await prisma.webhookEvent.findUnique({
      where: { id: eventId }
    });

    if (!eventLog) return;

    const webhookUrl = "http://localhost:4000/webhook";

    try {
      const payload = {
        event: eventLog.event,
        data: eventLog.payload,
      };

      // create HMAC signature
      const signature = crypto
        .createHmac("sha256", process.env.WEBHOOK_SECRET)
        .update(JSON.stringify(payload))
        .digest("hex");

      await axios.post(
        webhookUrl,
        payload,
        {
          headers: {
            "x-signature": signature,
          },
        }
      );

      await prisma.webhookEvent.update({
        where: { id: eventId },
        data: { status: "SUCCESS" },
      });

      console.log("📡 Webhook delivered:", eventLog.event);

    } catch (err) {
      const retries = eventLog.retries + 1;

      if (retries >= 3) {
        await prisma.webhookEvent.update({
          where: { id: eventId },
          data: { status: "FAILED", retries },
        });

        throw new Error("Webhook permanently failed");
      }

      await prisma.webhookEvent.update({
        where: { id: eventId },
        data: { retries, status: "PENDING" },
      });

      throw err;
    }
  },
  {
    connection,
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 2000,
    },
  }
);

worker.on("completed", (job) => {
  console.log("✅ Webhook job completed:", job.id);
});

worker.on("failed", (job, err) => {
  console.log("❌ Webhook failed:", err.message);
});