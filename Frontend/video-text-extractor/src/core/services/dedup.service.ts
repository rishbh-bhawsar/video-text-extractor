import { Injectable } from '@angular/core';
import { TextSegment } from '../models/job.model';

@Injectable({ providedIn: 'root' })
export class DedupService {
  /**
   * Cleans OCR output and merges consecutive frames that show (almost) the same text.
   * Keeps the FIRST timestamp and the best-confidence version of the text.
   */
  dedupe(raw: TextSegment[], opts = { similarity: 0.8, minChars: 3, minConfidence: 40 }): TextSegment[] {
    const cleaned = raw
      .map((s) => ({ ...s, text: this.normalize(s.text) }))
      .filter((s) => s.text.length >= opts.minChars && s.confidence >= opts.minConfidence);

    const result: TextSegment[] = [];
    for (const seg of cleaned) {
      const last = result[result.length - 1];
      if (last && this.similarity(last.text, seg.text) >= opts.similarity) {
        if (seg.confidence > last.confidence) {
          last.text = seg.text;
          last.confidence = seg.confidence;
        }
      } else {
        result.push({ ...seg });
      }
    }
    return result;
  }

  private normalize(text: string): string {
    return text
      .split('\n')
      .map((line) => line.replace(/\s+/g, ' ').trim())
      .filter((line) => line.length > 0)
      .join('\n');
  }

  /** Jaccard similarity on word sets: 1 = same words, 0 = nothing in common. */
  private similarity(a: string, b: string): number {
    const wa = new Set(a.toLowerCase().split(/\s+/));
    const wb = new Set(b.toLowerCase().split(/\s+/));
    let common = 0;
    wa.forEach((w) => { if (wb.has(w)) { common++; } });
    const union = wa.size + wb.size - common;
    return union === 0 ? 1 : common / union;
  }
}
