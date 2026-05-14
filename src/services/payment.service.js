const prisma = require("../lib/prisma");

const createPaymentService = async ({
  amount,
  idempotencyKey,
}) => {

  if (!amount) {
    throw new Error("Amount is required");
  }

  if (!idempotencyKey) {
    throw new Error("Idempotency key required");
  }

  // idempotency check
  const existing = await prisma.payment.findUnique({
    where: { idempotencyKey },
  });

  if (existing) {
    return {
      existing: true,
      payment: existing,
    };
  }

  // DB TRANSACTION
  const result = await prisma.$transaction(async (tx) => {

    // 1. create payment
    const payment = await tx.payment.create({
      data: {
        amount,
        idempotencyKey,
        status: "PENDING",
      },
    });

    // 2. create outbox event
    await tx.outboxEvent.create({
      data: {
        eventType: "payment.created",
        payload: {
          paymentId: payment.id,
        },
      },
    });

    return payment;
  });

  return {
    existing: false,
    payment: result,
  };
};

module.exports = {
  createPaymentService,
};