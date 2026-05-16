/**
 * 器械包状态机 — 生命周期状态转换
 * 外科器械包就绪度预检系统
 */

import { PackStatus } from './types';

/**
 * 状态转换规则映射表
 * 定义每个状态的合法后续状态
 */
const TRANSITIONS: Record<PackStatus, PackStatus[]> = {
  [PackStatus.DISINFECTING]: [PackStatus.DISINFECTED, PackStatus.EXPIRED],
  [PackStatus.DISINFECTED]: [PackStatus.DELIVERING, PackStatus.EXPIRED, PackStatus.ARRIVED_AT_OR],
  [PackStatus.DELIVERING]: [PackStatus.ARRIVED_AT_OR, PackStatus.EXPIRED],
  [PackStatus.ARRIVED_AT_OR]: [PackStatus.IN_USE, PackStatus.EXPIRED],
  [PackStatus.IN_USE]: [PackStatus.RECYCLED],
  [PackStatus.RECYCLED]: [PackStatus.DISINFECTING],
  [PackStatus.EXPIRED]: [] // 终态，不可转换
};

/**
 * 状态中文标签映射
 */
const STATUS_LABELS: Record<PackStatus, string> = {
  [PackStatus.DISINFECTING]: '消毒中',
  [PackStatus.DISINFECTED]: '已消毒',
  [PackStatus.DELIVERING]: '配送中',
  [PackStatus.ARRIVED_AT_OR]: '已到手术室',
  [PackStatus.IN_USE]: '已使用',
  [PackStatus.RECYCLED]: '回收中',
  [PackStatus.EXPIRED]: '已过期'
};

/**
 * 状态ANSI颜色码（chalk格式）
 */
const STATUS_COLORS: Record<PackStatus, string> = {
  [PackStatus.DISINFECTING]: 'yellow',
  [PackStatus.DISINFECTED]: 'cyan',
  [PackStatus.DELIVERING]: 'blue',
  [PackStatus.ARRIVED_AT_OR]: 'green',
  [PackStatus.IN_USE]: 'magenta',
  [PackStatus.RECYCLED]: 'gray',
  [PackStatus.EXPIRED]: 'red'
};

/**
 * 获取指定状态的合法后续状态列表
 * @param status 当前状态
 * @returns 合法的后续状态数组
 */
export function validTransitions(status: PackStatus): PackStatus[] {
  return TRANSITIONS[status] || [];
}

/**
 * 判断状态转换是否合法
 * @param current 当前状态
 * @param next 目标状态
 * @returns 是否可以转换
 */
export function canTransition(current: PackStatus, next: PackStatus): boolean {
  const allowed = TRANSITIONS[current];
  if (!allowed) return false;
  return allowed.includes(next);
}

/**
 * 获取状态的中文标签
 * @param status 状态枚举值
 * @returns 中文标签
 */
export function getStatusLabel(status: PackStatus): string {
  return STATUS_LABELS[status] || '未知状态';
}

/**
 * 获取状态的chalk颜色名
 * @param status 状态枚举值
 * @returns chalk颜色名
 */
export function getStatusColor(status: PackStatus): string {
  return STATUS_COLORS[status] || 'white';
}

/**
 * 获取状态的颜色描述（用于日志）
 * @param status 状态枚举值
 * @returns 颜色描述
 */
export function getStatusColorDescription(status: PackStatus): string {
  const color = STATUS_COLORS[status];
  const label = STATUS_LABELS[status];
  return `${label}(${color})`;
}

/**
 * 验证状态是否为终态（不可转换）
 * @param status 状态
 * @returns 是否为终态
 */
export function isTerminalStatus(status: PackStatus): boolean {
  return status === PackStatus.EXPIRED;
}

/**
 * 获取所有状态
 * @returns 所有状态枚举值数组
 */
export function getAllStatuses(): PackStatus[] {
  return Object.values(PackStatus);
}