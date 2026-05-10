import type { DecoderEngine, DecodeResult } from './types';
import { lookupVDatabase } from './v-series-db';

/**
 * Ford V-Series Radio Code Decoder
 *
 * V-series radios (used in Ford 6000CD, Sony audio units from ~2005+)
 * use a proprietary decoding algorithm that is fundamentally different
 * from M-series. Unlike M-series which has a fully reversed algorithm,
 * V-series requires access to the Ford factory code database.
 *
 * Architecture:
 * - **Primary**: Community-sourced database lookup with confidence scoring
 * - **Fallback**: Clearly communicate when a code is not yet in the database
 * - **Verification**: User feedback (correct/wrong) adjusts confidence scores
 *
 * The database is seeded with:
 * - User-reported verified codes (e.g., V014965 -> 6344)
 * - Community forum contributions (freefordradiocode.co.uk)
 * - Publicly shared code/serial pairs from various sources
 *
 * Serial format: V followed by 6 digits (e.g., V654321)
 * Output: 4-digit unlock code
 *
 * Note: If someone has successfully reversed the V-series algorithm,
 * please contribute it! Until then, this database-driven approach
 * is the most reliable method available openly.
 */

export const vSeriesDecoder: DecoderEngine = {
  name: 'Ford V-Series',
  description:
    '6-digit serial starting with V. Used in Ford 6000CD, Sony audio systems (2005+). Community-sourced database with confidence scoring.',
  type: 'v',
  serialPattern: /^V\d{6}$/i,
  serialMaxLen: 7,

  decode(serial: string): DecodeResult {
    const normalizedSerial = serial.toUpperCase().trim();

    if (!this.serialPattern.test(normalizedSerial)) {
      return {
        code: null,
        confidence: 0,
        source: 'error',
        error: 'Invalid format. Serial must start with "V" followed by exactly 6 digits (e.g., V654321).',
        radioType: 'v',
        serial: normalizedSerial,
      };
    }

    // Database lookup
    const dbEntry = lookupVDatabase(normalizedSerial);
    if (dbEntry) {
      return {
        code: dbEntry.code,
        confidence: dbEntry.confidence,
        source: dbEntry.source === 'verified' ? 'database' : 'community',
        radioType: 'v',
        serial: normalizedSerial,
      };
    }

    // Not found in database
    return {
      code: null,
      confidence: 0,
      source: 'error',
      error:
        'This V-series code is not yet in our community database. Ford V-series radios use a proprietary algorithm that requires access to the factory database. ' +
        'Please consider: (1) Checking back later as our database grows from user contributions, ' +
        '(2) If you know the code for ' + normalizedSerial + ', please submit it using the "Community Code Database" section below to help others.',
      radioType: 'v',
      serial: normalizedSerial,
    };
  },
};