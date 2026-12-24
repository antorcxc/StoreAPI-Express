// Load the framework, middleware, route modules, and path helpers.
import cookieParser from 'cookie-parser';
import createError from 'http-errors';
import express, { type ErrorRequestHandler, type RequestHandler } from 'express';
import { rateLimit } from 'express-rate-limit';
import logger from 'morgan';
import path from 'path';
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

// Forward unmatched requests to the shared error renderer.
const notFoundHandler: RequestHandler = (_request, _response, next) => {
  next(createError(404));
};
app.use(notFoundHandler);

// Render errors with diagnostic details only in development.
const errorHandler: ErrorRequestHandler = (error, request, response, _next) => {
  response.locals.message = error.message;
  response.locals.error = request.app.get('env') === 'development' ? error : {};
  response.status(error.status || 500);
  response.render('error');
};
app.use(errorHandler);

// Export the configured application for the HTTP server entrypoint.
export default app;
