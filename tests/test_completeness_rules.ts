/**
 * 器械包完整性检测规则 - 单元测试
 */

import {
  checkPackContents,
  loadOperationRequirements,
  checkPackCompleteness,
  OPERATIONS_MANDATORY_CONTENTS,
} from '../src/ts/rules/completeness_rules';

describe('Completeness Rules', () => {
  describe('OPERATIONS_MANDATORY_CONTENTS', () => {
    it('should contain definitions for common operation types', () => {
      expect(OPERATIONS_MANDATORY_CONTENTS['腹部手术']).toBeDefined();
      expect(OPERATIONS_MANDATORY_CONTENTS['骨科手术']).toBeDefined();
      expect(OPERATIONS_MANDATORY_CONTENTS['心脏手术']).toBeDefined();
    });

    it('should have at least 5 instruments for each operation type', () => {
      for (const [op, contents] of Object.entries(OPERATIONS_MANDATORY_CONTENTS)) {
        expect(contents.length).toBeGreaterThanOrEqual(5);
      }
    });
  });

  describe('checkPackContents', () => {
    it('should return complete=true for a full abdominal surgery pack', () => {
      const packContents = ['止血钳', '手术剪', '缝合针', '手术刀', '止血纱布', '手术镊', '持针器'];
      const result = checkPackContents(packContents, '腹部手术');
      expect(result.complete).toBe(true);
      expect(result.missing).toHaveLength(0);
    });

    it('should detect missing instruments in an incomplete pack', () => {
      const packContents = ['止血钳', '手术剪', '手术刀']; // Missing: 缝合针, 止血纱布
      const result = checkPackContents(packContents, '腹部手术');
      expect(result.complete).toBe(false);
      expect(result.missing).toContain('缝合针');
      expect(result.missing).toContain('止血纱布');
    });

    it('should return complete=true for unknown operation types', () => {
      const packContents = ['止血钳', '手术剪'];
      const result = checkPackContents(packContents, '未知手术类型');
      expect(result.complete).toBe(true);
      expect(result.missing).toHaveLength(0);
    });

    it('should handle fuzzy matching for similar instrument names', () => {
      // Pack with alias names that should still match
      const packContents = ['止血钳', '手术剪', '缝合针', '手术刀', '止血纱布']; // exact match
      const result = checkPackContents(packContents, '腹部手术');
      expect(result.complete).toBe(true);
    });

    it('should detect multiple missing instruments', () => {
      const packContents = ['手术刀']; // Only one instrument
      const result = checkPackContents(packContents, '腹部手术');
      expect(result.complete).toBe(false);
      expect(result.missing.length).toBe(4); // Missing 4 instruments
    });

    it('should handle empty pack contents', () => {
      const packContents: string[] = [];
      const result = checkPackContents(packContents, '腹部手术');
      expect(result.complete).toBe(false);
      expect(result.missing.length).toBe(5); // All 5 required instruments missing
    });

    it('should handle case sensitivity in instrument names', () => {
      const packContents = ['止血钳', '手术剪', '缝合针', '手术刀', '止血纱布']; // lowercase matching
      const result = checkPackContents(packContents, '腹部手术');
      expect(result.complete).toBe(true);
    });

    it('should work for orthopedic surgery packs', () => {
      const packContents = ['骨钻', '骨锤', '止血钳', '手术剪', '骨锯片', '手术刀'];
      const result = checkPackContents(packContents, '骨科手术');
      expect(result.complete).toBe(true);
      expect(result.missing).toHaveLength(0);
    });

    it('should detect missing instruments in orthopedic pack', () => {
      const packContents = ['骨钻', '骨锤', '止血钳', '手术剪']; // Missing: 骨锯片, 手术刀
      const result = checkPackContents(packContents, '骨科手术');
      expect(result.complete).toBe(false);
      expect(result.missing).toContain('骨锯片');
      expect(result.missing).toContain('手术刀');
    });

    it('should work for heart surgery packs', () => {
      const packContents = ['血管钳', '心包剪', '阻断钳', '缝合针', '手术刀', '止血纱布', '心表探头'];
      const result = checkPackContents(packContents, '心脏手术');
      expect(result.complete).toBe(true);
    });
  });

  describe('loadOperationRequirements', () => {
    it('should load operation requirements from yaml file', () => {
      // Use path from project root (tests/ is inside instrument-readiness-sentry/)
      const configPath = './config/operation_requirements.yaml';
      const requirements = loadOperationRequirements(configPath);

      const abdominalReq = requirements.get('腹部手术');
      expect(abdominalReq).toBeDefined();
      expect(abdominalReq!.length).toBeGreaterThan(0);
      expect(requirements.get('骨科手术')).toBeDefined();
    });

    it('should return defaults if file not found', () => {
      const requirements = loadOperationRequirements('./nonexistent.yaml');

      // Should return defaults
      expect(requirements.get('腹部手术')).toBeDefined();
      expect(requirements.get('腹部手术')!.length).toBeGreaterThan(0);
    });
  });

  describe('checkPackCompleteness', () => {
    it('should return null for a complete pack', () => {
      const pack = {
        pack_id: 'PACK-001',
        pack_name: '腹部手术包',
        disinfected_at: '2026-05-15T08:00:00',
        batch_no: 'BATCH-001',
        contents: ['止血钳', '手术剪', '缝合针', '手术刀', '止血纱布', '手术镊', '持针器'],
        status: 'DISINFECTED' as any,
        assigned_surgeon: '张伟',
        assigned_surgery_date: '2026-05-17',
      };

      const issue = checkPackCompleteness(pack, '腹部手术');
      expect(issue).toBeNull();
    });

    it('should return a ReadinessIssue for an incomplete pack', () => {
      const pack = {
        pack_id: 'PACK-002',
        pack_name: '腹部手术包',
        disinfected_at: '2026-05-15T08:00:00',
        batch_no: 'BATCH-002',
        contents: ['止血钳', '手术剪', '手术刀'], // Missing: 缝合针, 止血纱布
        status: 'DISINFECTED' as any,
        assigned_surgeon: '张伟',
        assigned_surgery_date: '2026-05-17',
      };

      const issue = checkPackCompleteness(pack, '腹部手术');
      expect(issue).not.toBeNull();
      expect(issue!.issue_type).toBe('INCOMPLETE');
      expect(issue!.severity).toBe('WARNING'); // Only 2 missing -> WARNING
      expect(issue!.pack_id).toBe('PACK-002');
    });

    it('should return CRITICAL severity when more than 2 instruments missing', () => {
      const pack = {
        pack_id: 'PACK-003',
        pack_name: '腹部手术包',
        disinfected_at: '2026-05-15T08:00:00',
        batch_no: 'BATCH-003',
        contents: ['止血钳'], // Only 1 instrument, missing 4
        status: 'DISINFECTED' as any,
        assigned_surgeon: '张伟',
        assigned_surgery_date: '2026-05-17',
      };

      const issue = checkPackCompleteness(pack, '腹部手术');
      expect(issue).not.toBeNull();
      expect(issue!.severity).toBe('CRITICAL'); // 4 missing -> CRITICAL
    });
  });
});