import {
  createMovie,
  deleteMovie,
  getAllMovies,
  getMovie,
  updateMovie,
} from '../controller/movie.controller.ts';
import { type Express } from 'express';

const routes = (app: Express) => {
  app.post('/mba/api/v1/movies', createMovie);
  app.delete('/mba/api/v1/movies/:id', deleteMovie);
  app.get('/mba/api/v1/movies/:id', getMovie);
  app.get('/mba/api/v1/movies', getAllMovies);
  app.post('/mba/api/v1/movies/:id', updateMovie);
};

export default routes;
