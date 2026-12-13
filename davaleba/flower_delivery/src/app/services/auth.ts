import { Injectable, signal } from '@angular/core';
import { RegisteredUser } from '../models/user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly usersKey = 'flower_shop_users';
  private readonly sessionKey = 'flower_shop_session';
  readonly currentUser = signal<RegisteredUser | null>(this.readSession());

  private readUsers(): RegisteredUser[] {
    const value = localStorage.getItem(this.usersKey);
    return value ? JSON.parse(value) : [];
  }

  private readSession(): RegisteredUser | null {
    const value = localStorage.getItem(this.sessionKey);
    return value ? JSON.parse(value) : null;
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
    localStorage.setItem(this.sessionKey, JSON.stringify(user));
    this.currentUser.set(user);
    return { ok: true, message: 'Account created successfully.' };
  }

  login(email: string, password: string): { ok: boolean; message: string } {
    const normalizedEmail = email.trim().toLowerCase();
    const user = this.readUsers().find((item) => item.email === normalizedEmail);
    if (!user) return { ok: false, message: 'No account found with this email.' };
    if (user.password !== password) return { ok: false, message: 'Incorrect password.' };
    localStorage.setItem(this.sessionKey, JSON.stringify(user));
    this.currentUser.set(user);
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
      localStorage.setItem(this.sessionKey, JSON.stringify(users[index]));
      this.currentUser.set(users[index]);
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
