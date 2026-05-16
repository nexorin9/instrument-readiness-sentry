"""
CSSD (Central Sterile Supply Department) Data Adapter
医疗器械包数据适配层 — 生成和加载CSSD器械包数据
"""

import json
import csv
import random
from datetime import datetime, timedelta
from dataclasses import dataclass, asdict
from enum import Enum
from typing import List, Optional, Dict, Any
from pathlib import Path


class PackStatus(Enum):
    """器械包状态枚举"""
    DISINFECTING = "消毒中"
    DISINFECTED = "已消毒"
    DELIVERING = "配送中"
    ARRIVED_AT_OR = "已到手术室"
    IN_USE = "已使用"
    RECYCLED = "回收中"
    EXPIRED = "过期"


@dataclass
class PackRecord:
    """器械包记录数据结构"""
    pack_id: str
    pack_name: str
    disinfected_at: str  # ISO format datetime string
    batch_no: str
    contents: List[str]
    status: str  # PackStatus value
    assigned_surgeon: str
    assigned_surgery_date: str  # ISO format date string

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)

    @staticmethod
    def from_dict(data: Dict[str, Any]) -> "PackRecord":
        return PackRecord(**data)


# 模拟医生名单
SURGEONS = [
    "张伟", "李娜", "王强", "刘芳", "陈明",
    "赵军", "黄磊", "周涛", "吴婷", "孙杰",
    "郑浩", "王芳", "李伟", "张丽", "刘洋"
]

# 器械包名称及内容模板
PACK_TEMPLATES = {
    "腹部手术包": ["止血钳", "手术剪", "缝合针", "手术刀", "止血纱布", "手术镊", "持针器"],
    "骨科手术包": ["骨钻", "骨锤", "止血钳", "手术剪", "骨锯片", "手术刀", "止血纱布"],
    "心脏手术包": ["血管钳", "心包剪", "阻断钳", "缝合针", "手术刀", "止血纱布", "心表探头"],
    "神经外科手术包": ["脑压板", "神经剥离器", "止血钳", "手术剪", "硬脑膜剪", "止血纱布"],
    "妇产科手术包": ["产钳", "胎心监护探头", "止血钳", "手术剪", "会阴剪", "止血纱布"],
    "眼科手术包": ["眼科刀", "视网膜剥离器", "止血钳", "手术剪", "角膜剪", "人工晶体植入器"],
    "泌尿外科手术包": ["输尿管镜", "取石篮", "止血钳", "手术剪", "双J管", "止血纱布"],
    "口腔手术包": ["牙科钻", "牙挺", "止血钳", "手术剪", "牙龈分离器", "止血纱布"],
    "胸外科手术包": ["胸腔镜", "肺叶钳", "血管钳", "手术剪", "肋骨撑开器", "止血纱布"],
    "整形手术包": ["整形刀", "皮瓣剥离器", "止血钳", "手术剪", "美容针", "止血纱布"]
}


def generate_mock_cssd_packs(n: int = 50, base_date: Optional[datetime] = None) -> List[PackRecord]:
    """
    生成模拟CSSD器械包数据

    Args:
        n: 生成数量
        base_date: 基准日期，默认为今天

    Returns:
        PackRecord 列表
    """
    if base_date is None:
        base_date = datetime.now()

    packs = []
    statuses = list(PackStatus)

    for i in range(n):
        # 随机选择手术包类型
        pack_name = random.choice(list(PACK_TEMPLATES.keys()))
        contents = PACK_TEMPLATES[pack_name].copy()

        # 生成消毒日期 - 分布在不同时间
        days_ago = random.randint(0, 10)
        disinfected_at = base_date - timedelta(days=days_ago, hours=random.randint(0, 23))

        # 根据消毒日期计算状态（模拟状态机）
        if days_ago == 0 and random.random() < 0.3:
            status = PackStatus.DISINFECTING
        elif days_ago > 7:
            status = PackStatus.EXPIRED
        else:
            status = random.choice([
                PackStatus.DISINFECTED,
                PackStatus.DELIVERING,
                PackStatus.ARRIVED_AT_OR
            ])

        # 随机分配医生和手术日期
        surgeon = random.choice(SURGEONS)
        surgery_date = (base_date + timedelta(days=random.randint(1, 7))).strftime("%Y-%m-%d")

        pack = PackRecord(
            pack_id=f"PACK-{1000 + i:05d}",
            pack_name=pack_name,
            disinfected_at=disinfected_at.isoformat(),
            batch_no=f"BATCH-{disinfected_at.strftime('%Y%m%d')}-{random.randint(100, 999)}",
            contents=contents,
            status=status.value,
            assigned_surgeon=surgeon,
            assigned_surgery_date=surgery_date
        )
        packs.append(pack)

    return packs


def load_packs_from_json(file_path: str) -> List[PackRecord]:
    """
    从JSON文件加载器械包数据

    Args:
        file_path: JSON文件路径

    Returns:
        PackRecord 列表
    """
    with open(file_path, 'r', encoding='utf-8') as f:
        data = json.load(f)
        return [PackRecord.from_dict(item) for item in data]


def load_packs_from_jsonl(file_path: str) -> List[PackRecord]:
    """
    从JSONL文件加载器械包数据

    Args:
        file_path: JSONL文件路径

    Returns:
        PackRecord 列表
    """
    packs = []
    with open(file_path, 'r', encoding='utf-8') as f:
        for line in f:
            if line.strip():
                data = json.loads(line)
                packs.append(PackRecord.from_dict(data))
    return packs


def load_packs_from_csv(file_path: str) -> List[PackRecord]:
    """
    从CSV文件加载器械包数据

    Args:
        file_path: CSV文件路径

    Returns:
        PackRecord 列表
    """
    packs = []
    with open(file_path, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            # 解析 contents 字段（JSON格式的列表字符串）
            if row.get('contents') and row['contents'].startswith('['):
                row['contents'] = json.loads(row['contents'])
            packs.append(PackRecord.from_dict(row))
    return packs


def save_packs_to_json(packs: List[PackRecord], file_path: str) -> None:
    """
    保存器械包数据到JSON文件

    Args:
        packs: PackRecord 列表
        file_path: 输出文件路径
    """
    with open(file_path, 'w', encoding='utf-8') as f:
        json.dump([p.to_dict() for p in packs], f, ensure_ascii=False, indent=2)


def save_packs_to_jsonl(packs: List[PackRecord], file_path: str) -> None:
    """
    保存器械包数据到JSONL文件

    Args:
        packs: PackRecord 列表
        file_path: 输出文件路径
    """
    with open(file_path, 'w', encoding='utf-8') as f:
        for pack in packs:
            f.write(json.dumps(pack.to_dict(), ensure_ascii=False) + '\n')


if __name__ == "__main__":
    # 生成20条示例数据
    packs = generate_mock_cssd_packs(n=20)

    # 打印到控制台
    print(f"Generated {len(packs)} sample CSSD packs")
    print("\nSample pack:")
    print(json.dumps(packs[0].to_dict(), ensure_ascii=False, indent=2))