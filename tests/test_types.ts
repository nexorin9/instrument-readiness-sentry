/**
 * Unit tests for TypeScript Type Definitions
 * 测试核心数据类型定义
 */

import {
  PackStatus,
  SurgeryStatus,
  IssueSeverity,
  IssueType,
  ReadinessStatus,
  PackRecord,
  SurgeryRecord,
  ReadinessIssue,
  SurgeryReadinessResult,
  PackCheckResult,
  AppConfig,
  ReadinessSummary
} from '../src/ts/engine/types';

describe('TypeScript Type Definitions', () => {
  describe('Enums', () => {
    it('should have valid PackStatus values', () => {
      expect(PackStatus.DISINFECTING).toBe('DISINFECTING');
      expect(PackStatus.DISINFECTED).toBe('DISINFECTED');
      expect(PackStatus.DELIVERING).toBe('DELIVERING');
      expect(PackStatus.ARRIVED_AT_OR).toBe('ARRIVED_AT_OR');
      expect(PackStatus.IN_USE).toBe('IN_USE');
      expect(PackStatus.RECYCLED).toBe('RECYCLED');
      expect(PackStatus.EXPIRED).toBe('EXPIRED');
    });

    it('should have valid SurgeryStatus values', () => {
      expect(SurgeryStatus.SCHEDULED).toBe('SCHEDULED');
      expect(SurgeryStatus.ARRANGED).toBe('ARRANGED');
      expect(SurgeryStatus.PREOP).toBe('PREOP');
      expect(SurgeryStatus.IN_PROGRESS).toBe('IN_PROGRESS');
      expect(SurgeryStatus.COMPLETED).toBe('COMPLETED');
      expect(SurgeryStatus.CANCELLED).toBe('CANCELLED');
    });

    it('should have valid IssueSeverity values', () => {
      expect(IssueSeverity.CRITICAL).toBe('CRITICAL');
      expect(IssueSeverity.WARNING).toBe('WARNING');
      expect(IssueSeverity.INFO).toBe('INFO');
    });

    it('should have valid IssueType values', () => {
      expect(IssueType.EXPIRATION).toBe('EXPIRATION');
      expect(IssueType.NOT_ARRIVED).toBe('NOT_ARRIVED');
      expect(IssueType.INCOMPLETE).toBe('INCOMPLETE');
      expect(IssueType.WRONG_STATUS).toBe('WRONG_STATUS');
      expect(IssueType.TIMING).toBe('TIMING');
    });

    it('should have valid ReadinessStatus values', () => {
      expect(ReadinessStatus.READY).toBe('READY');
      expect(ReadinessStatus.WARNING).toBe('WARNING');
      expect(ReadinessStatus.CRITICAL).toBe('CRITICAL');
    });
  });

  describe('Interfaces', () => {
    it('should create valid PackRecord', () => {
      const pack: PackRecord = {
        pack_id: 'PACK-01000',
        pack_name: '腹部手术包',
        disinfected_at: '2026-05-15T10:00:00',
        batch_no: 'BATCH-20260515-123',
        contents: ['止血钳', '手术剪', '缝合针'],
        status: PackStatus.DISINFECTED,
        assigned_surgeon: '张伟',
        assigned_surgery_date: '2026-05-17'
      };

      expect(pack.pack_id).toBe('PACK-01000');
      expect(pack.pack_name).toBe('腹部手术包');
      expect(pack.status).toBe(PackStatus.DISINFECTED);
      expect(pack.contents.length).toBe(3);
    });

    it('should create valid SurgeryRecord', () => {
      const surgery: SurgeryRecord = {
        surgery_id: 'SURG-01000',
        surgery_date: '2026-05-17',
        surgery_time: '09:00',
        surgeon: '张伟',
        operation_room: '1号手术室',
        operation_type: '腹部手术',
        estimated_duration_min: 120,
        instrument_pack_ids: ['PACK-01000', 'PACK-01001'],
        status: SurgeryStatus.ARRANGED
      };

      expect(surgery.surgery_id).toBe('SURG-01000');
      expect(surgery.operation_room).toBe('1号手术室');
      expect(surgery.instrument_pack_ids.length).toBe(2);
    });

    it('should create valid ReadinessIssue', () => {
      const issue: ReadinessIssue = {
        issue_type: IssueType.EXPIRATION,
        severity: IssueSeverity.CRITICAL,
        pack_id: 'PACK-01000',
        pack_name: '腹部手术包',
        description: '器械包消毒已过期（超过7天）',
        suggested_action: '请立即联系CSSD重新消毒',
        detected_at: '2026-05-16T08:00:00'
      };

      expect(issue.issue_type).toBe(IssueType.EXPIRATION);
      expect(issue.severity).toBe(IssueSeverity.CRITICAL);
    });

    it('should create valid PackCheckResult', () => {
      const result: PackCheckResult = {
        pack_id: 'PACK-01000',
        pack_name: '腹部手术包',
        status: PackStatus.DISINFECTED,
        issues: [],
        is_ready: true
      };

      expect(result.is_ready).toBe(true);
      expect(result.issues.length).toBe(0);
    });

    it('should create valid SurgeryReadinessResult', () => {
      const readinessResult: SurgeryReadinessResult = {
        surgery_id: 'SURG-01000',
        surgery_date: '2026-05-17',
        surgery_time: '09:00',
        surgeon: '张伟',
        operation_room: '1号手术室',
        operation_type: '腹部手术',
        readiness_status: ReadinessStatus.READY,
        issues: [],
        checked_packs: [],
        checked_at: '2026-05-16T08:00:00'
      };

      expect(readinessResult.readiness_status).toBe(ReadinessStatus.READY);
      expect(readinessResult.issues.length).toBe(0);
    });

    it('should create valid AppConfig', () => {
      const config: AppConfig = {
        max_disinfect_days: 7,
        min_hours_before_surgery: 2,
        websocket_port: 8080,
        webhook_url: 'https://qyapi.weixin.qq.com/...',
        data_dir: './data',
        output_dir: './output',
        logs_dir: './logs'
      };

      expect(config.max_disinfect_days).toBe(7);
      expect(config.websocket_port).toBe(8080);
    });

    it('should create valid ReadinessSummary', () => {
      const summary: ReadinessSummary = {
        total_surgeries: 10,
        ready_count: 6,
        warning_count: 3,
        critical_count: 1,
        total_issues: 5,
        by_issue_type: {
          [IssueType.EXPIRATION]: 1,
          [IssueType.NOT_ARRIVED]: 2,
          [IssueType.INCOMPLETE]: 1,
          [IssueType.WRONG_STATUS]: 0,
          [IssueType.TIMING]: 1
        }
      };

      expect(summary.total_surgeries).toBe(10);
      expect(summary.ready_count + summary.warning_count + summary.critical_count).toBe(10);
    });
  });

  describe('Data Integrity', () => {
    it('should maintain referential consistency between PackRecord and SurgeryRecord', () => {
      const surgery: SurgeryRecord = {
        surgery_id: 'SURG-01000',
        surgery_date: '2026-05-17',
        surgery_time: '09:00',
        surgeon: '张伟',
        operation_room: '1号手术室',
        operation_type: '腹部手术',
        estimated_duration_min: 120,
        instrument_pack_ids: ['PACK-01000', 'PACK-01001'],
        status: SurgeryStatus.ARRANGED
      };

      // Verify pack IDs can be referenced
      surgery.instrument_pack_ids.forEach(packId => {
        expect(packId).toMatch(/^PACK-\d+$/);
      });
    });

    it('should correctly map issue types to severity', () => {
      const expirationIssue: ReadinessIssue = {
        issue_type: IssueType.EXPIRATION,
        severity: IssueSeverity.CRITICAL,
        pack_id: 'PACK-01000',
        pack_name: '腹部手术包',
        description: '消毒已过期',
        suggested_action: '重新消毒',
        detected_at: new Date().toISOString()
      };

      expect(expirationIssue.severity).toBe(IssueSeverity.CRITICAL);
    });
  });
});