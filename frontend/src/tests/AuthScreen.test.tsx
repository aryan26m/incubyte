import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthScreen } from '../components/auth/AuthScreen';

describe('AuthScreen', () => {
  it('renders login form by default and switches to registration form', async () => {
    const user = userEvent.setup();
    const onLogin = vi.fn().mockResolvedValue(undefined);
    const onRegister = vi.fn().mockResolvedValue(undefined);

    render(<AuthScreen onLogin={onLogin} onRegister={onRegister} />);

    expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/full name/i), 'Jordan Taylor');
    await user.type(screen.getByLabelText(/email/i), 'jordan@eventify.dev');
    await user.type(screen.getByLabelText(/password/i), 'Secret123');
    await user.click(screen.getByRole('button', { name: /register/i }));

    expect(onRegister).toHaveBeenCalledWith({
      name: 'Jordan Taylor',
      email: 'jordan@eventify.dev',
      password: 'Secret123'
    });
  });

  it('supports one-click demo user and demo admin login buttons', async () => {
    const user = userEvent.setup();
    const onLogin = vi.fn().mockResolvedValue(undefined);
    const onRegister = vi.fn().mockResolvedValue(undefined);

    render(<AuthScreen onLogin={onLogin} onRegister={onRegister} />);

    await user.click(screen.getByRole('button', { name: /demo admin/i }));
    expect(onLogin).toHaveBeenCalledWith({
      email: 'admin@eventify.dev',
      password: 'Admin@123'
    });
  });
});
