import type { DecoderEngine, DecodeResult } from './types';

/**
 * Ford M-Series Radio Code Decoder
 *
 * Algorithm reverse-engineered from original Ford/Visteon firmware.
 * Uses a 10×10 substitution-permutation lookup table with modular arithmetic.
 *
 * The lookup table is a Latin square (each row/column contains digits 0-9 exactly once),
 * which creates a non-linear transformation of the serial number.
 *
 * Reference implementations:
 * - https://github.com/OlegSmelov/ford-radio-codes
 * - https://github.com/DavidB445/fz_fordradiocodes
 *
 * Serial format: M followed by 6 digits (e.g., M123456)
 * Output: 4-digit unlock code
 */

// 10×10 Latin square lookup table
// Each row and column contains digits 0-9 exactly once
const LOOKUP: number[][] = [
  [9, 5, 3, 4, 8, 7, 2, 6, 1, 0],
  [2, 1, 5, 6, 9, 3, 7, 0, 4, 8],
  [0, 4, 7, 3, 1, 9, 6, 5, 8, 2],
  [5, 6, 4, 1, 2, 8, 0, 9, 3, 7],
  [6, 3, 1, 2, 0, 5, 4, 8, 7, 9],
  [4, 0, 8, 7, 6, 1, 9, 3, 2, 5],
  [7, 8, 0, 5, 3, 2, 1, 4, 9, 6],
  [1, 9, 6, 8, 7, 4, 5, 2, 0, 3],
  [3, 2, 9, 0, 4, 6, 8, 7, 5, 1],
  [8, 7, 2, 9, 5, 0, 3, 1, 6, 4],
];

/**
 * Ford M-Series fixed column indices used for first-round lookup.
 * These are derived from the original Visteon firmware constants.
 */
const COL_INDICES = [5, 3, 8, 2, 1, 6];

/**
 * Column indices for the second-round (xres) computation.
 */
const X_COL_INDICES = [5, 1, 0, 8];

/**
 * Constants added to each xres term to create diffusion.
 */
const X_CONSTANTS = [105, 102, 103, 108];

/**
 * Decode a Ford M-series radio serial number to a 4-digit unlock code.
 *
 * @param serial - Serial number starting with 'M' followed by 6 digits
 * @returns 4-digit unlock code as string
 */
function decodeMSeries(serial: string): string {
  // Strip the 'M' prefix, split into digits, reverse
  const n = serial
    .slice(1)
    .split('')
    .map((s) => parseInt(s, 10))
    .reverse();

  if (n.length !== 6 || n.some(isNaN)) {
    throw new Error('Invalid serial number format');
  }

  // First-round lookups using fixed column indices
  const r: number[] = [];
  for (let i = 0; i < 6; i++) {
    r[i] = LOOKUP[n[i]][COL_INDICES[i]];
  }
  // r6 (index 6) is always lookup[0][9] = 4
  const r6 = LOOKUP[0][9];

  // Intermediate results using the Latin square
  const res1 =
    ((LOOKUP[r[1]][r[0]] + 1) * (LOOKUP[r[5]][r[1]] + 1) +
      (LOOKUP[r[3]][r[2]] + 1) * (LOOKUP[r6][r[4]] + 1) +
      LOOKUP[r[0]][r[3]]) %
    10;

  const res2 =
    ((LOOKUP[r[1]][r[0]] + 1) * (LOOKUP[r[4]][r[3]] + 1) +
      (LOOKUP[r[4]][r[1]] + 1) * (LOOKUP[r6][r[2]] + 1) +
      LOOKUP[r[0]][r[5]]) %
    10;

  const res3 =
    ((LOOKUP[r[1]][r[0]] + 1) * (LOOKUP[r[3]][r[1]] + 1) +
      (LOOKUP[r[2]][r[5]] + 1) * (LOOKUP[r6][r[3]] + 1) +
      LOOKUP[r[0]][r[4]]) %
    10;

  const res4 =
    ((LOOKUP[r[1]][r[0]] + 1) * (LOOKUP[r[5]][r[2]] + 1) +
      (LOOKUP[r[2]][r6] + 1) * (LOOKUP[r[1]][r[4]] + 1) +
      LOOKUP[r[3]][r[0]]) %
    10;

  // Second-round: diffusion layer
  const xres: number[] = [
    (LOOKUP[res1][X_COL_INDICES[0]] + 1) * (LOOKUP[res2][X_COL_INDICES[1]] + 1) + X_CONSTANTS[0],
    (LOOKUP[res2][X_COL_INDICES[1]] + 1) * (LOOKUP[res4][X_COL_INDICES[2]] + 1) + X_CONSTANTS[1],
    (LOOKUP[res1][X_COL_INDICES[0]] + 1) * (LOOKUP[res3][X_COL_INDICES[3]] + 1) + X_CONSTANTS[2],
    (LOOKUP[res3][X_COL_INDICES[3]] + 1) * (LOOKUP[res4][X_COL_INDICES[2]] + 1) + X_CONSTANTS[3],
  ];

  // Extract tens and units digits from each xres value
  const tens = xres.map((v) => Math.floor(v / 10) % 10);
  const units = xres.map((v) => v % 10);

  // Final code: combine with r[0] (the first lookup value) as a final mixing step
  const codeDigits = [
    (tens[3] + units[3] + r[0]) % 10,
    (tens[2] + units[2] + r[0]) % 10,
    (tens[1] + units[1] + r[0]) % 10,
    (tens[0] + units[0] + r[0]) % 10,
  ];

  return codeDigits.join('');
}

export const mSeriesDecoder: DecoderEngine = {
  name: 'Ford M-Series',
  description:
    '6-digit serial starting with M. Used in Ford Focus, Fiesta, Mondeo, Transit (2000-2010). Fully algorithmic — all decoding happens locally in your browser.',
  type: 'm',
  serialPattern: /^M\d{6}$/i,
  serialMaxLen: 7,

  decode(serial: string): DecodeResult {
    const normalizedSerial = serial.toUpperCase().trim();

    if (!this.serialPattern.test(normalizedSerial)) {
      return {
        code: null,
        confidence: 0,
        source: 'error',
        error: 'Invalid format. Serial must start with "M" followed by exactly 6 digits (e.g., M123456).',
        radioType: 'm',
        serial: normalizedSerial,
      };
    }

    try {
      const code = decodeMSeries(normalizedSerial);
      return {
        code,
        confidence: 1.0,
        source: 'algorithm',
        radioType: 'm',
        serial: normalizedSerial,
      };
    } catch (err) {
      return {
        code: null,
        confidence: 0,
        source: 'error',
        error: err instanceof Error ? err.message : 'Unknown decoding error',
        radioType: 'm',
        serial: normalizedSerial,
      };
    }
  },
};