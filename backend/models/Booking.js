const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const bookingSchema = new mongoose.Schema(
  {
    bookingRef: { type: String, default: () => uuidv4(), unique: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    tierName: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    status: { type: String, enum: ["pending", "confirmed", "cancelled"], default: "pending" },
    paymentStatus: { type: String, enum: ["unpaid", "paid", "refunded"], default: "unpaid" },
    qrCode: { type: String, default: "" }, // base64 data URL
    checkIn: {
      isCheckedIn: { type: Boolean, default: false },
      checkedInAt: { type: Date },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);
