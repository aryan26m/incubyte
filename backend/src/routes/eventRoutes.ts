import { Router, type RequestHandler } from 'express';
import { EventController } from '../controllers/eventController.js';
import { BookingController } from '../controllers/bookingController.js';

export function createEventRouter(
  controller: EventController,
  bookingController: BookingController,
  authenticate: RequestHandler,
  requireAdmin: RequestHandler
): Router {
  const router = Router();

  router.use(authenticate);

  // Register static '/search' before parameterized '/:id'
  router.get('/search', controller.search);
  router.get('/', controller.listUpcoming);
  router.get('/:id', controller.getById);

  router.post('/', requireAdmin, controller.create);
  router.put('/:id', requireAdmin, controller.update);
  router.delete('/:id', requireAdmin, controller.remove);

  router.post('/:id/book', bookingController.book);
  router.post('/:id/add-seats', requireAdmin, bookingController.addSeats);

  return router;
}
