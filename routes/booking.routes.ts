import type { Express } from "express";
import {
  createBooking,
  getUserBookings,
  getBookingByTicket,
  cancelBooking,
  getAvailableSeats,
} from "../controller/booking.controller.ts";

/**
 * Booking routes for movie ticket reservations
 * Base path: /api/bookings
 */
const BookingRoutes = (app: Express) => {
  // Create a new booking
  app.post("/api/bookings", createBooking);

  // Get all bookings for a user
  app.get("/api/bookings/user/:userId", getUserBookings);

  // Get booking by ticket number
  app.get("/api/bookings/ticket/:ticketNumber", getBookingByTicket);

  // Cancel a booking
  app.patch("/api/bookings/cancel/:ticketNumber", cancelBooking);

  // Get available seats for a showtime
  app.get("/api/bookings/seats", getAvailableSeats);
};

export default BookingRoutes;
