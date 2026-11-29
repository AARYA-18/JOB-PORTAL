import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

import { AuthService } from '../../services/auth';


@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    CommonModule
  ],
  templateUrl: './register.html',
  styleUrl: './register.css'
})


export class Register {

  registerData = {
    name: '',
    email: '',
    password: '',
    role: 'JOB_SEEKER'
  };

  message = '';
  loading = false;


  constructor( private authService: AuthService, private router: Router ) {}

  register(): void {
    this.message = '';
    this.loading = true;

    this.authService
      .register(
        this.registerData.name,
        this.registerData.email,
        this.registerData.password,
        this.registerData.role
      )
      .subscribe({
        next: (response) => {
          this.loading = false;

          if (!response.success) 
            {
              this.message = response.message; 
               return; 
            }

          this.message = 'Registration successful! Redirecting to login...';

          setTimeout(() => { this.router.navigate([ '/login' ]); }, 1200);

        },

        error: (error) => {
          this.loading = false;

          if ( error.error && error.error.message ) 
            {
              this.message =  error.error.message; 
            } 
          else 
            { 
              this.message = 'Unable to connect to the server.';

          }

        }

      });

  }

}