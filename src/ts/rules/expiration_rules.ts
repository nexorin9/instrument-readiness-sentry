/**
 * 消毒过期检测规则
 * 外科器械包就绪度预检系统
 */

/**
 * 消毒后最大可用天数（可配置）
 */
export const MAX_DISINFECT_DAYS = 7;

/**
 * 检测器械包消毒是否过期
 * @param disinfectedAt 消毒日期时间
 * @param referenceDate 参考日期（通常为当前时间或手术时间）
 * @returns 是否已过期
 */
export function isExpired(disinfectedAt: Date, referenceDate: Date): boolean {
  const expirationDate = getExpirationDate(disinfectedAt);
  return referenceDate >= expirationDate;
}

/**
 * 计算过期日期
 * @param disinfectedAt 消毒日期时间
 * @returns 过期日期（消毒日期 + MAX_DISINFECT_DAYS，保留原时间）
 */
export function getExpirationDate(disinfectedAt: Date): Date {
  const expirationDate = new Date(disinfectedAt.getTime() + MAX_DISINFECT_DAYS * 24 * 60 * 60 * 1000);
  return expirationDate;
}

/**
 * 计算距离过期的天数（可为负数，表示已过期）
 * @param disinfectedAt 消毒日期时间
 * @param referenceDate 参考日期
 * @returns 距离过期的天数
 */
export function getDaysUntilExpiry(disinfectedAt: Date, referenceDate: Date): number {
  const expirationDate = getExpirationDate(disinfectedAt);
  const diffTime = expirationDate.getTime() - referenceDate.getTime();
  // Use floor to get whole days remaining (avoid ceil edge case for near-expiration)
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

/**
 * 获取过期状态描述
 * @param disinfectedAt 消毒日期时间
 * @param referenceDate 参考日期
 * @returns 过期状态描述字符串
 */
export function getExpirationStatus(disinfectedAt: Date, referenceDate: Date): string {
  const daysUntil = getDaysUntilExpiry(disinfectedAt, referenceDate);

  if (daysUntil < 0) {
    return `已过期 ${Math.abs(daysUntil)} 天`;
  } else if (daysUntil === 0) {
    return '今天过期';
  } else if (daysUntil <= 2) {
    return `即将过期（剩余 ${daysUntil} 天）`;
  } else {
    return `距过期还有 ${daysUntil} 天`;
  }
}