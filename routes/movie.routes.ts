import { createMovie } from '../controller/movie.controller.ts';
import { type Express } from 'express';

const routes = (app: Express) => {
  app.post('/mba/api/v1/movies', createMovie);
};

export default routes;
