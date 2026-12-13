import type { Request, Response } from 'express';
import { BookingService } from '../services/bookingService.js';
import { addSeatsSchema, bookTicketsSchema } from '../validators/schemas.js';
import { getRouteParam, handleRoute } from '../utils/http.js';

export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  book = handleRoute((req: Request, res: Response) => {
    const { tickets } = bookTicketsSchema.parse(req.body);
    const booking = this.bookingService.bookTickets(
      req.user!.id,
      getRouteParam(req.params.id),
      tickets
    );
    res.status(201).json({ booking });
  });

  addSeats = handleRoute((req: Request, res: Response) => {
    const { seats } = addSeatsSchema.parse(req.body);
    const event = this.bookingService.addSeats(getRouteParam(req.params.id), seats);
    res.status(200).json({ event });
  });

  myBookings = handleRoute((req: Request, res: Response) => {
    const bookings = this.bookingService.getUserBookings(req.user!.id);
    res.status(200).json({ bookings });
  });

  cancel = handleRoute((req: Request, res: Response) => {
    const booking = this.bookingService.cancelBooking(
      req.user!.id,
      getRouteParam(req.params.id)
    );
    res.status(200).json({ booking });
  });
}
