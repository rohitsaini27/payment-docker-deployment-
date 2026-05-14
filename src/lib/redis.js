const { Redis } = require("ioredis");

const connection = new Redis({
  host: "redis",
  port: 6379,

  // REQUIRED for BullMQ
  maxRetriesPerRequest: null,
});

module.exports = connection;