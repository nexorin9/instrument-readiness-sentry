/**
 * 消毒过期检测规则 - 单元测试
 * 业务语义：消毒后7天内可用（7×24小时，而非日历日边界）
 */

import {
  isExpired,
  getExpirationDate,
  getDaysUntilExpiry,
  getExpirationStatus,
  MAX_DISINFECT_DAYS
} from '../src/ts/rules/expiration_rules';

describe('Expiration Rules', () => {
  describe('MAX_DISINFECT_DAYS', () => {
    it('should be 7 days', () => {
      expect(MAX_DISINFECT_DAYS).toBe(7);
    });
  });

  describe('getExpirationDate', () => {
    it('should return date 7 days after disinfection (7x24 hours)', () => {
      const disinfectedAt = new Date('2026-05-10T08:00:00Z');
      const expirationDate = getExpirationDate(disinfectedAt);
      // 7 days later at same time: 2026-05-17T08:00:00Z = 1779004800000
      expect(expirationDate.getTime()).toBe(1779004800000);
    });

    it('should preserve the time component (in UTC)', () => {
      // Date stored as UTC timestamp
      const disinfectedAt = new Date('2026-05-10T15:30:45Z');
      const expirationDate = getExpirationDate(disinfectedAt);
      // Timestamp 7 days later: 1778427045000 + 7*24*60*60*1000 = 1779031845000
      expect(expirationDate.getTime()).toBe(1779031845000);
    });
  });

  describe('isExpired', () => {
    it('should return false when not expired (within 7 days)', () => {
      const disinfectedAt = new Date('2026-05-10T08:00:00Z');
      const referenceDate = new Date('2026-05-15T12:00:00Z'); // 5 days 4 hours later
      expect(isExpired(disinfectedAt, referenceDate)).toBe(false);
    });

    it('should return false on day 6 (May 16 at 08:00)', () => {
      const disinfectedAt = new Date('2026-05-10T08:00:00Z');
      const referenceDate = new Date('2026-05-16T08:00:00Z'); // exactly 6 days later
      expect(isExpired(disinfectedAt, referenceDate)).toBe(false);
    });

    it('should return true when expired (day 8)', () => {
      const disinfectedAt = new Date('2026-05-10T08:00:00Z');
      const referenceDate = new Date('2026-05-18T08:00:00Z'); // 8 days later, just past expiration
      expect(isExpired(disinfectedAt, referenceDate)).toBe(true);
    });

    it('should return false today if disinfected today', () => {
      const disinfectedAt = new Date('2026-05-16T08:00:00Z');
      const referenceDate = new Date('2026-05-16T12:00:00Z');
      expect(isExpired(disinfectedAt, referenceDate)).toBe(false);
    });

    it('should return true when 8 days have passed', () => {
      const disinfectedAt = new Date('2026-05-01T08:00:00Z');
      const referenceDate = new Date('2026-05-16T12:00:00Z'); // 15 days 4 hours later
      expect(isExpired(disinfectedAt, referenceDate)).toBe(true);
    });
  });

  describe('getDaysUntilExpiry', () => {
    it('should return 1 day when 1 full day left', () => {
      const disinfectedAt = new Date('2026-05-10T08:00:00Z');
      const referenceDate = new Date('2026-05-16T08:00:00Z'); // 6 days later = 1 day before expiry
      expect(getDaysUntilExpiry(disinfectedAt, referenceDate)).toBe(1);
    });

    it('should return 0 on expiration day', () => {
      const disinfectedAt = new Date('2026-05-10T08:00:00Z');
      const referenceDate = new Date('2026-05-17T08:00:00Z'); // exactly 7 days later
      expect(getDaysUntilExpiry(disinfectedAt, referenceDate)).toBe(0);
    });

    it('should return negative days when expired', () => {
      const disinfectedAt = new Date('2026-05-10T08:00:00Z');
      const referenceDate = new Date('2026-05-20T08:00:00Z'); // 10 days later
      expect(getDaysUntilExpiry(disinfectedAt, referenceDate)).toBe(-3);
    });
  });

  describe('getExpirationStatus', () => {
    it('should return "已过期 X 天" when expired', () => {
      const disinfectedAt = new Date('2026-05-10T08:00:00Z');
      const referenceDate = new Date('2026-05-20T08:00:00Z'); // 10 days later = 3 days expired
      expect(getExpirationStatus(disinfectedAt, referenceDate)).toBe('已过期 3 天');
    });

    it('should return "今天过期" when expires at current moment', () => {
      const disinfectedAt = new Date('2026-05-09T08:00:00Z');
      const referenceDate = new Date('2026-05-16T08:00:00Z'); // exactly 7 days later
      expect(getExpirationStatus(disinfectedAt, referenceDate)).toBe('今天过期');
    });

    it('should return "即将过期（剩余 X 天）" when 1 day left', () => {
      const disinfectedAt = new Date('2026-05-10T08:00:00Z');
      const referenceDate = new Date('2026-05-16T08:00:00Z'); // 6 days later = 1 day left
      expect(getExpirationStatus(disinfectedAt, referenceDate)).toBe('即将过期（剩余 1 天）');
    });

    it('should return "距过期还有 X 天" when more than 2 days left', () => {
      const disinfectedAt = new Date('2026-05-10T08:00:00Z');
      const referenceDate = new Date('2026-05-12T08:00:00Z'); // 2 days later = 5 days left
      expect(getExpirationStatus(disinfectedAt, referenceDate)).toBe('距过期还有 5 天');
    });
  });
});