import { Component, inject } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { AuthShellComponent } from '../../components/auth-shell/auth-shell';

function passwordMatch(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirm = control.get('confirmPassword')?.value;
  return password && confirm && password !== confirm ? { passwordMismatch: true } : null;
}

@Component({
  selector: 'app-sign-up',
  imports: [ReactiveFormsModule, RouterLink, AuthShellComponent],
  templateUrl: './sign-up.html',
  styleUrl: '../sign-in/sign-in.css',
})
export class SignUpComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly form = new FormBuilder().nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required],
  }, { validators: passwordMatch });
  error = '';

  submit(): void {
    this.error = '';
    if (this.form.invalid) {
      this.error = this.form.hasError('passwordMismatch')
        ? 'Passwords do not match.'
        : 'Complete all fields with valid information.';
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const result = this.auth.register(value.name, value.email, value.password);
    if (!result.ok) {
      this.error = result.message;
      return;
    }
    this.router.navigate(['/']);
  }
}
