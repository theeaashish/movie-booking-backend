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

export const getAllMovies = async (req: Request, res: Response) => {
  try {
    const movie = await Movie.find();

    if (!movie) {
      return res.status(404).json({
        success: false,
        error: 'Movie not found',
        data: {},
        message: 'No movie found',
      });
    }

    return res.status(200).json({
      success: true,
      error: {},
      data: movie,
      message: 'Successfully fetched all movies',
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

export const getMovie = async (req: Request, res: Response) => {
  try {
    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      return res.status(404).json({
        success: false,
        error: 'Movie not found',
        data: {},
        message: 'No movie found with that ID',
      });
    }

    return res.status(200).json({
      success: true,
      error: {},
      data: movie,
      message: 'Successfully fetched a movie',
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

export const updateMovie = async (req: Request, res: Response) => {
  try {
    const movie = await Movie.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!movie) {
      return res.status(404).json({
        success: false,
        error: 'Movie not found',
        data: {},
        message: 'No movie found with that ID',
      });
    }

    return res.status(200).json({
      success: true,
      error: {},
      data: movie,
      message: 'Successfully updated a movie',
    })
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

export const deleteMovie = async (req: Request, res: Response) => {
  try {
    const movie = await Movie.findByIdAndDelete(req.params.id); // delete movie

    if (!movie) {
      return res.status(404).json({
        success: false,
        error: 'Movie not found',
        data: {},
        message: 'No movie found with that ID',
      });
    }

    return res.status(200).json({
      success: true,
      error: {},
      data: movie,
      message: 'Successfully deleted a movie',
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
