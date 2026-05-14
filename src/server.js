require('dotenv').config();
const { createBullBoard } = require("@bull-board/api");
const { BullMQAdapter } = require("@bull-board/api/bullMQAdapter");
const { ExpressAdapter } = require("@bull-board/express");
const paymentQueue = require("./queues/payment.queues");
const rateLimit = require("express-rate-limit");
const webhookQueue = require("./queues/webhook.queue");
const authRoutes = require("./routes/auth.route");
const cors = require("cors");

const express = require('express');

const paymentRoutes = require('./routes/payment.route');

const app = express();
app.use(cors());

const paymentLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5,
  message: {
    message: "Too many payment requests. Try again later.",
  },
});

app.use(express.json());

const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath("/admin/queues");

createBullBoard({
  queues: [
    new BullMQAdapter(paymentQueue),
    new BullMQAdapter(webhookQueue),
  ],
  serverAdapter,
});

app.use('/api', paymentLimiter, paymentRoutes);
app.use("/auth", authRoutes);

const PORT = 3000;

app.use("/admin/queues", serverAdapter.getRouter());
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});