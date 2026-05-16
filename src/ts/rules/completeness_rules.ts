/**
 * 器械包完整性检测规则
 * 外科器械包就绪度预检系统
 * 检查器械包内容是否满足手术类型的必需器械清单要求
 */

import * as fs from 'fs';
import * as path from 'path';
import { PackRecord, ReadinessIssue, IssueSeverity, IssueType } from '../engine/types';

/**
 * 默认手术类型必需器械清单配置
 * key: 手术类型（如"腹部手术"）
 * value: 必需器械名称列表
 */
export const OPERATIONS_MANDATORY_CONTENTS: Record<string, string[]> = {
  '腹部手术': ['止血钳', '手术剪', '缝合针', '手术刀', '止血纱布'],
  '骨科手术': ['骨钻', '骨锤', '止血钳', '手术剪', '骨锯片', '手术刀'],
  '心脏手术': ['血管钳', '心包剪', '阻断钳', '缝合针', '手术刀', '止血纱布'],
  '神经外科手术': ['脑压板', '神经剥离器', '止血钳', '手术剪', '硬脑膜剪'],
  '妇产科手术': ['产钳', '止血钳', '手术剪', '会阴剪', '止血纱布'],
  '眼科手术': ['眼科刀', '视网膜剥离器', '止血钳', '手术剪', '角膜剪'],
  '泌尿外科手术': ['输尿管镜', '取石篮', '止血钳', '手术剪', '双J管'],
  '胸外科手术': ['胸腔镜', '肺叶钳', '血管钳', '手术剪', '肋骨撑开器'],
  '整形手术': ['整形刀', '皮瓣剥离器', '止血钳', '手术剪', '美容针'],
};

/**
 * 常见器械别名映射（用于模糊匹配）
 * key: 标准化器械名, value: 可能的别名列表
 */
const INSTRUMENT_ALIASES: Record<string, string[]> = {
  '止血钳': ['止血钳', '止血夹', '哈巴赫钳'],
  '手术剪': ['手术剪', '组织剪', '拆线剪'],
  '缝合针': ['缝合针', '缝针', '三角针'],
  '手术刀': ['手术刀', '手术刀片', '刀片'],
  '止血纱布': ['止血纱布', '纱布', '止血棉'],
  '骨钻': ['骨钻', '电钻', '骨科钻'],
  '骨锤': ['骨锤', '锤子', '骨科锤'],
  '骨锯片': ['骨锯片', '骨锯', '锯片'],
  '血管钳': ['血管钳', '血管夹', '阻断钳'],
  '心包剪': ['心包剪', '心脏剪'],
  '阻断钳': ['阻断钳', '血管阻断钳'],
  '脑压板': ['脑压板', '脑板', '压脑板'],
  '神经剥离器': ['神经剥离器', '神经剥离子', '剥离器'],
  '硬脑膜剪': ['硬脑膜剪', '脑膜剪'],
  '产钳': ['产钳', '产科钳'],
  '会阴剪': ['会阴剪', '会阴剪刀'],
  '胎心监护探头': ['胎心监护探头', '胎心探头', '监护探头'],
  '眼科刀': ['眼科刀', '角膜刀'],
  '视网膜剥离器': ['视网膜剥离器', '网膜剥离器'],
  '角膜剪': ['角膜剪', '眼用剪'],
  '人工晶体植入器': ['人工晶体植入器', '晶体植入器'],
  '输尿管镜': ['输尿管镜', ' ureteroscope'],
  '取石篮': ['取石篮', '结石篮'],
  '双J管': ['双J管', 'DJ管', '双J形管'],
  '胸腔镜': ['胸腔镜', '胸镜'],
  '肺叶钳': ['肺叶钳', '肺钳'],
  '肋骨撑开器': ['肋骨撑开器', '肋骨撑开器', '撑开器'],
  '整形刀': ['整形刀', '美容刀'],
  '皮瓣剥离器': ['皮瓣剥离器', '剥离器'],
  '美容针': ['美容针', '整形针'],
  '心表探头': ['心表探头', '心脏探头'],
  '手术镊': ['手术镊', '组织镊', '镊子'],
  '持针器': ['持针器', '持针钳', '针持'],
};

/**
 * 从标准化器械名获取别名列表
 */
function getAliasesForInstrument(instrument: string): string[] {
  // First check exact match
  for (const [standard, aliases] of Object.entries(INSTRUMENT_ALIASES)) {
    if (aliases.includes(instrument)) {
      return [standard, ...aliases];
    }
  }
  // If no alias match, return instrument itself
  return [instrument];
}

/**
 * 检查器械包内容是否满足手术类型的必需器械要求
 * @param packContents 器械包内容列表
 * @param operationType 手术类型（如"腹部手术"）
 * @returns 检查结果：是否完整、缺失的器械列表
 */
export function checkPackContents(
  packContents: string[],
  operationType: string
): { complete: boolean; missing: string[] } {
  const requiredInstruments = OPERATIONS_MANDATORY_CONTENTS[operationType];

  if (!requiredInstruments) {
    // Unknown operation type - cannot determine completeness
    return { complete: true, missing: [] };
  }

  // Normalize pack contents for comparison (lowercase, trimmed)
  const normalizedPackContents = packContents.map(c => c.trim().toLowerCase());
  const normalizedRequired = requiredInstruments.map(i => i.trim().toLowerCase());

  const missing: string[] = [];

  for (const required of normalizedRequired) {
    // Check if any alias of this required instrument is present
    const aliases = getAliasesForInstrument(required);
    const found = aliases.some(alias => {
      const normalizedAlias = alias.trim().toLowerCase();
      return normalizedPackContents.some(content => content.includes(normalizedAlias) || normalizedAlias.includes(content));
    });

    if (!found) {
      // Return original (non-normalized) name from the required list
      const originalName = requiredInstruments.find(i => i.trim().toLowerCase() === required);
      if (originalName) {
        missing.push(originalName);
      } else {
        missing.push(required);
      }
    }
  }

  return {
    complete: missing.length === 0,
    missing,
  };
}

/**
 * 从 YAML 文件加载手术类型配置
 * @param configPath 配置文件路径
 * @returns 手术类型→必需器械清单的映射
 */
export function loadOperationRequirements(configPath: string): Map<string, string[]> {
  const result = new Map<string, string[]>();

  try {
    const content = fs.readFileSync(configPath, 'utf-8');
    // Simple YAML parser for this specific format
    const lines = content.split('\n');
    let currentOperation: string | null = null;
    let inContents = false;

    for (const line of lines) {
      const trimmed = line.trim();

      if (trimmed.startsWith('#') || trimmed === '') {
        continue; // Skip comments and empty lines
      }

      // Check if this is a "contents:" section marker (not an operation name)
      if (trimmed === 'contents:') {
        inContents = true;
        continue;
      }

      // Check if this is an operation name line (ends with colon but is not "contents:")
      if (trimmed.endsWith(':') && !trimmed.includes('-')) {
        currentOperation = trimmed.slice(0, -1).trim();
        inContents = false;
      } else if (inContents && trimmed.startsWith('-')) {
        // Content item (e.g., "- 止血钳")
        const item = trimmed.slice(1).trim();
        if (currentOperation && item) {
          const existing = result.get(currentOperation) || [];
          existing.push(item);
          result.set(currentOperation, existing);
        }
      }
    }
  } catch (error) {
    console.warn(`Warning: Could not load operation requirements from ${configPath}: ${error}`);
    // Return default mapping if file cannot be read
    for (const [op, contents] of Object.entries(OPERATIONS_MANDATORY_CONTENTS)) {
      result.set(op, contents);
    }
  }

  return result;
}

/**
 * 创建完整性缺失的 ReadinessIssue
 */
export function createCompletenessIssue(
  pack: PackRecord,
  missing: string[],
  detectedAt: Date
): ReadinessIssue {
  return {
    issue_type: IssueType.INCOMPLETE,
    severity: missing.length > 2 ? IssueSeverity.CRITICAL : IssueSeverity.WARNING,
    pack_id: pack.pack_id,
    pack_name: pack.pack_name,
    description: `器械包缺少 ${missing.length} 件必需器械：${missing.join('、')}`,
    suggested_action: `请补充以下器械：${missing.join('、')}，或替换为完整的器械包`,
    detected_at: detectedAt.toISOString(),
  };
}

/**
 * 检查单个器械包的完整性
 */
export function checkPackCompleteness(
  pack: PackRecord,
  operationType: string,
  detectedAt: Date = new Date()
): ReadinessIssue | null {
  const result = checkPackContents(pack.contents, operationType);

  if (!result.complete) {
    return createCompletenessIssue(pack, result.missing, detectedAt);
  }

  return null;
}