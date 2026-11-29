import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface User {
  user_id: number;
  name: string;
  email: string;
  role:
    | 'JOB_SEEKER'
    | 'RECRUITER'
    | 'ADMIN';

}

export interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  user: User;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  user: User;
}

@Injectable({
  providedIn: 'root'
})

export class AuthService {
  private apiUrl ='http://localhost:5000/api/auth';


  constructor( private http: HttpClient ) {}

  register(
    name: string,
    email: string,
    password: string,
    role: string
  ): Observable<RegisterResponse> {

    return this.http.post<RegisterResponse>(
      `${this.apiUrl}/register`,
      {
        name,
        email,
        password,
        role
      }
    );
  }

  login(
    email: string,
    password: string
  ): Observable<LoginResponse> {

    return this.http
      .post<LoginResponse>(
        `${this.apiUrl}/login`,
        {
          email,
          password
        }
      )
      .pipe(
        tap(response => {
          if (
            response.success &&
            response.token
          ) {
            localStorage.setItem(
              'token',
              response.token
            );
            localStorage.setItem(
              'user',
              JSON.stringify(response.user)
            );
          }
        })
      );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getCurrentUser(): User | null {
    const user = localStorage.getItem('user');
    if (!user) {
      return null;
    }

    try {
      return JSON.parse(user);
    } catch {
      return null;
    }
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getRole(): string | null {
    const user = this.getCurrentUser();
    return user?.role ?? null;
  }
}