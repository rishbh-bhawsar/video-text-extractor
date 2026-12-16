import { Injectable } from '@angular/core';
import { TextSegment } from '../models/job.model';

@Injectable({ providedIn: 'root' })
export class ExportService {
  formatTime(ms: number, withMillis = false): string {
    const totalSec = Math.floor(ms / 1000);
    const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
    const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
    const s = String(totalSec % 60).padStart(2, '0');
    const base = `${h}:${m}:${s}`;
    return withMillis ? `${base},${String(ms % 1000).padStart(3, '0')}` : base;
  }

  toTxt(segments: TextSegment[], withTimestamps = true): string {
    return segments
      .map((s) => (withTimestamps ? `[${this.formatTime(s.timestampMs)}]\n${s.text}` : s.text))
      .join('\n\n');
  }

  toSrt(segments: TextSegment[], intervalSec: number): string {
    return segments
      .map((s, i) => {
        const next = segments[i + 1];
        const end = next ? next.timestampMs : s.timestampMs + intervalSec * 1000;
        return `${i + 1}\n${this.formatTime(s.timestampMs, true)} --> ${this.formatTime(end, true)}\n${s.text}`;
      })
      .join('\n\n');
  }

  toJson(segments: TextSegment[]): string {
    return JSON.stringify(segments, null, 2);
  }

  download(fileName: string, content: string, mime: string): void {
    const blob = new Blob([content], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  }
}
