import { NgModule, Optional, SkipSelf } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OcrService } from './services/ocr.service';
import { TesseractOcrService } from './services/tesseract-ocr.service';

@NgModule({
  imports: [CommonModule],
  providers: [
    // Phase 2: replace useClass with ApiOcrService (talks to Express backend)
    { provide: OcrService, useClass: TesseractOcrService },
  ],
})
export class CoreModule {
  constructor(@Optional() @SkipSelf() parent: CoreModule) {
    if (parent) {
      throw new Error('CoreModule is already loaded. Import it only in AppModule.');
    }
  }
}
