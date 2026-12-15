import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth';

describe('AuthService', () => {
  beforeEach(() => {
    localStorage.removeItem('flower_shop_users');
    localStorage.removeItem('flower_shop_session');
    TestBed.configureTestingModule({ providers: [AuthService] });
  });

  it('registers normalized accounts and stores sessions without credentials', () => {
    const auth = TestBed.inject(AuthService);

    expect(auth.register('Flower Lover', '  USER@example.com ', 'secret1').ok).toBe(true);
    expect(auth.currentUser()?.email).toBe('user@example.com');
    expect(auth.currentUser()).not.toHaveProperty('password');
    expect(JSON.parse(localStorage.getItem('flower_shop_session')!)).not.toHaveProperty('password');
    expect(JSON.parse(localStorage.getItem('flower_shop_users')!)[0].password).toBe('secret1');
  });

  it('rejects duplicate email addresses regardless of case', () => {
    const auth = TestBed.inject(AuthService);
    auth.register('Flower Lover', 'user@example.com', 'secret1');

    expect(auth.register('Another Lover', ' USER@EXAMPLE.COM ', 'secret2')).toEqual({
      ok: false,
      message: 'An account with this email already exists.',
    });
  });

  it('logs in, resets passwords, and logs out', () => {
    const auth = TestBed.inject(AuthService);
    auth.register('Flower Lover', 'user@example.com', 'secret1');
    auth.logout();

    expect(auth.login('USER@example.com', 'wrongpass').ok).toBe(false);
    expect(auth.login(' USER@example.com ', 'secret1').ok).toBe(true);
    expect(auth.resetPassword('user@example.com', 'secret2').ok).toBe(true);
    auth.logout();

    expect(auth.currentUser()).toBeNull();
    expect(localStorage.getItem('flower_shop_session')).toBeNull();
    expect(auth.login('user@example.com', 'secret1').ok).toBe(false);
    expect(auth.login('user@example.com', 'secret2').ok).toBe(true);
  });

  it('reports malformed saved account data instead of treating it as empty', () => {
    localStorage.setItem('flower_shop_users', '{invalid');
    const auth = TestBed.inject(AuthService);

    expect(() => auth.hasAccount('user@example.com')).toThrow();
  });
});
