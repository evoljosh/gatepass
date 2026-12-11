import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [1, "Book at least 1 ticket"],
      max: [10, "You can book at most 10 tickets at once"],
      validate: { validator: Number.isInteger, message: "Quantity must be a whole number" },
    },
    pricePerTicket: { type: Number, required: true, min: 0 },
    totalPrice: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ["confirmed"], default: "confirmed" },
  },
  { timestamps: true }
);

export default mongoose.model("Booking", bookingSchema);
