import { Injectable } from '@angular/core';

export interface LoadedVideo {
  video: HTMLVideoElement;
  objectUrl: string;
  durationSec: number;
}

@Injectable({ providedIn: 'root' })
export class FrameExtractorService {
  private readonly maxWidth = 1280; // downscale big frames: less memory, faster OCR
  private canvas = document.createElement('canvas');

  async loadVideo(file: File): Promise<LoadedVideo> {
    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.muted = true;
    video.preload = 'auto';
    video.playsInline = true;
    video.src = objectUrl;

    await new Promise<void>((resolve, reject) => {
      video.onloadeddata = () => resolve();
      video.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('This video format cannot be decoded by your browser. Try MP4 (H.264) or WebM.'));
      };
    });

    return { video, objectUrl, durationSec: video.duration };
  }

  /** Builds the list of timestamps (seconds) to capture. */
  buildTimestamps(durationSec: number, intervalSec: number): number[] {
    const times: number[] = [];
    for (let t = 0; t < durationSec; t += intervalSec) {
      times.push(t);
    }
    return times;
  }

  async captureFrame(video: HTMLVideoElement, timeSec: number): Promise<Blob> {
    await this.seek(video, timeSec);

    const scale = Math.min(1, this.maxWidth / video.videoWidth);
    this.canvas.width = Math.round(video.videoWidth * scale);
    this.canvas.height = Math.round(video.videoHeight * scale);

    const ctx = this.canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context is not available.');
    }
    ctx.drawImage(video, 0, 0, this.canvas.width, this.canvas.height);

    return new Promise<Blob>((resolve, reject) => {
      this.canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('Could not encode frame.'))),
        'image/png'
      );
    });
  }

  private seek(video: HTMLVideoElement, timeSec: number): Promise<void> {
    const target = Math.min(timeSec, Math.max(0, video.duration - 0.05));
    if (Math.abs(video.currentTime - target) < 0.001) {
      return Promise.resolve();
    }
    return new Promise<void>((resolve, reject) => {
      const cleanup = () => {
        video.removeEventListener('seeked', onSeeked);
        video.removeEventListener('error', onError);
      };
      const onSeeked = () => { cleanup(); resolve(); };
      const onError = () => { cleanup(); reject(new Error('Seeking the video failed.')); };
      video.addEventListener('seeked', onSeeked);
      video.addEventListener('error', onError);
      video.currentTime = target;
    });
  }
}
