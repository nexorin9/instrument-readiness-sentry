"""
HIS (Hospital Information System) Surgery Adapter
HIS手术排程数据适配层 — 生成和加载手术排程数据
"""

import json
import csv
import random
from datetime import datetime, timedelta
from dataclasses import dataclass, asdict
from enum import Enum
from typing import List, Optional, Dict, Any
from pathlib import Path


class SurgeryStatus(Enum):
    """手术状态枚举"""
    SCHEDULED = "待排程"
    ARRANGED = "已排程"
    PREOP = "术前准备"
    IN_PROGRESS = "进行中"
    COMPLETED = "已完成"
    CANCELLED = "已取消"


# 手术类型及预计时长（分钟）
OPERATION_TYPES = {
    "腹部手术": 120,
    "骨科手术": 180,
    "心脏手术": 240,
    "神经外科手术": 210,
    "妇产科手术": 90,
    "眼科手术": 60,
    "泌尿外科手术": 100,
    "胸外科手术": 150,
    "整形手术": 110,
    "口腔手术": 80
}

# 医生名单（与CSSD适配层共享）
SURGEONS = [
    "张伟", "李娜", "王强", "刘芳", "陈明",
    "赵军", "黄磊", "周涛", "吴婷", "孙杰",
    "郑浩", "王芳", "李伟", "张丽", "刘洋"
]

# 手术室
OPERATION_ROOMS = [
    "1号手术室", "2号手术室", "3号手术室", "4号手术室",
    "5号手术室", "6号手术室", "7号手术室", "8号手术室",
    "心脏导管室", "介入手术室"
]


@dataclass
class SurgeryRecord:
    """手术记录数据结构"""
    surgery_id: str
    surgery_date: str  # ISO format date string (YYYY-MM-DD)
    surgery_time: str  # HH:MM format
    surgeon: str
    operation_room: str
    operation_type: str
    estimated_duration_min: int
    instrument_pack_ids: List[str]
    status: str  # SurgeryStatus value

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)

    @staticmethod
    def from_dict(data: Dict[str, Any]) -> "SurgeryRecord":
        return SurgeryRecord(**data)


def generate_mock_surgeries(n: int = 30, base_date: Optional[datetime] = None) -> List[SurgeryRecord]:
    """
    生成模拟手术排程数据

    Args:
        n: 生成数量
        base_date: 基准日期，默认为今天

    Returns:
        SurgeryRecord 列表
    """
    if base_date is None:
        base_date = datetime.now()

    surgeries = []
    tomorrow = (base_date + timedelta(days=1)).strftime("%Y-%m-%d")
    day_after = (base_date + timedelta(days=2)).strftime("%Y-%m-%d")

    for i in range(n):
        # 随机选择手术类型
        operation_type = random.choice(list(OPERATION_TYPES.keys()))
        estimated_duration = OPERATION_TYPES[operation_type]

        # 50%概率生成明天手术，30%后天，20%其他天
        rand = random.random()
        if rand < 0.5:
            surgery_date = tomorrow
        elif rand < 0.8:
            surgery_date = day_after
        else:
            surgery_date = (base_date + timedelta(days=random.randint(3, 7))).strftime("%Y-%m-%d")

        # 生成手术时间（工作时段）
        hour = random.randint(8, 17)
        minute = random.choice([0, 15, 30, 45])
        surgery_time = f"{hour:02d}:{minute:02d}"

        # 分配医生和手术室
        surgeon = random.choice(SURGEONS)
        operation_room = random.choice(OPERATION_ROOMS)

        # 随机分配器械包（1-3个）
        num_packs = random.randint(1, 3)
        pack_ids = [f"PACK-{1000 + random.randint(1, 50):05d}" for _ in range(num_packs)]

        # 根据日期决定状态
        if surgery_date == tomorrow:
            status = random.choice([SurgeryStatus.ARRANGED, SurgeryStatus.PREOP])
        elif surgery_date == day_after:
            status = SurgeryStatus.SCHEDULED
        else:
            status = random.choice([SurgeryStatus.SCHEDULED, SurgeryStatus.ARRANGED])

        surgery = SurgeryRecord(
            surgery_id=f"SURG-{1000 + i:05d}",
            surgery_date=surgery_date,
            surgery_time=surgery_time,
            surgeon=surgeon,
            operation_room=operation_room,
            operation_type=operation_type,
            estimated_duration_min=estimated_duration,
            instrument_pack_ids=pack_ids,
            status=status.value
        )
        surgeries.append(surgery)

    return surgeries


def load_surgeries_from_json(file_path: str) -> List[SurgeryRecord]:
    """
    从JSON文件加载手术排程数据

    Args:
        file_path: JSON文件路径

    Returns:
        SurgeryRecord 列表
    """
    with open(file_path, 'r', encoding='utf-8') as f:
        data = json.load(f)
        return [SurgeryRecord.from_dict(item) for item in data]


def load_surgeries_from_jsonl(file_path: str) -> List[SurgeryRecord]:
    """
    从JSONL文件加载手术排程数据

    Args:
        file_path: JSONL文件路径

    Returns:
        SurgeryRecord 列表
    """
    surgeries = []
    with open(file_path, 'r', encoding='utf-8') as f:
        for line in f:
            if line.strip():
                data = json.loads(line)
                surgeries.append(SurgeryRecord.from_dict(data))
    return surgeries


def load_surgeries_from_csv(file_path: str) -> List[SurgeryRecord]:
    """
    从CSV文件加载手术排程数据

    Args:
        file_path: CSV文件路径

    Returns:
        SurgeryRecord 列表
    """
    surgeries = []
    with open(file_path, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            # 解析 instrument_pack_ids 字段（JSON格式的列表字符串）
            if row.get('instrument_pack_ids') and row['instrument_pack_ids'].startswith('['):
                row['instrument_pack_ids'] = json.loads(row['instrument_pack_ids'])
            # 转换 estimated_duration_min 为整数
            row['estimated_duration_min'] = int(row.get('estimated_duration_min', 0))
            surgeries.append(SurgeryRecord.from_dict(row))
    return surgeries


def save_surgeries_to_json(surgeries: List[SurgeryRecord], file_path: str) -> None:
    """
    保存手术排程数据到JSON文件

    Args:
        surgeries: SurgeryRecord 列表
        file_path: 输出文件路径
    """
    with open(file_path, 'w', encoding='utf-8') as f:
        json.dump([s.to_dict() for s in surgeries], f, ensure_ascii=False, indent=2)


def save_surgeries_to_jsonl(surgeries: List[SurgeryRecord], file_path: str) -> None:
    """
    保存手术排程数据到JSONL文件

    Args:
        surgeries: SurgeryRecord 列表
        file_path: 输出文件路径
    """
    with open(file_path, 'w', encoding='utf-8') as f:
        for surgery in surgeries:
            f.write(json.dumps(surgery.to_dict(), ensure_ascii=False) + '\n')


if __name__ == "__main__":
    # 生成20条示例数据
    surgeries = generate_mock_surgeries(n=20)

    # 打印到控制台
    print(f"Generated {len(surgeries)} sample surgeries")
    print("\nSample surgery:")
    print(json.dumps(surgeries[0].to_dict(), ensure_ascii=False, indent=2))