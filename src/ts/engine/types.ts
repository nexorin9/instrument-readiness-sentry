/**
 * TypeScript Type Definitions for Instrument Readiness Sentry
 * 外科器械包就绪度预检系统 — 核心数据类型定义
 */

/**
 * 器械包状态枚举
 */
export enum PackStatus {
  DISINFECTING = "DISINFECTING",    // 消毒中
  DISINFECTED = "DISINFECTED",       // 已消毒
  DELIVERING = "DELIVERING",         // 配送中
  ARRIVED_AT_OR = "ARRIVED_AT_OR",   // 已到手术室
  IN_USE = "IN_USE",                 // 已使用
  RECYCLED = "RECYCLED",             // 回收中
  EXPIRED = "EXPIRED"                // 过期
}

/**
 * 手术状态枚举
 */
export enum SurgeryStatus {
  SCHEDULED = "SCHEDULED",           // 待排程
  ARRANGED = "ARRANGED",             // 已排程
  PREOP = "PREOP",                   // 术前准备
  IN_PROGRESS = "IN_PROGRESS",       // 进行中
  COMPLETED = "COMPLETED",           // 已完成
  CANCELLED = "CANCELLED"            // 已取消
}

/**
 * 问题严重程度枚举
 */
export enum IssueSeverity {
  CRITICAL = "CRITICAL",             // 严重（阻止手术）
  WARNING = "WARNING",               // 警告（需要注意）
  INFO = "INFO"                      // 提示
}

/**
 * 器械包记录接口
 */
export interface PackRecord {
  pack_id: string;                   // 器械包ID (e.g., "PACK-01000")
  pack_name: string;                 // 器械包名称 (e.g., "腹部手术包")
  disinfected_at: string;            // 消毒日期时间 (ISO format)
  batch_no: string;                   // 批次号
  contents: string[];                // 器械内容列表
  status: PackStatus;                // 当前状态
  assigned_surgeon: string;           // 分配医生姓名
  assigned_surgery_date: string;      // 分配的手术日期 (YYYY-MM-DD)
}

/**
 * 手术记录接口
 */
export interface SurgeryRecord {
  surgery_id: string;                // 手术ID (e.g., "SURG-01000")
  surgery_date: string;              // 手术日期 (YYYY-MM-DD)
  surgery_time: string;              // 手术时间 (HH:MM)
  surgeon: string;                   // 主刀医生
  operation_room: string;            // 手术室
  operation_type: string;            // 手术类型
  estimated_duration_min: number;    // 预计时长（分钟）
  instrument_pack_ids: string[];      // 关联的器械包ID列表
  status: SurgeryStatus;             // 手术状态
}

/**
 * 就绪度问题接口
 */
export interface ReadinessIssue {
  issue_type: IssueType;             // 问题类型
  severity: IssueSeverity;           // 严重程度
  pack_id: string;                   // 相关器械包ID
  pack_name: string;                 // 器械包名称
  description: string;               // 问题描述
  suggested_action: string;          // 建议操作
  detected_at: string;               // 检测时间 (ISO format)
}

/**
 * 问题类型枚举
 */
export enum IssueType {
  EXPIRATION = "EXPIRATION",                 // 消毒过期
  NOT_ARRIVED = "NOT_ARRIVED",               // 未到达手术室
  INCOMPLETE = "INCOMPLETE",                 // 器械缺失
  WRONG_STATUS = "WRONG_STATUS",             // 状态异常
  TIMING = "TIMING"                          // 时间窗问题
}

/**
 * 手术就绪度预检结果接口
 */
export interface SurgeryReadinessResult {
  surgery_id: string;                // 手术ID
  surgery_date: string;              // 手术日期
  surgery_time: string;              // 手术时间
  surgeon: string;                   // 主刀医生
  operation_room: string;            // 手术室
  operation_type: string;            // 手术类型
  readiness_status: ReadinessStatus; // 就绪状态
  issues: ReadinessIssue[];          // 发现的问题列表
  checked_packs: PackCheckResult[];  // 各器械包检查结果
  checked_at: string;                // 检查时间
}

/**
 * 器械包检查结果
 */
export interface PackCheckResult {
  pack_id: string;
  pack_name: string;
  status: PackStatus;
  issues: ReadinessIssue[];
  is_ready: boolean;
}

/**
 * 就绪度状态
 */
export enum ReadinessStatus {
  READY = "READY",                 // 就绪
  WARNING = "WARNING",             // 警告（有小问题）
  CRITICAL = "CRITICAL"            // 严重（阻止手术）
}

/**
 * 应用配置接口
 */
export interface AppConfig {
  max_disinfect_days: number;       // 消毒最大天数（默认7天）
  min_hours_before_surgery: number; // 手术前最少到达小时数（默认2小时）
  websocket_port: number;           // WebSocket端口
  webhook_url: string;             // 企业微信Webhook地址
  data_dir: string;                // 数据目录
  output_dir: string;              // 输出目录
  logs_dir: string;                // 日志目录
}

/**
 * 预检统计摘要
 */
export interface ReadinessSummary {
  total_surgeries: number;          // 总手术数
  ready_count: number;              // 就绪数
  warning_count: number;            // 警告数
  critical_count: number;           // 严重数
  total_issues: number;             // 总问题数
  by_issue_type: Record<IssueType, number>; // 按类型统计
}