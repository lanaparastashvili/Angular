import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { AuthShellComponent } from '../../components/auth-shell/auth-shell';

@Component({
  selector: 'app-reset-password',
  imports: [ReactiveFormsModule, RouterLink, AuthShellComponent],
  templateUrl: './reset-password.html',
  styleUrl: '../sign-in/sign-in.css',
})
export class ResetPasswordComponent {
  private readonly auth = inject(AuthService);
  readonly form = new FormBuilder().nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
  });
  stage: 'email' | 'password' = 'email';
  message = '';
  error = '';

  submit(): void {
    this.error = '';
    this.message = '';
    const emailControl = this.form.controls.email;
    emailControl.markAsTouched();

    if (this.stage === 'email') {
      if (emailControl.invalid) {
        this.error = 'Enter a valid email address.';
        return;
      }
      if (!this.auth.hasAccount(emailControl.value)) {
        this.error = 'No account found with this email.';
        return;
      }
      this.stage = 'password';
      return;
    }

    const passwordControl = this.form.controls.newPassword;
    passwordControl.markAsTouched();
    if (passwordControl.invalid) {
      this.error = 'Choose a password with at least 6 characters.';
      return;
    }
    const result = this.auth.resetPassword(emailControl.value, passwordControl.value);
    if (!result.ok) {
      this.error = result.message;
      return;
    }
    this.message = result.message;
  }
}
