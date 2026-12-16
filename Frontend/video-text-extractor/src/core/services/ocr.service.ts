export interface OcrResult {
  text: string;
  confidence: number;
}

/**
 * Abstract class = DI token + contract.
 * Phase 1: TesseractOcrService (browser). Phase 2: ApiOcrService (Express backend).
 */
export abstract class OcrService {
  abstract init(language: string): Promise<void>;
  abstract recognize(frame: Blob): Promise<OcrResult>;
  abstract terminate(): Promise<void>;
}
