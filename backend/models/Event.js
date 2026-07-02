const mongoose = require("mongoose");

const ticketTierSchema = new mongoose.Schema(
  {
    name: { type: String, required: true }, // e.g. "General", "VIP"
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 0 },
    sold: { type: Number, default: 0 },
  },
  { _id: true }
);

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, default: "General" },
    coverImage: { type: String, default: "" },
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    venue: {
      name: { type: String, required: true },
      address: { type: String, default: "" },
      city: { type: String, required: true },
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    ticketTiers: { type: [ticketTierSchema], default: [] },
    status: { type: String, enum: ["draft", "published", "cancelled", "completed"], default: "published" },
    isOnline: { type: Boolean, default: false },
  },
  { timestamps: true }
);

eventSchema.virtual("totalCapacity").get(function () {
  return this.ticketTiers.reduce((sum, t) => sum + t.quantity, 0);
});

eventSchema.virtual("totalSold").get(function () {
  return this.ticketTiers.reduce((sum, t) => sum + t.sold, 0);
});

eventSchema.set("toJSON", { virtuals: true });
eventSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Event", eventSchema);
