const asyncHandler = require("express-async-handler");
const crypto = require("crypto");
const Booking = require("../models/Booking");
const Payment = require("../models/Payment");

const isRazorpayConfigured = () => !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);

// @desc    Create a payment order for a booking
// @route   POST /api/payments/create-order
// @access  Private
const createPaymentOrder = asyncHandler(async (req, res) => {
  const { bookingId } = req.body;

  const booking = await Booking.findById(bookingId);
  if (!booking) {
    res.status(404);
    throw new Error("Booking not found");
  }
  if (booking.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized");
  }

  if (isRazorpayConfigured()) {
    // Real Razorpay integration path
    const Razorpay = require("razorpay");
    const instance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
    const order = await instance.orders.create({
      amount: Math.round(booking.totalAmount * 100), // paise
      currency: "INR",
      receipt: booking.bookingRef,
    });

    const payment = await Payment.create({
      booking: booking._id,
      user: req.user._id,
      amount: booking.totalAmount,
      provider: "razorpay",
      providerOrderId: order.id,
      status: "created",
    });

    return res.json({ success: true, mode: "razorpay", order, paymentId: payment._id, keyId: process.env.RAZORPAY_KEY_ID });
  }

  // MOCK mode: no gateway keys configured -> simulate an order
  const mockOrderId = `mock_order_${crypto.randomBytes(8).toString("hex")}`;
  const payment = await Payment.create({
    booking: booking._id,
    user: req.user._id,
    amount: booking.totalAmount,
    provider: "mock",
    providerOrderId: mockOrderId,
    status: "created",
  });

  res.json({ success: true, mode: "mock", orderId: mockOrderId, paymentId: payment._id, amount: booking.totalAmount });
});

// @desc    Verify / finalize payment (mock auto-success or Razorpay signature check)
// @route   POST /api/payments/verify
// @access  Private
const verifyPayment = asyncHandler(async (req, res) => {
  const { paymentId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  const payment = await Payment.findById(paymentId);
  if (!payment) {
    res.status(404);
    throw new Error("Payment record not found");
  }

  if (payment.provider === "razorpay") {
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      payment.status = "failed";
      await payment.save();
      res.status(400);
      throw new Error("Payment signature verification failed");
    }
    payment.providerPaymentId = razorpay_payment_id;
  } else {
    // mock provider: always succeeds
    payment.providerPaymentId = `mock_pay_${Date.now()}`;
  }

  payment.status = "success";
  await payment.save();

  const booking = await Booking.findById(payment.booking);
  booking.paymentStatus = "paid";
  await booking.save();

  res.json({ success: true, payment, bookingId: booking._id });
});

module.exports = { createPaymentOrder, verifyPayment };
