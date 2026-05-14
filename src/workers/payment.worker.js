const { Worker } = require("bullmq");
const connection = require("../lib/redis");
const prisma = require("../lib/prisma");
const { sendWebhook } = require("../utils/webhook");
const deadLetterQueue = require("../queues/deadletter.queue");

const worker = new Worker(
  "payment-queue",
  async (job) => {

    try {

      const { paymentId } = job.data;

      // 1. Fetch payment
      const payment = await prisma.payment.findUnique({
        where: { id: paymentId },
      });

      if (!payment) return;

      // 2. Idempotency safety
      if (payment.status === "SUCCESS") {
        console.log("Already processed:", paymentId);
        return payment;
      }

      // optional skip
      // if (payment.status === "FAILED") {
      //   console.log("Already failed:", paymentId);
      //   return payment;
      // }

      // 3. Move to PROCESSING
      await prisma.payment.update({
        where: { id: paymentId },
        data: { status: "PROCESSING" },
      });

      console.log("Processing payment:", paymentId);

      // 4. Simulate delay
      await new Promise((r) => setTimeout(r, 2000));

      // force fail for DLQ testing
      const success = false;

      // 5. Failure case
      if (!success) {

        // mark FAILED only after all retries exhausted
        if (job.attemptsMade + 1 >= job.opts.attempts) {

          const failed = await prisma.payment.update({
            where: { id: paymentId },
            data: { status: "FAILED" },
          });

          await sendWebhook({
            event: "payment.failed",
            data: failed,
          });
        }

        throw new Error("Payment failed");
      }

      // 6. Success case
      const result = await prisma.payment.update({
        where: { id: paymentId },
        data: { status: "SUCCESS" },
      });

      await sendWebhook({
        event: "payment.success",
        data: result,
      });

      return result;

    } catch (err) {

      console.error("Worker error:", err.message);

      throw err;
    }
  },
  {
    connection,
  }
);

// success log
worker.on("completed", (job, result) => {

  console.log("✅ Payment SUCCESS:", result.id);
});

// failed log + DLQ
worker.on("failed", async (job, err) => {

  console.log("❌ Payment FAILED:", err.message);

  // all retries exhausted
if (job.attemptsMade === job.opts.attempts){
    console.log("☠️ Moving job to DLQ:", job.id);

    await deadLetterQueue.add("dead-payment", {
      originalJobId: job.id,
      paymentId: job.data.paymentId,
      error: err.message,
      failedAt: new Date(),
    });
  }
});