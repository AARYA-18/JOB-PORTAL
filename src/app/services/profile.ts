import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface JobSeekerProfile {
  user_id: number;
  name: string;
  email: string;
  profile_id: number;
  education: string | null;
  skills: string | null;
  experience: string | null;
  phone: string | null;
  address: string | null;
  resume: string | null;
}

export interface ProfileResponse {
  success: boolean;
  message?: string;
  profile: JobSeekerProfile;
}

@Injectable({
  providedIn: 'root'
})
export class ProfileService {

  private apiUrl = 'http://localhost:5000/api/profile';

  constructor(private http: HttpClient) {}

  getProfile(userId: number): Observable<ProfileResponse> {

    return this.http.get<ProfileResponse>(
      `${this.apiUrl}/${userId}`
    );
  }

  updateProfile(
    userId: number,
    profile: {
      education: string;
      skills: string;
      experience: string;
      phone: string;
      address: string;
      resume: string;
    }
  ): Observable<ProfileResponse> {

    return this.http.put<ProfileResponse>(
      `${this.apiUrl}/${userId}`,
      profile
    );
  }
}