# Video Text Extractor

A client-side Angular web application that extracts on-screen text from video files directly in the browser using HTML5 Canvas frame sampling and [Tesseract.js](https://github.com/naptha/tesseract.js) OCR.

## Features

- **Video Upload & Configuration (`/upload`)**
  - Drag-and-drop or file picker video selection (max `500 MB`, MP4/WebM recommended) with in-browser video preview.
  - Configurable frame capture interval (`1`–`60` seconds, default `2s`) with estimated frame count.
  - OCR language selection: English (`eng`), Hindi (`hin`), and English + Hindi (`eng+hin`).
- **Frame Extraction & OCR Processing (`/process/:jobId`)**
  - Samples video frames via `<video>` + `<canvas>` (downscaled up to `1280px` width) and runs OCR in a Tesseract.js Web Worker.
  - Deduplicates consecutive frames containing similar text (`DedupService`, Jaccard word similarity + minimum confidence filtering) while keeping the earliest timestamp and highest-confidence result.
  - Live progress bar and cancellation support.
- **Results, Search & Export (`/result/:jobId`)**
  - Synchronized video playback — click any extracted text block to seek the video to that timestamp.
  - Real-time text search across extracted segments.
  - Copy extracted text to clipboard or export as `.txt`, `.srt`, or `.json`.

## Tech Stack

- **Framework:** Angular 22 (NgModule architecture with lazy-loaded feature modules)
- **OCR Engine:** `tesseract.js` v7 (WebAssembly + Web Worker)
- **Reactive State:** RxJS `BehaviorSubject` (`JobStateService`)
- **Styling:** SCSS
- **Language:** TypeScript 6
- **Testing:** Vitest + jsdom

## Project Structure

```text
src/
├── app/
│   ├── app-routing.module.ts      # Root routes (/upload, /process, /result) with bindToComponentInputs
│   ├── app.module.ts              # Root NgModule importing CoreModule & SharedModule
│   └── app.ts / app.html / app.scss
├── core/
│   ├── guards/
│   │   └── job-exists.guard.ts    # Redirects to /upload if jobId is missing from JobStateService
│   ├── models/
│   │   └── job.model.ts           # ExtractionJob, ExtractionSettings, TextSegment, JobStatus
│   ├── services/
│   │   ├── dedup.service.ts       # Normalizes OCR output & merges adjacent duplicate text segments
│   │   ├── export.service.ts      # Formats and downloads .txt, .srt, and .json exports
│   │   ├── extraction.service.ts  # Pipeline orchestrator: video -> frames -> OCR -> dedup -> state
│   │   ├── frame-extractor.service.ts # Captures video frames at intervals using HTML5 Canvas
│   │   ├── job-state.service.ts   # In-memory reactive store for extraction jobs
│   │   ├── ocr.service.ts         # Abstract OCR service token/contract
│   │   └── tesseract-ocr.service.ts # Tesseract.js worker implementation of OcrService
│   └── core.module.ts             # Singleton core module providing OcrService -> TesseractOcrService
├── shared/
│   ├── components/
│   │   └── progress-bar/          # Reusable progress bar component
│   ├── pipes/
│   │   └── timestamp.pipe.ts      # Formats milliseconds as MM:SS or H:MM:SS
│   └── shared.module.ts
└── features/
    ├── upload/                    # UploadModule, UploadRoutingModule, UploadPageComponent
    ├── process/                   # ProcessModule, ProcessRoutingModule, ProcessPageComponent
    └── result/                    # ResultModule, ResultRoutingModule, ResultPageComponent
```

Path aliases configured in `tsconfig.json`:
- `@core/*` → `./src/core/*`
- `@shared/*` → `./src/shared/*`
- `@features/*` → `./src/features/*`

## Getting Started

### Prerequisites

- Node.js (v22+) and npm (v10+)

### Installation

```bash
npm install
```

> **Note:** `.npmrc` sets `legacy-peer-deps=true` to ensure clean dependency resolution during `npm install`.

### Development Server

```bash
npm start
```

Open `http://localhost:4200/` in your browser. The app redirects `/` to `/upload` and reloads automatically on source changes.

### Build

```bash
npm run build
```

Compiles the application for production into `dist/video-text-extractor/`.

For continuous development builds:

```bash
npm run watch
```

### Unit Tests

```bash
npm test
```

Runs unit tests using Vitest (`@angular/build:unit-test`).
