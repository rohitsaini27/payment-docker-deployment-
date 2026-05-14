const { Queue } = require("bullmq");
const connection = require("../lib/redis");

const paymentQueue = new Queue("payment-queue", {
  connection,
});

module.exports = paymentQueue;