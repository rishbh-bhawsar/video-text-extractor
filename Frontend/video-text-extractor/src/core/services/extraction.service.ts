import { Injectable } from '@angular/core';
import { TextSegment } from '../models/job.model';
import { DedupService } from './dedup.service';
import { FrameExtractorService } from './frame-extractor.service';
import { JobStateService } from './job-state.service';
import { OcrService } from './ocr.service';

/** Orchestrates: video -> frames -> OCR -> dedup -> job state. */
@Injectable({ providedIn: 'root' })
export class ExtractionService {
  private cancelled = new Set<string>();

  constructor(
    private jobs: JobStateService,
    private frames: FrameExtractorService,
    private ocr: OcrService,
    private dedup: DedupService
  ) { }

  cancel(jobId: string): void {
    this.cancelled.add(jobId);
  }

  async run(jobId: string): Promise<void> {
    const job = this.jobs.get(jobId);
    if (job.status !== 'idle') {
      return; // already started (e.g. component re-created)
    }

    this.jobs.update(jobId, { status: 'extracting' });
    let objectUrl: string | null = null;

    try {
      const loaded = await this.frames.loadVideo(job.file);
      objectUrl = loaded.objectUrl;

      const times = this.frames.buildTimestamps(loaded.durationSec, job.settings.intervalSec);
      this.jobs.update(jobId, { progress: { current: 0, total: times.length } });

      await this.ocr.init(job.settings.language);

      const raw: TextSegment[] = [];
      for (let i = 0; i < times.length; i++) {
        if (this.cancelled.has(jobId)) {
          this.jobs.update(jobId, { status: 'cancelled' });
          return;
        }
        const blob = await this.frames.captureFrame(loaded.video, times[i]);
        const result = await this.ocr.recognize(blob);
        raw.push({ timestampMs: Math.round(times[i] * 1000), text: result.text, confidence: result.confidence });

        this.jobs.update(jobId, {
          progress: { current: i + 1, total: times.length },
          segments: this.dedup.dedupe(raw),
        });
      }

      this.jobs.update(jobId, { status: 'done', segments: this.dedup.dedupe(raw) });
    } catch (err) {
      this.jobs.update(jobId, {
        status: 'failed',
        error: err instanceof Error ? err.message : 'Unknown error',
      });
    } finally {
      await this.ocr.terminate();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
      this.cancelled.delete(jobId);
    }
  }
}
