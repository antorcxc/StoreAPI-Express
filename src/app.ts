// Load the framework, middleware, route modules, and path helpers.
import cookieParser from 'cookie-parser';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import logger from 'morgan';
import path from 'path';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import clientsRouter from './routes/clients';
import indexRouter from './routes';
import usersRouter from './routes/users';

// Build the Express application and resolve assets relative to the project root.
const app = express();
const projectRoot = path.resolve(__dirname, '..', '..');

// Configure Pug templates and their source directory.
app.set('views', path.join(projectRoot, 'views'));
app.set('view engine', 'pug');

// Parse and log requests before serving static assets.
app.use(logger('dev'));
// Apply a conservative per-client limit before request parsing and routes.
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(projectRoot, 'public')));

// Mount the home page and users resource routes.
app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/clients', clientsRouter);

// Return a consistent JSON response for unmatched routes.
app.use(notFoundHandler);

// Serialize request errors without exposing internal details to clients.
app.use(errorHandler);

// Export the configured application for the HTTP server entrypoint.
export default app;
