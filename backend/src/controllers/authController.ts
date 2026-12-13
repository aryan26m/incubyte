import type { Request, Response } from 'express';
import { AuthService } from '../services/authService.js';
import { loginSchema, registerSchema } from '../validators/schemas.js';
import { handleRoute } from '../utils/http.js';

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = handleRoute(async (req: Request, res: Response) => {
    const payload = registerSchema.parse(req.body);
    const result = await this.authService.register(payload);
    res.status(201).json(result);
  });

  login = handleRoute(async (req: Request, res: Response) => {
    const payload = loginSchema.parse(req.body);
    const result = await this.authService.login(payload);
    res.status(200).json(result);
  });

  me = handleRoute((req: Request, res: Response) => {
    const user = this.authService.getProfile(req.user!.id);
    res.status(200).json({ user });
  });
}
