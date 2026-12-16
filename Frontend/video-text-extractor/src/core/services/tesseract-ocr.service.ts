import { Injectable } from '@angular/core';
import { createWorker, Worker } from 'tesseract.js';
import { OcrResult, OcrService } from './ocr.service';

@Injectable()
export class TesseractOcrService extends OcrService {
  // Tesseract.js already runs OCR inside its own Web Worker, so the UI thread stays free.
  private worker: Worker | null = null;

  async init(language: string): Promise<void> {
    await this.terminate();
    this.worker = await createWorker(language);
  }

  async recognize(frame: Blob): Promise<OcrResult> {
    if (!this.worker) {
      throw new Error('OCR worker not initialised. Call init() first.');
    }
    const { data } = await this.worker.recognize(frame);
    return { text: data.text ?? '', confidence: data.confidence ?? 0 };
  }

  async terminate(): Promise<void> {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
    }
  }
}
