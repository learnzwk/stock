const CN_DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

/** Small ordinal helper for stage labels. Values beyond ten fall back to digits. */
export function chineseNumber(value: number): string {
  return Number.isInteger(value) && value >= 0 && value <= 10 ? CN_DIGITS[value] : String(value);
}
