// Load the application, HTTP server factory, and optional debug logger.
import debug from 'debug';
import { createServer, type Server } from 'node:http';
import app from './app';

// Resolve the listening port from the environment and expose it to Express.
const port: number | string | false = normalizePort(process.env.PORT || '3000');
app.set('port', port);

// Create the HTTP server around the configured Express application.
const server: Server = createServer(app);

// Start listening and attach handlers for startup success and failure.
server.listen(port);
server.on('error', onError);
server.on('listening', onListening);

// Accept a named pipe or convert a nonnegative port string to a number.
function normalizePort(value: string): number | string | false {
  const parsedPort = Number.parseInt(value, 10);
  if (Number.isNaN(parsedPort)) {
    return value;
  }

  return parsedPort >= 0 ? parsedPort : false;
}

// Report common listen failures clearly and rethrow unrelated server errors.
function onError(error: NodeJS.ErrnoException): void {
  if (error.syscall !== 'listen') {
    throw error;
  }

  const bind = typeof port === 'string' ? `Pipe ${port}` : `Port ${port}`;
  if (error.code === 'EACCES') {
    console.error(`${bind} requires elevated privileges`);
    process.exit(1);
  }
  if (error.code === 'EADDRINUSE') {
    console.error(`${bind} is already in use`);
    process.exit(1);
  }

  throw error;
}

// Log the bound address when the HTTP server is ready.
function onListening(): void {
  const address = server.address();
  if (address === null) {
    throw new Error('Server emitted listening without a bound address');
  }

  const bind = typeof address === 'string' ? `pipe ${address}` : `port ${address.port}`;
  debug('storeapi:server')(`Listening on ${bind}`);
}
