
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth';

export interface Job {
  job_id?: number;
  recruiter_id: number;
  company_name?: string | null;
  job_title: string;
  description: string;
  skills: string;
  qualification: string;
  experience: string;
  location: string;
  salary: number | string;
  employment_type: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP';
  posted_date?: string;
}

export interface CreateJobResponse {
  success: boolean;
  message: string;
  job?: Job;
}

@Injectable({
  providedIn: 'root'
})
export class JobService {
  private apiUrl = 'http://localhost:5000/api/jobs';

  constructor(private http: HttpClient, private authService: AuthService) {}

  
createJob(job: Job): Observable<CreateJobResponse> {
  const token = this.authService.getToken();

  return this.http.post<CreateJobResponse>(
    this.apiUrl,
    job,
    {
      headers: token
        ? { Authorization: `Bearer ${token}` }
        : {}
    }
  );
}

}
