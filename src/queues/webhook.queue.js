const { Queue } = require("bullmq");
const connection = require("../lib/redis");

const webhookQueue = new Queue("webhook-queue", {
  connection,
});

module.exports = webhookQueue;