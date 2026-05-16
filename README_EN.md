# instrument-readiness-sentry

Surgical Instrument Pack Readiness Pre-Check System — Tracks the state machine of instrument packs required for surgeons' next-day surgeries, integrates with CSSD (Central Sterile Supply Department) disinfection records, and automatically pushes "pack status abnormal / pack incomplete / disinfection expired" alerts N hours before surgery, transforming post-hoc discovery into pre-emptive prevention.

## Core Features

- **Instrument Pack Status Tracking**: Integrates with CSSD disinfection records to track instrument pack lifecycle (Disinfecting → Disinfected → In Transit → Arrived at OR → In Use → Being Recovered)
- **Surgery Pre-Check Engine**: Automatically executes pre-checks N hours before surgery, detecting issues like disinfection expiration, completeness, and time window violations
- **Real-Time Push Notifications**: WebSocket real-time push of pre-check results to nurse station displays, WeChat Work / DingTalk Webhook alerts
- **CLI Management Tool**: Execute pre-checks, view reports, and manage configuration via command line

## Technical Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     CLI Management Layer                     │
│  python cli_main.py  │  ts-node src/ts/cli/index.ts         │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                      Push Module Layer                       │
│  websocket_push.ts  │  webhook_push.ts                      │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                   Pre-Check Rules Engine                    │
│  expiration_rules.ts  │  completeness_rules.ts  │  timing   │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                    State Machine Engine                     │
│  pack_state_machine.ts  │  surgery_scheduler.ts              │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                  Data Adapter Layer (Python)               │
│  cssd_data_adapter.py  │  his_surgery_adapter.py            │
└─────────────────────────────────────────────────────────────┘
```

## Core Modules

- **Python Data Adapter Layer**: `src/python/cssd_data_adapter.py`, `src/python/his_surgery_adapter.py`
- **TypeScript State Machine Engine**: `src/ts/engine/pack_state_machine.ts`
- **Pre-Check Rules Engine**: `src/ts/rules/readiness_checker.ts`
- **Push Modules**: `src/ts/push/websocket_push.ts`, `src/ts/push/webhook_push.ts`
- **CLI Management Tools**: `src/ts/cli/index.ts`, `src/python/cli_main.py`
- **Web Dashboard Visualization**: `src/ts/web/dashboard_html.ts`

## Quick Start

### Install Dependencies

```bash
# Python dependencies
pip install -e .

# TypeScript dependencies
npm install
```

### Execute Pre-Check

```bash
# Execute pre-check with scenario example data
python -m instrument_readiness_sentry check \
  --cssd data/cssd_packs_scenario.json \
  --surgery data/surgeries_scenario.json \
  --hours 2
```

### Start WebSocket Push Service

```bash
npm run serve
# or
ts-node src/ts/cli/index.ts serve --port 8080
```

### Generate HTML Report

```bash
npm run dashboard
```

## Configuration File

Configuration file is located at `config/default_config.yaml`:

```yaml
MAX_DISINFECT_DAYS: 7        # Usable within 7 days after disinfection
MIN_HOURS_BEFORE_SURGERY: 2  # Must arrive at least 2 hours before surgery
WEBSOCKET_PORT: 8080         # WebSocket service port
WEBHOOK_URL: ""               # WeChat Work Webhook URL (optional)
data_dir: "./data"            # Data directory
```

## Directory Structure

```
instrument-readiness-sentry/
├── src/
│   ├── python/              # Python data adapter layer
│   │   ├── cssd_data_adapter.py
│   │   ├── his_surgery_adapter.py
│   │   └── cli_main.py
│   └── ts/
│       ├── engine/          # State machine engine
│       ├── rules/           # Pre-check rules engine
│       ├── push/            # Push modules
│       ├── cli/             # CLI tools
│       └── web/             # Web dashboard
├── config/                  # Configuration files
├── data/                    # Example data
├── tests/                   # Unit tests
├── examples/                # Usage examples
├── output/                  # HTML report output
├── logs/                    # Log files
├── README.md
├── LICENSE
├── .gitignore
└── buymeacoffee.png
```

## License

MIT License