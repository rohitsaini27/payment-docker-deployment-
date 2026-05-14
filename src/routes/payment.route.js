const express = require('express');

const router = express.Router();

const {
  createPayment,
  getPayments
} = require('../controllers/payment.controller');
const authMiddleware = require("../middlewares/auth.middleware");

router.post(
  "/payments",
  // authMiddleware,
  createPayment
);
router.get('/payments', getPayments);

module.exports = router;