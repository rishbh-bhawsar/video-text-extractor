import { Component, OnDestroy } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { JobStateService } from '@core/services/job-state.service';

const MAX_SIZE_MB = 2048;

@Component({
  selector: 'app-upload-page',
  standalone: false,
  templateUrl: './upload-page.component.html',
  styleUrls: ['./upload-page.component.scss'],
})
export class UploadPageComponent implements OnDestroy {
  readonly maxSizeMb = MAX_SIZE_MB;
  readonly languages = [
    { value: 'eng', label: 'English' },
    { value: 'hin', label: 'Hindi' },
    { value: 'eng+hin', label: 'English + Hindi' },
  ];

  file: File | null = null;
  previewUrl: SafeUrl | null = null;
  durationSec = 0;
  error = '';
  dragging = false;

  private objectUrl: string | null = null;

  form;

  constructor(
    private fb: FormBuilder,
    private jobs: JobStateService,
    private router: Router,
    private sanitizer: DomSanitizer
  ) {
    this.form = this.fb.nonNullable.group({
      intervalSec: [2, [Validators.required, Validators.min(1), Validators.max(60)]],
      language: ['eng', Validators.required],
    });
  }

  get estimatedFrames(): number {
    const interval = this.form.controls.intervalSec.value;
    return this.durationSec > 0 && interval > 0 ? Math.ceil(this.durationSec / interval) : 0;
  }

  onFileInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.setFile(input.files[0]);
    }
    input.value = ''; // allow re-selecting the same file
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragging = true;
  }

  onDragLeave(): void {
    this.dragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging = false;
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      this.setFile(file);
    }
  }

  onMetadata(event: Event): void {
    this.durationSec = (event.target as HTMLVideoElement).duration;
  }

  onVideoError(): void {
    this.error = 'Your browser cannot play this video. Try MP4 (H.264) or WebM.';
    this.durationSec = 0;
  }

  clear(): void {
    this.releaseUrl();
    this.file = null;
    this.previewUrl = null;
    this.durationSec = 0;
    this.error = '';
  }

  start(): void {
    if (!this.file || this.form.invalid || !this.durationSec) {
      return;
    }
    const id = crypto.randomUUID();
    this.jobs.create({
      id,
      fileName: this.file.name,
      file: this.file,
      durationSec: this.durationSec,
      settings: this.form.getRawValue(),
      status: 'idle',
      progress: { current: 0, total: 0 },
      segments: [],
    });
    this.router.navigate(['/process', id]);
  }

  ngOnDestroy(): void {
    this.releaseUrl();
  }

  private setFile(file: File): void {
    this.clear();
    if (!file.type.startsWith('video/')) {
      this.error = 'Please choose a video file.';
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      this.error = `File is too large. Maximum size is ${MAX_SIZE_MB} MB.`;
      return;
    }
    this.file = file;
    this.objectUrl = URL.createObjectURL(file);
    this.previewUrl = this.sanitizer.bypassSecurityTrustUrl(this.objectUrl);
  }

  private releaseUrl(): void {
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
  }
}
