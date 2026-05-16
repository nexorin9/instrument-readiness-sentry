# instrument-readiness-sentry

外科器械包就绪度预检系统 — 追踪外科医生次日手术所需器械包状态机，接入 CSSD 消毒记录，在手术前 N 小时自动推送「包状态异常/包不完整/消毒过期」提醒，把事后发现变为事前预防。

## 核心功能

- **器械包状态追踪**：接入 CSSD 消毒记录，追踪器械包生命周期（消毒中→已消毒→配送中→已到手术室→已使用→回收中）
- **手术预检引擎**：在手术前 N 小时自动执行预检，检测消毒过期、完整性、时间窗等问题
- **实时推送**：WebSocket 实时推送预检结果到护士站大屏，企业微信/钉钉 Webhook 告警
- **CLI 管理工具**：命令行执行预检、查看报告、管理配置

## 技术架构

```
┌─────────────────────────────────────────────────────────────┐
│                     CLI 管理工具层                           │
│  python cli_main.py  │  ts-node src/ts/cli/index.ts         │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                    推送模块层                                │
│  websocket_push.ts  │  webhook_push.ts                      │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                   预检规则引擎层                             │
│  expiration_rules.ts  │  completeness_rules.ts  │  timing   │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                   状态机引擎层                               │
│  pack_state_machine.ts  │  surgery_scheduler.ts              │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                   数据适配层（Python）                       │
│  cssd_data_adapter.py  │  his_surgery_adapter.py            │
└─────────────────────────────────────────────────────────────┘
```

## 核心模块

- **Python 数据适配层**：`src/python/cssd_data_adapter.py`、`src/python/his_surgery_adapter.py`
- **TypeScript 状态机引擎**：`src/ts/engine/pack_state_machine.ts`
- **预检规则引擎**：`src/ts/rules/readiness_checker.ts`
- **推送模块**：`src/ts/push/websocket_push.ts`、`src/ts/push/webhook_push.ts`
- **CLI 管理工具**：`src/ts/cli/index.ts`、`src/python/cli_main.py`
- **Web 大屏可视化**：`src/ts/web/dashboard_html.ts`

## 快速开始

### 安装依赖

```bash
# Python 依赖
pip install -e .

# TypeScript 依赖
npm install
```

### 执行预检

```bash
# 使用 scenario 示例数据执行预检
python -m instrument_readiness_sentry check \
  --cssd data/cssd_packs_scenario.json \
  --surgery data/surgeries_scenario.json \
  --hours 2
```

### 启动 WebSocket 推送服务

```bash
npm run serve
# 或
ts-node src/ts/cli/index.ts serve --port 8080
```

### 生成 HTML 报告

```bash
npm run dashboard
```

## 配置文件说明

配置文件位于 `config/default_config.yaml`：

```yaml
MAX_DISINFECT_DAYS: 7        # 消毒后7天内可用
MIN_HOURS_BEFORE_SURGERY: 2  # 手术前至少2小时必须到达
WEBSOCKET_PORT: 8080         # WebSocket 服务端口
WEBHOOK_URL: ""               # 企业微信 Webhook URL（可选）
data_dir: "./data"            # 数据目录
```

## 目录结构

```
instrument-readiness-sentry/
├── src/
│   ├── python/              # Python 数据适配层
│   │   ├── cssd_data_adapter.py
│   │   ├── his_surgery_adapter.py
│   │   └── cli_main.py
│   └── ts/
│       ├── engine/          # 状态机引擎
│       ├── rules/           # 预检规则引擎
│       ├── push/            # 推送模块
│       ├── cli/             # CLI 工具
│       └── web/             # Web 大屏
├── config/                  # 配置文件
├── data/                    # 示例数据
├── tests/                   # 单元测试
├── examples/                # 使用示例
├── output/                  # HTML 报告输出
├── logs/                    # 日志文件
├── README.md
├── LICENSE
├── .gitignore
└── buymeacoffee.png
```

## License

MIT License

---

## 支持作者

如果您觉得这个项目对您有帮助，欢迎打赏支持！
Wechat:gdgdmp
![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| 币种 | 地址 |
|------|------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |