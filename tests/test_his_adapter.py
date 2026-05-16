"""
HIS Surgery Adapter Tests
测试手术排程数据适配层
"""

import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../src/python'))

from his_surgery_adapter import (
    generate_mock_surgeries,
    load_surgeries_from_json,
    save_surgeries_to_json,
    SurgeryStatus,
    SurgeryRecord
)
import json
import tempfile


def test_generate_mock_surgeries():
    """测试生成模拟手术数据"""
    surgeries = generate_mock_surgeries(n=10)
    assert len(surgeries) == 10
    assert all(isinstance(s, SurgeryRecord) for s in surgeries)
    print("✓ test_generate_mock_surgeries passed")


def test_surgery_record_structure():
    """测试手术记录结构"""
    surgeries = generate_mock_surgeries(n=5)
    for surgery in surgeries:
        assert hasattr(surgery, 'surgery_id')
        assert hasattr(surgery, 'surgery_date')
        assert hasattr(surgery, 'surgery_time')
        assert hasattr(surgery, 'surgeon')
        assert hasattr(surgery, 'operation_room')
        assert hasattr(surgery, 'operation_type')
        assert hasattr(surgery, 'estimated_duration_min')
        assert hasattr(surgery, 'instrument_pack_ids')
        assert hasattr(surgery, 'status')
        # 验证时间格式
        assert ':' in surgery.surgery_time
        # 验证日期格式
        assert '-' in surgery.surgery_date
    print("✓ test_surgery_record_structure passed")


def test_json_save_load():
    """测试JSON保存和加载"""
    surgeries = generate_mock_surgeries(n=5)

    with tempfile.NamedTemporaryFile(mode='w', suffix='.json', delete=False, encoding='utf-8') as f:
        temp_path = f.name

    try:
        save_surgeries_to_json(surgeries, temp_path)
        loaded = load_surgeries_from_json(temp_path)

        assert len(loaded) == len(surgeries)
        for original, loaded_surgery in zip(surgeries, loaded):
            assert original.surgery_id == loaded_surgery.surgery_id
            assert original.surgery_date == loaded_surgery.surgery_date
            assert original.surgeon == loaded_surgery.surgeon
    finally:
        os.unlink(temp_path)

    print("✓ test_json_save_load passed")


def test_tomorrow_surgeries():
    """测试明天手术的生成"""
    from datetime import datetime, timedelta

    base_date = datetime.now()
    tomorrow = (base_date + timedelta(days=1)).strftime("%Y-%m-%d")

    surgeries = generate_mock_surgeries(n=20)
    tomorrow_count = sum(1 for s in surgeries if s.surgery_date == tomorrow)

    # 应该有约50%的手术在明天
    assert tomorrow_count >= 5, f"Expected at least 5 surgeries for tomorrow, got {tomorrow_count}"
    print(f"✓ test_tomorrow_surgeries passed ({tomorrow_count} surgeries tomorrow)")


def test_operation_room_assignment():
    """测试手术室分配"""
    surgeries = generate_mock_surgeries(n=30)
    rooms = set(s.operation_room for s in surgeries)

    # 应该分配到多个手术室
    assert len(rooms) >= 3, f"Expected at least 3 operation rooms, got {len(rooms)}"
    print(f"✓ test_operation_room_assignment passed ({len(rooms)} rooms)")


def test_pack_ids_association():
    """测试器械包关联"""
    surgeries = generate_mock_surgeries(n=20)

    for surgery in surgeries:
        assert len(surgery.instrument_pack_ids) >= 1
        assert all(pack_id.startswith("PACK-") for pack_id in surgery.instrument_pack_ids)

    print("✓ test_pack_ids_association passed")


if __name__ == "__main__":
    test_generate_mock_surgeries()
    test_surgery_record_structure()
    test_json_save_load()
    test_tomorrow_surgeries()
    test_operation_room_assignment()
    test_pack_ids_association()
    print("\n✅ All HIS adapter tests passed!")