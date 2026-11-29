import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import {
  ProfileService,
  JobSeekerProfile
} from '../../services/profile';

import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink
  ],
  templateUrl: './seeker-profile.html',
  styleUrl: './seeker-profile.css'
})
export class SeekerProfile implements OnInit {

  profile: JobSeekerProfile = {
    user_id: 0,
    name: '',
    email: '',
    profile_id: 0,
    education: '',
    skills: '',
    experience: '',
    phone: '',
    address: '',
    resume: ''
  };

  loading = true;
  saving = false;

  successMessage = '';
  errorMessage = '';

  constructor(
    private profileService: ProfileService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
  const user = this.authService.getCurrentUser();
  console.log('Logged in user:', user);
  if (!user) {
    this.errorMessage = 'User information not found.';
    this.loading = false;
    return;
  }
  console.log('User ID:', user.user_id);
  this.loadProfile(user.user_id);
}

  loadProfile(userId: number): void {

    this.profileService.getProfile(userId)
      .subscribe({
        next: (response) => { 
          console.log('Profile API response:', response);
          if (response.success) {
            this.profile = response.profile;
            console.log('Profile assigned:', this.profile);
          } 
          this.loading = false;
        },

        error: (error) => {

          console.error(
            'Profile loading error:',
            error
          );

          this.errorMessage =
            'Unable to load your profile.';

          this.loading = false;
        }
      });
  }

  saveProfile(): void {

  this.successMessage = '';
  this.errorMessage = '';
  this.saving = true;

  const profileData = {
    education: this.profile.education || '',
    skills: this.profile.skills || '',
    experience: this.profile.experience || '',
    phone: this.profile.phone || '',
    address: this.profile.address || '',
    resume: this.profile.resume || ''
  };

  console.log('Sending profile:', profileData);

  this.profileService
    .updateProfile(this.profile.user_id, profileData)
    .subscribe({

      next: (response) => {

        console.log('SUCCESS RESPONSE:', response);

        if (response.success) {

          this.profile = response.profile;

          this.successMessage =
            'Profile updated successfully.';

        }

        this.saving = false;

        this.cdr.detectChanges();

      },

      error: (error) => {

        console.error(
          'PROFILE UPDATE ERROR:',
          error
        );

        this.saving = false;

        this.errorMessage =
          error?.error?.message ||
          'Unable to update your profile.';

        this.cdr.detectChanges();
      }

    });
}
}