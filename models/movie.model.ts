import { Schema, type InferSchemaType, model } from "mongoose";

const movieSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    casts: {
      type: [String],
      required: true,
    },
    trailerUrl: {
      type: String,
      required: true,
    },
    language: {
      type: [String],
      required: true,
      default: ["English"],
    },
    releaseDate: {
      type: String,
      required: true,
    },
    director: {
      type: String,
      required: true,
    },
    releasedStatus: {
      type: String,
      required: true,
      default: "RELEASED",
    },
  },
  { timestamps: true }
);

type MovieType = InferSchemaType<typeof movieSchema>;
const Movie = model<MovieType>("Movie", movieSchema);

export default Movie;
export type { MovieType };
