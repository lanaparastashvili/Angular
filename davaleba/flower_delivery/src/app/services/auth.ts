import { Injectable, signal } from '@angular/core';
import { AuthenticatedUser, RegisteredUser } from '../models/user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly usersKey = 'flower_shop_users';
  private readonly sessionKey = 'flower_shop_session';
  readonly currentUser = signal<AuthenticatedUser | null>(this.readSession());

  private readUsers(): RegisteredUser[] {
    const value = localStorage.getItem(this.usersKey);
    if (value === null) return [];
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed) || !parsed.every(isRegisteredUser)) {
      throw new Error('Saved flower shop accounts have an invalid format.');
    }
    return parsed;
  }

  private readSession(): AuthenticatedUser | null {
    const value = localStorage.getItem(this.sessionKey);
    if (value === null) return null;
    const parsed: unknown = JSON.parse(value);
    if (!isAuthenticatedUser(parsed)) {
      throw new Error('Saved flower shop session has an invalid format.');
    }
    return { id: parsed.id, name: parsed.name, email: parsed.email };
  }

  private saveSession(user: RegisteredUser): void {
    const session: AuthenticatedUser = {
      id: user.id,
      name: user.name,
      email: user.email,
    };
    localStorage.setItem(this.sessionKey, JSON.stringify(session));
    this.currentUser.set(session);
  }

  hasAccount(email: string): boolean {
    const normalizedEmail = email.trim().toLowerCase();
    return this.readUsers().some((user) => user.email === normalizedEmail);
  }

  register(name: string, email: string, password: string): { ok: boolean; message: string } {
    const normalizedEmail = email.trim().toLowerCase();
    const users = this.readUsers();
    if (users.some((user) => user.email === normalizedEmail)) {
      return { ok: false, message: 'An account with this email already exists.' };
    }
    const user: RegisteredUser = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: normalizedEmail,
      password,
    };
    users.push(user);
    localStorage.setItem(this.usersKey, JSON.stringify(users));
    this.saveSession(user);
    return { ok: true, message: 'Account created successfully.' };
  }

  login(email: string, password: string): { ok: boolean; message: string } {
    const normalizedEmail = email.trim().toLowerCase();
    const user = this.readUsers().find((item) => item.email === normalizedEmail);
    if (!user) return { ok: false, message: 'No account found with this email.' };
    if (user.password !== password) return { ok: false, message: 'Incorrect password.' };
    this.saveSession(user);
    return { ok: true, message: 'Signed in successfully.' };
  }

  resetPassword(email: string, newPassword: string): { ok: boolean; message: string } {
    const normalizedEmail = email.trim().toLowerCase();
    const users = this.readUsers();
    const index = users.findIndex((user) => user.email === normalizedEmail);
    if (index < 0) return { ok: false, message: 'No account found with this email.' };
    users[index] = { ...users[index], password: newPassword };
    localStorage.setItem(this.usersKey, JSON.stringify(users));
    if (this.currentUser()?.email === normalizedEmail) {
      this.saveSession(users[index]);
    }
    return { ok: true, message: 'Password updated successfully. You can now sign in.' };
  }

  logout(): void {
    localStorage.removeItem(this.sessionKey);
    this.currentUser.set(null);
  }

  isAuthenticated(): boolean {
    return this.currentUser() !== null;
  }
}

function isRegisteredUser(value: unknown): value is RegisteredUser {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value && typeof value.id === 'string' &&
    'name' in value && typeof value.name === 'string' &&
    'email' in value && typeof value.email === 'string' &&
    'password' in value && typeof value.password === 'string'
  );
}

function isAuthenticatedUser(value: unknown): value is AuthenticatedUser {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value && typeof value.id === 'string' &&
    'name' in value && typeof value.name === 'string' &&
    'email' in value && typeof value.email === 'string'
  );
}
