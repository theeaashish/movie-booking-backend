import { Schema, type InferSchemaType, model } from "mongoose";

/**
 * Booking Schema for movie ticket reservations
 * Tracks user bookings with seat selection and payment status
 */
const bookingSchema = new Schema(
  {
    movieId: {
      type: Schema.Types.ObjectId,
      ref: "Movie",
      required: true,
    },
    userId: {
      type: String,
      required: true,
    },
    seats: {
      type: [String],
      required: true,
      validate: {
        validator: (seats: string[]) => seats.length > 0 && seats.length <= 10,
        message: "Must book between 1 and 10 seats",
      },
    },
    showTime: {
      type: Date,
      required: true,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentStatus: {
      type: String,
      enum: ["PENDING", "COMPLETED", "FAILED", "REFUNDED"],
      default: "PENDING",
    },
    bookingStatus: {
      type: String,
      enum: ["CONFIRMED", "CANCELLED", "EXPIRED"],
      default: "CONFIRMED",
    },
    ticketNumber: {
      type: String,
      unique: true,
    },
  },
  { timestamps: true },
);

// Generate unique ticket number before saving
bookingSchema.pre("save", function (next) {
  if (!this.ticketNumber) {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    this.ticketNumber = `TKT-${timestamp}-${random}`;
  }
  next();
});

type BookingType = InferSchemaType<typeof bookingSchema>;
const Booking = model<BookingType>("Booking", bookingSchema);

export default Booking;
export type { BookingType };
