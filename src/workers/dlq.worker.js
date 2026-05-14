const { Worker } = require("bullmq");
const connection = require("../lib/redis");

const worker = new Worker(
  "dead-letter-queue",
  async (job) => {

    console.log("☠️ DLQ JOB RECEIVED");

    console.log(job.data);
  },
  { connection }
);

worker.on("completed", () => {
  console.log("✅ DLQ job stored");
});