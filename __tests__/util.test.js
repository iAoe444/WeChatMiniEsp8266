const { formatTime } = require('../utils/util');

describe('utils/util.js', () => {
  describe('formatTime', () => {
    it('should format a date with zero-padded single-digit values', () => {
      const date = new Date(2024, 0, 5, 3, 7, 9); // Jan 5, 2024 03:07:09
      expect(formatTime(date)).toBe('2024/01/05 03:07:09');
    });

    it('should format a date with double-digit values without extra padding', () => {
      const date = new Date(2024, 10, 15, 14, 30, 45); // Nov 15, 2024 14:30:45
      expect(formatTime(date)).toBe('2024/11/15 14:30:45');
    });

    it('should handle midnight (00:00:00)', () => {
      const date = new Date(2024, 5, 20, 0, 0, 0); // Jun 20, 2024 00:00:00
      expect(formatTime(date)).toBe('2024/06/20 00:00:00');
    });

    it('should handle end of day (23:59:59)', () => {
      const date = new Date(2024, 11, 31, 23, 59, 59); // Dec 31, 2024 23:59:59
      expect(formatTime(date)).toBe('2024/12/31 23:59:59');
    });

    it('should handle the first day of the year', () => {
      const date = new Date(2024, 0, 1, 0, 0, 0); // Jan 1, 2024 00:00:00
      expect(formatTime(date)).toBe('2024/01/01 00:00:00');
    });

    it('should handle month boundary (month is 0-indexed in JS)', () => {
      const date = new Date(2024, 8, 9, 8, 5, 1); // Sep 9, 2024 08:05:01
      expect(formatTime(date)).toBe('2024/09/09 08:05:01');
    });

    it('should format a date in a leap year correctly', () => {
      const date = new Date(2024, 1, 29, 12, 0, 0); // Feb 29, 2024 12:00:00
      expect(formatTime(date)).toBe('2024/02/29 12:00:00');
    });

    it('should return the correct format string pattern', () => {
      const date = new Date(2020, 6, 4, 16, 22, 33);
      const result = formatTime(date);
      expect(result).toMatch(/^\d{4}\/\d{2}\/\d{2} \d{2}:\d{2}:\d{2}$/);
    });
  });
});
