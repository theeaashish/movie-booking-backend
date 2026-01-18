import type { Request, Response } from "express";
import Booking from "../models/booking.model.ts";
import Movie from "../models/movie.model.ts";

/**
 * Create a new booking for a movie
 * Validates movie exists and seats are available
 */
export const createBooking = async (req: Request, res: Response) => {
  try {
    const { movieId, userId, seats, showTime, totalAmount } = req.body;

    // Verify movie exists
    const movie = await Movie.findById(movieId);
    if (!movie) {
      return res.status(404).json({
        success: false,
        error: "Movie not found",
        data: {},
        message: "Cannot book tickets for non-existent movie",
      });
    }

    // Check if seats are already booked for this showtime
    const existingBookings = await Booking.find({
      movieId,
      showTime: new Date(showTime),
      bookingStatus: "CONFIRMED",
    });

    const bookedSeats = existingBookings.flatMap((b) => b.seats);
    const conflictingSeats = seats.filter((seat: string) =>
      bookedSeats.includes(seat),
    );

    if (conflictingSeats.length > 0) {
      return res.status(400).json({
        success: false,
        error: "Seats already booked",
        data: { conflictingSeats },
        message: `Seats ${conflictingSeats.join(", ")} are already booked`,
      });
    }

    const booking = await Booking.create({
      movieId,
      userId,
      seats,
      showTime: new Date(showTime),
      totalAmount,
    });

    return res.status(201).json({
      success: true,
      error: {},
      data: booking,
      message: "Booking confirmed successfully",
    });
  } catch (error) {
    console.error("Booking creation error:", error);
    return res.status(500).json({
      success: false,
      error: error,
      data: {},
      message: "Failed to create booking",
    });
  }
};

/**
 * Get all bookings for a specific user
 */
export const getUserBookings = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const bookings = await Booking.find({ userId })
      .populate("movieId", "name releaseDate")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      error: {},
      data: bookings,
      message: `Found ${bookings.length} bookings`,
    });
  } catch (error) {
    console.error("Get bookings error:", error);
    return res.status(500).json({
      success: false,
      error: error,
      data: {},
      message: "Failed to fetch bookings",
    });
  }
};

/**
 * Get a single booking by ticket number
 */
export const getBookingByTicket = async (req: Request, res: Response) => {
  try {
    const { ticketNumber } = req.params;

    const booking = await Booking.findOne({ ticketNumber }).populate(
      "movieId",
      "name description releaseDate",
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: "Booking not found",
        data: {},
        message: "No booking found with this ticket number",
      });
    }

    return res.status(200).json({
      success: true,
      error: {},
      data: booking,
      message: "Booking retrieved successfully",
    });
  } catch (error) {
    console.error("Get booking error:", error);
    return res.status(500).json({
      success: false,
      error: error,
      data: {},
      message: "Failed to fetch booking",
    });
  }
};

/**
 * Cancel a booking
 * Only allows cancellation if show hasn't started
 */
export const cancelBooking = async (req: Request, res: Response) => {
  try {
    const { ticketNumber } = req.params;

    const booking = await Booking.findOne({ ticketNumber });

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: "Booking not found",
        data: {},
        message: "No booking found with this ticket number",
      });
    }

    // Check if show has already started
    if (new Date(booking.showTime) < new Date()) {
      return res.status(400).json({
        success: false,
        error: "Cannot cancel",
        data: {},
        message: "Cannot cancel booking after show has started",
      });
    }

    booking.bookingStatus = "CANCELLED";
    booking.paymentStatus = "REFUNDED";
    await booking.save();

    return res.status(200).json({
      success: true,
      error: {},
      data: booking,
      message: "Booking cancelled and refund initiated",
    });
  } catch (error) {
    console.error("Cancel booking error:", error);
    return res.status(500).json({
      success: false,
      error: error,
      data: {},
      message: "Failed to cancel booking",
    });
  }
};

/**
 * Get available seats for a movie showtime
 */
export const getAvailableSeats = async (req: Request, res: Response) => {
  try {
    const { movieId, showTime } = req.query;

    if (!movieId || !showTime) {
      return res.status(400).json({
        success: false,
        error: "Missing parameters",
        data: {},
        message: "movieId and showTime are required",
      });
    }

    // All possible seats (A1-A10, B1-B10, C1-C10)
    const allSeats: string[] = [];
    for (const row of ["A", "B", "C", "D", "E"]) {
      for (let i = 1; i <= 10; i++) {
        allSeats.push(`${row}${i}`);
      }
    }

    const bookings = await Booking.find({
      movieId,
      showTime: new Date(showTime as string),
      bookingStatus: "CONFIRMED",
    });

    const bookedSeats = bookings.flatMap((b) => b.seats);
    const availableSeats = allSeats.filter(
      (seat) => !bookedSeats.includes(seat),
    );

    return res.status(200).json({
      success: true,
      error: {},
      data: {
        totalSeats: allSeats.length,
        availableSeats,
        bookedSeats,
        availableCount: availableSeats.length,
      },
      message: "Seat availability retrieved",
    });
  } catch (error) {
    console.error("Get seats error:", error);
    return res.status(500).json({
      success: false,
      error: error,
      data: {},
      message: "Failed to get seat availability",
    });
  }
};
