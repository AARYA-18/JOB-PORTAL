
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

interface CompanyProfileData {
  recruiter_id: number;
  user_id: number;
  company_name: string;
  company_details: string | null;
}

interface CompanyProfileResponse {
  success: boolean;
  message?: string;
  profile: CompanyProfileData;
}

@Component({
  selector: 'app-company-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './company-profile.html',
  styleUrl: './company-profile.css'
})
export class CompanyProfile implements OnInit {
  profile: CompanyProfileData = {
    recruiter_id: 0,
    user_id: 0,
    company_name: '',
    company_details: ''
  };

  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

  private apiUrl = 'http://localhost:5000/api/profile/company/me';

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    const token = this.authService.getToken();

    if (!token || this.authService.getRole() !== 'RECRUITER') {
      this.errorMessage = 'Please log in with a recruiter account.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.http.get<CompanyProfileResponse>(this.apiUrl, {
      headers: { Authorization: `Bearer ${token}` }
    }).subscribe({
      next: (response) => {
        this.profile = response.profile;
        this.profile.company_details ??= '';
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Load company profile error:', error);
        this.errorMessage =
          error.error?.message || 'Unable to load company profile.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  saveProfile(): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (!this.profile.company_name.trim()) {
      this.errorMessage = 'Please enter your company name.';
      return;
    }

    const token = this.authService.getToken();

    if (!token) {
      this.errorMessage = 'Your session has expired. Please log in again.';
      return;
    }

    this.saving = true;

    this.http.put<CompanyProfileResponse>(
      this.apiUrl,
      {
        company_name: this.profile.company_name,
        company_details: this.profile.company_details
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    ).subscribe({
      next: (response) => {
        this.profile = response.profile;
        this.profile.company_details ??= '';
        this.successMessage =
          response.message || 'Company profile saved successfully.';
        this.saving = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Save company profile error:', error);
        this.errorMessage =
          error.error?.message || 'Unable to save company profile.';
        this.saving = false;
        this.cdr.detectChanges();
      }
    });
  }
}
