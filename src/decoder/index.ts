export { mSeriesDecoder } from './m-series';
export { vSeriesDecoder } from './v-series';
export {
  lookupVDatabase,
  submitToDatabase,
  getAllDatabaseEntries,
  getDatabaseStats,
} from './v-series-db';

export {
  lookupMSerial,
  verifyMCode,
  getMSeriesStats,
  loadMSeriesEntries,
  parseMSeriesData,
} from './m-series-db';
export type { DecodeResult, DecoderEngine, RadioType, VDatabaseEntry } from './types';

import type { DecoderEngine, DecodeResult } from './types';
import { mSeriesDecoder } from './m-series';
import { vSeriesDecoder } from './v-series';

/**
 * All supported decoder engines.
 */
export const decoders: DecoderEngine[] = [mSeriesDecoder, vSeriesDecoder];

/**
 * Detect radio type from serial number.
 */
export function detectRadioType(serial: string): 'm' | 'v' | null {
  const s = serial.toUpperCase().trim();
  if (/^M\d{6}$/.test(s)) return 'm';
  if (/^V\d{6}$/.test(s)) return 'v';
  return null;
}

/**
 * Get the appropriate decoder for a serial number.
 */
export function getDecoder(serial: string): DecoderEngine | null {
  const type = detectRadioType(serial);
  if (!type) return null;
  return decoders.find((d) => d.type === type) ?? null;
}

/**
 * Decode a Ford radio serial number.
 * Automatically detects the radio type and applies the correct decoder.
 */
export function decode(serial: string): DecodeResult {
  const decoder = getDecoder(serial);
  if (!decoder) {
    return {
      code: null,
      confidence: 0,
      source: 'error',
      error: 'Unrecognized serial format. Please enter an M-series (M123456) or V-series (V654321) serial.',
      radioType: 'm',
      serial: serial.trim(),
    };
  }
  return decoder.decode(serial);
}

/**
 * Validate a serial number format.
 */
export function validateSerial(serial: string): { valid: boolean; error?: string; type?: 'm' | 'v' } {
  const s = serial.toUpperCase().trim();

  if (s.length === 0) {
    return { valid: false, error: 'Please enter a serial number.' };
  }

  if (s.length > 7) {
    return { valid: false, error: 'Serial number is too long.' };
  }

  if (!/^[MV]\d{6}$/.test(s)) {
    if (!/^[MV]/.test(s)) {
      return { valid: false, error: 'Serial must start with "M" or "V".' };
    }
    return {
      valid: false,
      error: `Invalid format. Expected "${s[0]}" followed by exactly 6 digits.`,
    };
  }

  return { valid: true, type: s[0].toLowerCase() as 'm' | 'v' };
}