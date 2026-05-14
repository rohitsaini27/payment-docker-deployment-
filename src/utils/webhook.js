const axios = require("axios");
const prisma = require("../lib/prisma");
const webhookQueue = require("../queues/webhook.queue");

// instead of direct call → we queue it
const sendWebhook = async ({ event, data }) => {
  const eventLog = await prisma.webhookEvent.create({
    data: {
      event,
      payload: data,
      status: "PENDING",
    },
  });

  await webhookQueue.add("deliver-webhook", {
    eventId: eventLog.id,
  });
};

module.exports = { sendWebhook };