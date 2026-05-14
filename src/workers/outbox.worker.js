const prisma = require("../lib/prisma");
const paymentQueue = require("../queues/payment.queues");

const processOutbox = async () => {

  const events = await prisma.outboxEvent.findMany({
    where: {
      processed: false,
    },
    orderBy: {
      createdAt: "asc",
    },
    take: 10,
  });

  for (const event of events) {

    try {

      console.log("📦 Processing outbox event:", event.id);

      const { paymentId } = event.payload;

      // push to Redis queue
      await paymentQueue.add(
        "process-payment",
        {
          paymentId,
        },
        {
          attempts: 3,
          backoff: {
            type: "exponential",
            delay: 2000,
          },
        }
      );

      // mark processed
      await prisma.outboxEvent.update({
        where: {
          id: event.id,
        },
        data: {
          processed: true,
        },
      });

      console.log("✅ Outbox processed:", event.id);

    } catch (err) {

      console.error("❌ Outbox error:", err.message);
    }
  }
};

// polling loop
setInterval(processOutbox, 5000);

console.log("🚀 Outbox worker started");