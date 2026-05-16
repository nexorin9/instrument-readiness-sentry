/**
 * 器械包状态机单元测试
 * 测试所有状态转换路径
 */

import { PackStatus } from '../src/ts/engine/types';
import {
  validTransitions,
  canTransition,
  getStatusLabel,
  getStatusColor,
  isTerminalStatus,
  getAllStatuses
} from '../src/ts/engine/pack_state_machine';

describe('PackStateMachine', () => {
  describe('validTransitions', () => {
    it('DISINFECTING可以转换到DISINFECTED或EXPIRED', () => {
      const transitions = validTransitions(PackStatus.DISINFECTING);
      expect(transitions).toContain(PackStatus.DISINFECTED);
      expect(transitions).toContain(PackStatus.EXPIRED);
      expect(transitions).toHaveLength(2);
    });

    it('DISINFECTED可以转换到DELIVERING、EXPIRED或直接ARRIVED_AT_OR', () => {
      const transitions = validTransitions(PackStatus.DISINFECTED);
      expect(transitions).toContain(PackStatus.DELIVERING);
      expect(transitions).toContain(PackStatus.EXPIRED);
      expect(transitions).toContain(PackStatus.ARRIVED_AT_OR);
      expect(transitions).toHaveLength(3);
    });

    it('DELIVERING可以转换到ARRIVED_AT_OR或EXPIRED', () => {
      const transitions = validTransitions(PackStatus.DELIVERING);
      expect(transitions).toContain(PackStatus.ARRIVED_AT_OR);
      expect(transitions).toContain(PackStatus.EXPIRED);
      expect(transitions).toHaveLength(2);
    });

    it('ARRIVED_AT_OR可以转换到IN_USE或EXPIRED', () => {
      const transitions = validTransitions(PackStatus.ARRIVED_AT_OR);
      expect(transitions).toContain(PackStatus.IN_USE);
      expect(transitions).toContain(PackStatus.EXPIRED);
      expect(transitions).toHaveLength(2);
    });

    it('IN_USE只能转换到RECYCLED', () => {
      const transitions = validTransitions(PackStatus.IN_USE);
      expect(transitions).toContain(PackStatus.RECYCLED);
      expect(transitions).toHaveLength(1);
    });

    it('RECYCLED可以转换回DISINFECTING', () => {
      const transitions = validTransitions(PackStatus.RECYCLED);
      expect(transitions).toContain(PackStatus.DISINFECTING);
      expect(transitions).toHaveLength(1);
    });

    it('EXPIRED是终态，无法转换', () => {
      const transitions = validTransitions(PackStatus.EXPIRED);
      expect(transitions).toHaveLength(0);
    });
  });

  describe('canTransition', () => {
    it('合法转换返回true', () => {
      expect(canTransition(PackStatus.DISINFECTING, PackStatus.DISINFECTED)).toBe(true);
      expect(canTransition(PackStatus.DISINFECTED, PackStatus.DELIVERING)).toBe(true);
      expect(canTransition(PackStatus.DELIVERING, PackStatus.ARRIVED_AT_OR)).toBe(true);
      expect(canTransition(PackStatus.ARRIVED_AT_OR, PackStatus.IN_USE)).toBe(true);
      expect(canTransition(PackStatus.IN_USE, PackStatus.RECYCLED)).toBe(true);
      expect(canTransition(PackStatus.RECYCLED, PackStatus.DISINFECTING)).toBe(true);
    });

    it('非法转换返回false', () => {
      expect(canTransition(PackStatus.DISINFECTING, PackStatus.IN_USE)).toBe(false);
      expect(canTransition(PackStatus.IN_USE, PackStatus.DISINFECTED)).toBe(false);
      expect(canTransition(PackStatus.EXPIRED, PackStatus.DISINFECTING)).toBe(false);
      expect(canTransition(PackStatus.DISINFECTED, PackStatus.IN_USE)).toBe(false);
    });

    it('相邻状态可以转换', () => {
      expect(canTransition(PackStatus.DISINFECTED, PackStatus.ARRIVED_AT_OR)).toBe(true);
      expect(canTransition(PackStatus.DISINFECTED, PackStatus.EXPIRED)).toBe(true);
    });
  });

  describe('getStatusLabel', () => {
    it('返回正确的中文标签', () => {
      expect(getStatusLabel(PackStatus.DISINFECTING)).toBe('消毒中');
      expect(getStatusLabel(PackStatus.DISINFECTED)).toBe('已消毒');
      expect(getStatusLabel(PackStatus.DELIVERING)).toBe('配送中');
      expect(getStatusLabel(PackStatus.ARRIVED_AT_OR)).toBe('已到手术室');
      expect(getStatusLabel(PackStatus.IN_USE)).toBe('已使用');
      expect(getStatusLabel(PackStatus.RECYCLED)).toBe('回收中');
      expect(getStatusLabel(PackStatus.EXPIRED)).toBe('已过期');
    });
  });

  describe('getStatusColor', () => {
    it('返回正确的chalk颜色名', () => {
      expect(getStatusColor(PackStatus.DISINFECTING)).toBe('yellow');
      expect(getStatusColor(PackStatus.DISINFECTED)).toBe('cyan');
      expect(getStatusColor(PackStatus.DELIVERING)).toBe('blue');
      expect(getStatusColor(PackStatus.ARRIVED_AT_OR)).toBe('green');
      expect(getStatusColor(PackStatus.IN_USE)).toBe('magenta');
      expect(getStatusColor(PackStatus.RECYCLED)).toBe('gray');
      expect(getStatusColor(PackStatus.EXPIRED)).toBe('red');
    });
  });

  describe('isTerminalStatus', () => {
    it('EXPIRED是终态', () => {
      expect(isTerminalStatus(PackStatus.EXPIRED)).toBe(true);
    });

    it('其他状态不是终态', () => {
      expect(isTerminalStatus(PackStatus.DISINFECTING)).toBe(false);
      expect(isTerminalStatus(PackStatus.DISINFECTED)).toBe(false);
      expect(isTerminalStatus(PackStatus.DELIVERING)).toBe(false);
      expect(isTerminalStatus(PackStatus.ARRIVED_AT_OR)).toBe(false);
      expect(isTerminalStatus(PackStatus.IN_USE)).toBe(false);
      expect(isTerminalStatus(PackStatus.RECYCLED)).toBe(false);
    });
  });

  describe('getAllStatuses', () => {
    it('返回所有7个状态', () => {
      const statuses = getAllStatuses();
      expect(statuses).toHaveLength(7);
      expect(statuses).toContain(PackStatus.DISINFECTING);
      expect(statuses).toContain(PackStatus.DISINFECTED);
      expect(statuses).toContain(PackStatus.DELIVERING);
      expect(statuses).toContain(PackStatus.ARRIVED_AT_OR);
      expect(statuses).toContain(PackStatus.IN_USE);
      expect(statuses).toContain(PackStatus.RECYCLED);
      expect(statuses).toContain(PackStatus.EXPIRED);
    });
  });
});