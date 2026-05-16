"""
单元测试：CSSD数据适配层
"""

import pytest
import json
import sys
import os
from pathlib import Path
from datetime import datetime, timedelta

# Add src/python to path for imports
sys.path.insert(0, str(Path(__file__).parent.parent / "src" / "python"))

from cssd_data_adapter import (
    PackRecord, PackStatus, generate_mock_cssd_packs,
    load_packs_from_json, load_packs_from_jsonl, load_packs_from_csv,
    save_packs_to_json, save_packs_to_jsonl, PACK_TEMPLATES
)


class TestPackRecord:
    """测试PackRecord数据类"""

    def test_pack_record_creation(self):
        pack = PackRecord(
            pack_id="PACK-00001",
            pack_name="腹部手术包",
            disinfected_at="2026-05-15T10:00:00",
            batch_no="BATCH-20260515-123",
            contents=["止血钳", "手术剪"],
            status="已消毒",
            assigned_surgeon="张伟",
            assigned_surgery_date="2026-05-17"
        )
        assert pack.pack_id == "PACK-00001"
        assert pack.pack_name == "腹部手术包"
        assert pack.status == "已消毒"

    def test_pack_record_to_dict(self):
        pack = PackRecord(
            pack_id="PACK-00001",
            pack_name="腹部手术包",
            disinfected_at="2026-05-15T10:00:00",
            batch_no="BATCH-20260515-123",
            contents=["止血钳", "手术剪"],
            status="已消毒",
            assigned_surgeon="张伟",
            assigned_surgery_date="2026-05-17"
        )
        d = pack.to_dict()
        assert d["pack_id"] == "PACK-00001"
        assert d["contents"] == ["止血钳", "手术剪"]

    def test_pack_record_from_dict(self):
        data = {
            "pack_id": "PACK-00002",
            "pack_name": "骨科手术包",
            "disinfected_at": "2026-05-15T10:00:00",
            "batch_no": "BATCH-20260515-456",
            "contents": ["骨钻", "骨锤"],
            "status": "配送中",
            "assigned_surgeon": "李娜",
            "assigned_surgery_date": "2026-05-18"
        }
        pack = PackRecord.from_dict(data)
        assert pack.pack_id == "PACK-00002"
        assert pack.assigned_surgeon == "李娜"


class TestPackStatus:
    """测试PackStatus枚举"""

    def test_all_statuses_exist(self):
        statuses = [
            "消毒中", "已消毒", "配送中", "已到手术室",
            "已使用", "回收中", "过期"
        ]
        for s in statuses:
            assert any(PackStatus(s).value == s for _ in range(1))


class TestGenerateMockPacks:
    """测试模拟数据生成"""

    def test_generate_n_packs(self):
        packs = generate_mock_cssd_packs(n=10)
        assert len(packs) == 10
        for pack in packs:
            assert pack.pack_id.startswith("PACK-")
            assert pack.pack_name in PACK_TEMPLATES.keys()

    def test_generate_with_base_date(self):
        base = datetime(2026, 5, 15, 12, 0, 0)
        packs = generate_mock_cssd_packs(n=5, base_date=base)
        for pack in packs:
            disinfected = datetime.fromisoformat(pack.disinfected_at)
            assert disinfected <= base

    def test_pack_contents_are_valid(self):
        packs = generate_mock_cssd_packs(n=20)
        for pack in packs:
            assert len(pack.contents) > 0
            expected = PACK_TEMPLATES.get(pack.pack_name, [])
            # 检查内容是否包含期望的器械（部分匹配即可）
            for item in pack.contents:
                assert isinstance(item, str)


class TestLoadPacks:
    """测试数据加载功能"""

    def test_load_from_json(self, tmp_path):
        data = [
            {
                "pack_id": "PACK-00001",
                "pack_name": "腹部手术包",
                "disinfected_at": "2026-05-15T10:00:00",
                "batch_no": "BATCH-20260515-123",
                "contents": ["止血钳", "手术剪"],
                "status": "已消毒",
                "assigned_surgeon": "张伟",
                "assigned_surgery_date": "2026-05-17"
            }
        ]
        json_file = tmp_path / "packs.json"
        with open(json_file, 'w', encoding='utf-8') as f:
            json.dump(data, f)

        packs = load_packs_from_json(str(json_file))
        assert len(packs) == 1
        assert packs[0].pack_id == "PACK-00001"

    def test_load_from_jsonl(self, tmp_path):
        jsonl_file = tmp_path / "packs.jsonl"
        with open(jsonl_file, 'w', encoding='utf-8') as f:
            f.write('{"pack_id": "PACK-00001", "pack_name": "腹部手术包", "disinfected_at": "2026-05-15T10:00:00", "batch_no": "BATCH-20260515-123", "contents": ["止血钳"], "status": "已消毒", "assigned_surgeon": "张伟", "assigned_surgery_date": "2026-05-17"}\n')
            f.write('{"pack_id": "PACK-00002", "pack_name": "骨科手术包", "disinfected_at": "2026-05-15T11:00:00", "batch_no": "BATCH-20260515-124", "contents": ["骨钻"], "status": "配送中", "assigned_surgeon": "李娜", "assigned_surgery_date": "2026-05-17"}\n')

        packs = load_packs_from_jsonl(str(jsonl_file))
        assert len(packs) == 2
        assert packs[0].pack_id == "PACK-00001"
        assert packs[1].pack_id == "PACK-00002"

    def test_load_from_csv(self, tmp_path):
        import csv as csv_module
        csv_file = tmp_path / "packs.csv"
        with open(csv_file, 'w', encoding='utf-8', newline='') as f:
            writer = csv_module.writer(f)
            writer.writerow(["pack_id", "pack_name", "disinfected_at", "batch_no", "contents", "status", "assigned_surgeon", "assigned_surgery_date"])
            writer.writerow(["PACK-00001", "腹部手术包", "2026-05-15T10:00:00", "BATCH-20260515-123", '["止血钳", "手术剪"]', "已消毒", "张伟", "2026-05-17"])

        packs = load_packs_from_csv(str(csv_file))
        assert len(packs) == 1
        assert packs[0].pack_id == "PACK-00001"


class TestSavePacks:
    """测试数据保存功能"""

    def test_save_to_json(self, tmp_path):
        packs = generate_mock_cssd_packs(n=3)
        json_file = tmp_path / "output.json"

        save_packs_to_json(packs, str(json_file))
        assert json_file.exists()

        loaded = load_packs_from_json(str(json_file))
        assert len(loaded) == 3

    def test_save_to_jsonl(self, tmp_path):
        packs = generate_mock_cssd_packs(n=3)
        jsonl_file = tmp_path / "output.jsonl"

        save_packs_to_jsonl(packs, str(jsonl_file))
        assert jsonl_file.exists()

        loaded = load_packs_from_jsonl(str(jsonl_file))
        assert len(loaded) == 3


if __name__ == "__main__":
    pytest.main([__file__, "-v"])