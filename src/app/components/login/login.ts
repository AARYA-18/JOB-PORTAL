import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    CommonModule
  ],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  loginData = {
    email: '',
    password: ''
  };

  message = '';
  loading = false;

  constructor(private authService: AuthService, private router: Router) {}

  login(): void {
    this.message = '';
    this.loading = true;

    this.authService
      .login(this.loginData.email, this.loginData.password)
      .subscribe({
        next: (response) => {
          this.loading = false;
          if (!response.success) 
            { 
              this.message = response.message;
              return;
            }

          switch (response.user.role) {
            case 'JOB_SEEKER': this.router.navigate(['/seeker']);
            break;

            case 'RECRUITER': this.router.navigate(['/recruiter']);
            break;

            case 'ADMIN': this.router.navigate(['/admin']);
            break;

            default: this.message = 'Unknown user role.';

          }

        },

        error: (error) => {

          this.loading = false;

          if ( error.error && error.error.message ) 
            { 
              this.message = error.error.message;
            } 
          else 
            {
              this.message =  'Unable to connect to the server.';
            }

        }

      });

  }

}