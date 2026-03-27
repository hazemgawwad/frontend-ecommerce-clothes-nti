import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../auth/auth';
import Swal from 'sweetalert2';
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/;
@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private authService = inject(AuthService);

  registerForm = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],
email: ['', [Validators.required, Validators.pattern('^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,4}$')]],
    phone: ['', [Validators.required, Validators.pattern('^[0-9]{11}$')]],
    address: ['', [Validators.required, Validators.minLength(10)]],
password: ['', [Validators.required, Validators.pattern(passwordRegex)]],
    confirmPassword: ['', [Validators.required]]
  }, { validators: this.passwordMatchValidator });

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');
    return password && confirmPassword && password.value !== confirmPassword.value
      ? { passwordMismatch: true } : null;
  }

  onSubmit() {
    if (this.registerForm.valid) {
      const { fullName, email, password, phone, address } = this.registerForm.value;

      this.authService.register({
        name: fullName,
        email,
        password,
        phone,
        address
      }).subscribe({
        next: (res) => {

          Swal.fire({
            title: 'تم بنجاح! ',
            text: `أهلاً بك يا ${fullName} في متجرنا`,
            icon: 'success',
            confirmButtonText: 'يلا بينا نشتري!',
            timer: 3000
          });
          this.router.navigate(['/']);
        },
        error: (err) => {
        
          Swal.fire({
            title: 'عفواً يا هندسة!',
            text: err.error?.message || 'تأكد من البيانات وحاول مرة أخرى',
            icon: 'error',
            confirmButtonText: 'حاول تاني'
          });
        }
      });
    }
  }
}
