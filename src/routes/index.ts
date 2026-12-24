// Import Express types and route construction for the home page.
import { Router, type Request, type Response } from 'express';

// Create the home page router.
const indexRouter = Router();

// Render the landing page with its existing title.
indexRouter.get('/', (_request: Request, response: Response): void => {
  response.render('index', { title: 'Express' });
});

// Export the router for mounting by the application.
export default indexRouter;
