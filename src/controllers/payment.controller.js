const prisma = require("../lib/prisma");
// const paymentQueue = require("../queues/payment.queues");

const {
  createPaymentService,
} = require("../services/payment.service");

const createPayment = async (req, res) => {
  try {

    const { amount, idempotencyKey } = req.body;

    const result = await createPaymentService({
      amount,
      idempotencyKey,
    });

    // existing payment
    if (result.existing) {
      return res.json({
        message: "Payment already exists",
        paymentId: result.payment.id,
        status: result.payment.status,
      });
    }

    // queue job
//     await paymentQueue.add(
//   "process-payment",
//   {
//     paymentId: result.payment.id,
//   },
//   {
//     attempts: 3,
//     backoff: {
//       type: "exponential",
//       delay: 2000,
//     },
//   }
// );

    return res.json({
      message: "Payment created & queued",
      paymentId: result.payment.id,
    });

  } catch (err) {
    console.error(err);

    return res.status(500).json({
      message: err.message,
    });
  }
};

const getPayments = async (req, res) => {
  const payments = await prisma.payment.findMany();

  res.json({
    success: true,
    payments,
  });
};

const getPayment = async (req, res) => {
  const { id } = req.params;

  const payment = await prisma.payment.findUnique({
    where: { id },
  });

  if (!payment) {
    return res.status(404).json({
      message: "Not found",
    });
  }

  res.json(payment);
};

module.exports = {
  createPayment,
  getPayments,
  getPayment,
};