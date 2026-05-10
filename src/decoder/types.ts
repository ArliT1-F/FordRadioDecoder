export type RadioType = 'm' | 'v';

export interface DecodeResult {
  code: string | null;
  confidence: number;
  source: 'algorithm' | 'database' | 'community' | 'error';
  error?: string;
  radioType: RadioType;
  serial: string;
}

export interface VDatabaseEntry {
  serial: string;
  code: string;
  confidence: number;
  source: 'verified' | 'community' | 'unverified';
  submittedBy?: string;
  timestamp?: number;
}

export interface DecoderEngine {
  name: string;
  description: string;
  type: RadioType;
  serialPattern: RegExp;
  serialMaxLen: number;
  decode: (serial: string) => DecodeResult;
}