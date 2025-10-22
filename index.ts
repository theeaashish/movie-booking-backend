import express from 'express';
import env from 'dotenv';
import mongoose from 'mongoose';
import MovieRoutes from './routes/movie.routes.ts';
import bodyParser from 'body-parser';

// Load environment variables from .env file
env.config();

const PORT = process.env.PORT || 8000;
const app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

MovieRoutes(app);

app.get('/', (_req, res) => {
  res.send('Hello World!');
});

app.listen(PORT, async () => {
  console.log(`Server started on port ${PORT}`);

  try {
    await mongoose.connect(process.env.MONGODB_URI as string);
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('Error connecting to MongoDB: ', error);
  }
});
