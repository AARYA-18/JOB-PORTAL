
import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { JobService, Job } from '../../services/job';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-post-job',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './post-job.html',
  styleUrl: './post-job.css'
})
export class PostJob {
  loading = false;
  successMessage = '';
  errorMessage = '';

  job: Job = {
    recruiter_id: 0,
    company_name:'',
    job_title: '',
    description: '',
    skills: '',
    qualification: '',
    experience: '',
    location: '',
    salary: '',
    employment_type: 'FULL_TIME'
  };

  constructor(private jobService: JobService, private cdr: ChangeDetectorRef, private authService: AuthService) {}

  
submitJob(): void {
  this.successMessage = '';
  this.errorMessage = '';

  if (
    !this.job.company_name?.trim() ||
    !this.job.job_title.trim() ||
    !this.job.description.trim() ||
    !this.job.skills.trim()
  ) {
    this.errorMessage =
      'Please enter the job title, description and skills.';
    return;
  }

  this.loading = true;

  this.jobService.createJob(this.job).subscribe({
    next: (response) => {
      console.log('API response:', response);

      this.successMessage = response.message;
      this.errorMessage = '';
      this.loading = false;

      console.log('Message after assignment:', this.successMessage);

      this.cdr.detectChanges();
    },
    error: (error) => {
      console.error('Create job failed:', error);

      this.errorMessage =
        error.error?.error ||
        error.error?.message ||
        'Unable to post the job.';

      this.successMessage = '';
      this.loading = false;

      this.cdr.detectChanges();
    }
  });
}

}
