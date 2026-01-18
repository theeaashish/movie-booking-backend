import express from "express";
import env from "dotenv";
import mongoose from "mongoose";
import MovieRoutes from "./routes/movie.routes.ts";
import BookingRoutes from "./routes/booking.routes.ts";

// Load environment variables from .env file
env.config();

const PORT = process.env.PORT || 8000;
const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Register routes
MovieRoutes(app);
BookingRoutes(app);

app.get("/", (_req, res) => {
  res.send("Movie Booking API v1.0");
});

app.listen(PORT, async () => {
  console.log(`Server started on port ${PORT}`);

  try {
    await mongoose.connect(process.env.MONGODB_URI as string);
    console.log("Connected to MongoDB");
  } catch (error) {
    console.error("Error connecting to MongoDB: ", error);
  }
});
