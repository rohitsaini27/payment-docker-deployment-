const { Queue } = require("bullmq");
const connection = require("../lib/redis");

const deadLetterQueue = new Queue("dead-letter-queue", {
  connection,
});

module.exports = deadLetterQueue;