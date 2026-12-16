import { Component, ElementRef, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { Observable, combineLatest, map, startWith } from 'rxjs';
import { ExtractionJob, TextSegment } from '@core/models/job.model';
import { ExportService } from '@core/services/export.service';
import { JobStateService } from '@core/services/job-state.service';

interface ResultVm {
  job: ExtractionJob;
  visible: TextSegment[];
}

@Component({
  selector: 'app-result-page',
  standalone: false,
  templateUrl: './result-page.component.html',
  styleUrls: ['./result-page.component.scss'],
})
export class ResultPageComponent implements OnInit, OnDestroy {
  @Input() jobId!: string;
  @ViewChild('player') player?: ElementRef<HTMLVideoElement>;

  vm$!: Observable<ResultVm>;
  videoUrl!: SafeUrl;
  search = new FormControl('', { nonNullable: true });
  copied = false;

  private objectUrl = '';

  constructor(
    private jobs: JobStateService,
    private exporter: ExportService,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    const job = this.jobs.get(this.jobId);
    this.objectUrl = URL.createObjectURL(job.file);
    this.videoUrl = this.sanitizer.bypassSecurityTrustUrl(this.objectUrl);

    this.vm$ = combineLatest([
      this.jobs.select(this.jobId),
      this.search.valueChanges.pipe(startWith('')),
    ]).pipe(
      map(([j, q]) => {
        const query = q.trim().toLowerCase();
        const visible = query ? j.segments.filter((s) => s.text.toLowerCase().includes(query)) : j.segments;
        return { job: j, visible };
      })
    );
  }

  seek(segment: TextSegment): void {
    const video = this.player?.nativeElement;
    if (video) {
      video.currentTime = segment.timestampMs / 1000;
      void video.play();
    }
  }

  download(job: ExtractionJob, format: 'txt' | 'srt' | 'json'): void {
    const base = job.fileName.replace(/\.[^.]+$/, '');
    switch (format) {
      case 'txt':
        this.exporter.download(`${base}.txt`, this.exporter.toTxt(job.segments), 'text/plain');
        break;
      case 'srt':
        this.exporter.download(
          `${base}.srt`,
          this.exporter.toSrt(job.segments, job.settings.intervalSec),
          'application/x-subrip'
        );
        break;
      case 'json':
        this.exporter.download(`${base}.json`, this.exporter.toJson(job.segments), 'application/json');
        break;
    }
  }

  async copy(job: ExtractionJob): Promise<void> {
    await navigator.clipboard.writeText(this.exporter.toTxt(job.segments));
    this.copied = true;
    setTimeout(() => (this.copied = false), 1500);
  }

  ngOnDestroy(): void {
    URL.revokeObjectURL(this.objectUrl);
  }
}
