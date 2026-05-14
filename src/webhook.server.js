require("dotenv").config();

const express = require("express");
const crypto = require("crypto");

const app = express();

app.use(express.json());

app.post("/webhook", (req, res) => {

  const receivedSignature = req.headers["x-signature"];

  // recreate signature
  const expectedSignature = crypto
    .createHmac("sha256", process.env.WEBHOOK_SECRET)
    .update(JSON.stringify(req.body))
    .digest("hex");

  // invalid signature
  if (receivedSignature !== expectedSignature) {

    console.log("❌ Invalid webhook signature");

    return res.status(401).json({
      message: "Invalid signature",
    });
  }

  console.log("📩 Secure webhook received:", req.body);

  res.json({
    received: true,
  });
});

app.listen(4000, () => {
  console.log("Webhook server running on port 4000");
});