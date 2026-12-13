import type { Request, Response } from 'express';
import { EventService } from '../services/eventService.js';
import {
  createEventSchema,
  searchEventsSchema,
  updateEventSchema
} from '../validators/schemas.js';
import { getRouteParam, handleRoute } from '../utils/http.js';

export class EventController {
  constructor(private readonly eventService: EventService) {}

  create = handleRoute((req: Request, res: Response) => {
    const payload = createEventSchema.parse(req.body);
    const event = this.eventService.createEvent(payload);
    res.status(201).json({ event });
  });

  listUpcoming = handleRoute((req: Request, res: Response) => {
    const includePast = req.query.includePast === 'true' && req.user?.role === 'admin';
    const events = this.eventService.listUpcomingEvents(includePast);
    res.status(200).json({ events });
  });

  search = handleRoute((req: Request, res: Response) => {
    const filters = searchEventsSchema.parse(req.query);
    const events = this.eventService.searchEvents({
      ...filters,
      includePast: Boolean(filters.includePast && req.user?.role === 'admin')
    });
    res.status(200).json({ events });
  });

  getById = handleRoute((req: Request, res: Response) => {
    const event = this.eventService.getEventById(getRouteParam(req.params.id));
    res.status(200).json({ event });
  });

  update = handleRoute((req: Request, res: Response) => {
    const payload = updateEventSchema.parse(req.body);
    const event = this.eventService.updateEvent(getRouteParam(req.params.id), payload);
    res.status(200).json({ event });
  });

  remove = handleRoute((req: Request, res: Response) => {
    this.eventService.deleteEvent(getRouteParam(req.params.id));
    res.status(200).json({ message: 'Event deleted successfully' });
  });
}
