
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth';

export interface ApplicationResponse {
  success: boolean;
  message: string;
  application?: {
    application_id: number;
    job_id: number;
    candidate_id: number;
    application_date: string;
    status: string;
  };
}

export interface MyApplication {
  application_id: number;
  job_id: number;
  candidate_id: number;
  application_date: string;
  status: string;
  job_title: string;
  company_name: string;
  location: string | null;
  employment_type: string;
}

export interface MyApplicationsResponse {
  success: boolean;
  count: number;
  applications: MyApplication[];
}

@Injectable({
  providedIn: 'root'
})
export class ApplicationService {
  private apiUrl = 'http://localhost:5000/api/applications';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  applyForJob(
    jobId: number,
    candidateId: number
  ): Observable<ApplicationResponse> {
    const token = this.authService.getToken();

    return this.http.post<ApplicationResponse>(
      this.apiUrl,
      {
        job_id: jobId,
        candidate_id: candidateId
      },
      {
        headers: token
          ? { Authorization: `Bearer ${token}` }
          : {}
      }
    );
  }

  getMyApplications(): Observable<MyApplicationsResponse> {
    const token = this.authService.getToken();

    return this.http.get<MyApplicationsResponse>(
      `${this.apiUrl}/my-applications`,
      {
        headers: token
          ? { Authorization: `Bearer ${token}` }
          : {}
      }
    );
  }
}
