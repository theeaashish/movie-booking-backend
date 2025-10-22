import type { Request, Response } from 'express';
import Movie from '../models/movie.model.ts';

// basic controller function to create a new movie
export const createMovie = async (req: Request, res: Response) => {
  try {
    const movie = await Movie.create(req.body);
    return res.status(201).json({
      success: true,
      error: {},
      data: movie,
      message: 'Successfully created a movie',
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: true,
      error: error,
      data: {},
      message: 'Something went wrong',
    });
  }
};
