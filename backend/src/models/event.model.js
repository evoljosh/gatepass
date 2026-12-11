import mongoose from "mongoose";

export const CATEGORIES = ["Concert", "Sports", "Conference", "Festival", "Theatre", "Other"];

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: 100,
    },
    description: { type: String, trim: true, maxlength: 1000, default: "" },
    category: {
      type: String,
      enum: { values: CATEGORIES, message: "Invalid category" },
      default: "Other",
    },
    venue: { type: String, required: [true, "Venue is required"], trim: true },
    date: { type: Date, required: [true, "Date is required"] },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    totalTickets: {
      type: Number,
      required: [true, "Total tickets is required"],
      min: [1, "There must be at least 1 ticket"],
      validate: { validator: Number.isInteger, message: "Total tickets must be a whole number" },
    },
    availableTickets: { type: Number, min: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Event", eventSchema);
