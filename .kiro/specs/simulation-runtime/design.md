# Design Document: Simulation Playground & Runtime Visualization

## Overview

This feature extends PulseCompanion with two new pages — a Simulation Playground (`/simulation`) for injecting emotional states and observing real-time policy adaptation, and a Runtime Graph (`/runtime`) for visualizing the live voice pipeline as a directed node graph. The architecture introduces Zustand for simulation state management, a local policy engine for instant preview, recharts for timeline visualization, ReactFlow for pipeline graphs, and a mock WebSocket server for independent development.

### Key Design Decisions

1. **Zustand for Simulation Store** — Provides selector-based subscriptions so slider adjustments only re-render affected components, not the entire page. Consistent with the existing Phase 2 store pattern.
2. **Local Policy Engine as Pure Function** — The `deriveResponsePolicy()` function replicates backend `ResponsePolicyEngine` rules client-side, enabling instant preview without network latency. Pure function design makes it trivially testable.
3. **ReactFlow with Fixed Layout** — Pipeline nodes use pre-computed positions (no dagre/auto-layout needed). Drag is disabled to maintain a consistent left-to-right reading order.
4. **Mock WebSocket Server as Standalone Script** — A Node.js script in `scripts/mock-ws-server.js` emits fake pipeline events, decoupling frontend development from backend availability.
5. **Top Navigation Supplements NavigationRail** — The TopNavigation bar is added as the primary navigation for the new pages while preserving the existing NavigationRail for backward compatibility. The layout conditionally renders both.

## Architecture

```mermaid
graph TD
    subgraph "Next.js App Router"
        A[RootLayout] --> B[TopNavigation]
        A --> C[Page Content]
    end

    subgraph "Simulation Page /simulation"
        C --> D[SimulationPlayground]
        D --> E[ScenarioPresetSelector]
        D --> F[SignalSliders x5]
        D --> G[ResponsePreview]
        D --> H[InjectSignalButton]
        D --> I[StateTimelineChart]
    end

    subgraph "Runtime Page /runtime"
        C --> J[RuntimeGraph]
        J --> K[ReactFlow Canvas]
        K --> L[PipelineNode x10]
        K --> M[Directed Edges x9]
    end

    subgraph "State Management"
        N[SimulationStore - Zustand]
        O[PolicyEngine - Pure Function]
    end

    subgraph "WebSocket Layer"
        P[Backend WS / Mock WS Server]
        P -->|pipeline_event| J
        H -->|emotional_state| P
    end

    F -->|setValue| N
    E -->|applyPreset| N
    N -->|signals| O
    O -->|policy params| G
    N -->|history| I
```

### Policy Engine Derivation Flow

```mermaid
stateDiagram-v2
    [*] --> EvaluateMode
    EvaluateMode --> minimal: stress > 0.75
    EvaluateMode --> grounding: cognitive_load > 0.70 AND stress > 0.60
    EvaluateMode --> supportive: stress > 0.50 AND engagement < 0.40
    EvaluateMode --> reflective: engagement > 0.60 AND stress < 0.40
    EvaluateMode --> practical: cognitive_load > 0.50 AND engagement > 0.50
    EvaluateMode --> neutral: fallback

    minimal --> DeriveParams
    grounding --> DeriveParams
    supportive --> DeriveParams
    reflective --> DeriveParams
    practical --> DeriveParams
    neutral --> DeriveParams

    DeriveParams --> [*]
```

**Mode Priority Order** (evaluated top-to-bottom, first match wins):
1. `minimal` — stress > 0.75
2. `grounding` — cognitive_load > 0.70 AND stress > 0.60
3. `supportive` — stress > 0.50 AND engagement < 0.40
4. `reflective` — engagement > 0.60 AND stress < 0.40
5. `practical` — cognitive_load > 0.50 AND engagement > 0.50
6. `neutral` — fallback (none of the above)

### Pipeline Node Status Flow

```mermaid
stateDiagram-v2
    [*] --> never_fired: No event received
    never_fired --> active: Event received
    active --> idle: 2s elapsed
    idle --> stale: 10s elapsed
    active --> active: New event received
    idle --> active: New event received
    stale --> active: New event received
```

## Components and Interfaces

### File Structure

```
src/
├── app/
│   ├── layout.tsx                    # Updated: adds TopNavigation
│   ├── simulation/
│   │   └── page.tsx                  # SimulationPlayground page
│   └── runtime/
│       └── page.tsx                  # RuntimeGraph page
├── components/
│   ├── TopNavigation.tsx             # Horizontal top nav bar
│   ├── simulation/
│   │   ├── ScenarioPresetSelector.tsx
│   │   ├── SignalSlider.tsx
│   │   ├── ResponsePreview.tsx
│   │   ├── InjectSignalButton.tsx
│   │   └── StateTimelineChart.tsx
│   └── runtime/
│       ├── RuntimeGraph.tsx
│       └── PipelineNode.tsx          # Custom ReactFlow node
├── stores/
│   └── simulation-store.ts           # Zustand store for simulation state
├── lib/
│   ├── policy-engine.ts              # Local policy engine (pure functions)
│   ├── signal-stability.ts           # Stability computation
│   └── pipeline-status.ts            # Node status derivation
├── types/
│   ├── simulation.ts                 # Simulation types
│   └── pipeline.ts                   # Pipeline/runtime types
└── scripts/
    └── mock-ws-server.js             # Mock WebSocket server (Node.js)
```

### Component Specifications

#### TopNavigation

```typescript
// src/components/TopNavigation.tsx
'use client';

interface NavLink {
  id: string;
  label: string;
  href: string;
  icon: React.ReactNode;
}

// Fixed horizontal bar, z-50, min touch target 44x44px
// Active link indicated by bottom border + color change
// Links: Dashboard (/), Voice (/interaction), Simulation (/simulation), Runtime (/runtime)
```

#### SimulationPlayground (Page)

```typescript
// src/app/simulation/page.tsx
// Composes: ScenarioPresetSelector, SignalSlider x5, ResponsePreview, InjectSignalButton, StateTimelineChart
// Reads from SimulationStore via selectors
// Passes signal values through PolicyEngine for preview
```

#### SignalSlider

```typescript
interface SignalSliderProps {
  label: string;
  signalKey: 'stress' | 'cognitive_load' | 'engagement' | 'openness' | 'recovery';
  value: number;
  onChange: (value: number) => void;
}

// Range input: min=0, max=1, step=0.01
// Displays numeric value adjacent to slider (2 decimal places)
// Calls onChange synchronously on input event
```

#### ScenarioPresetSelector

```typescript
interface ScenarioPresetSelectorProps {
  activePreset: ScenarioPresetName;
  onSelect: (preset: ScenarioPresetName) => void;
}

// Renders 6 preset buttons: HIGH_STRESS, OVERLOAD, RECOVERY, LATE_NIGHT, FOCUS, Custom
// Highlights active preset
// Custom is auto-selected when user manually adjusts sliders
```

#### ResponsePreview

```typescript
interface ResponsePreviewProps {
  policy: ResponsePolicy;
}

// Displays: mode, sentences, questions, pacing, silence
// Each as label + value pair
// Applies framer-motion transition on mode change
```

#### InjectSignalButton

```typescript
interface InjectSignalButtonProps {
  signals: SignalValues;
  isConnected: boolean;
  onInject: () => void;
}

// Disabled when isConnected is false
// Sends emotional_state message via WebSocket on click
// Appends snapshot to history on success
```

#### StateTimelineChart

```typescript
interface StateTimelineChartProps {
  history: SignalSnapshot[];
}

// recharts LineChart, max 30 data points
// 5 lines: stress (red), cognitive_load (amber), engagement (blue), recovery (green), signal_stability (grey)
// X-axis: relative time (seconds ago), Y-axis: 0.0–1.0
// Smooth animation on data update
```

#### RuntimeGraph (Page)

```typescript
// src/app/runtime/page.tsx
// ReactFlow canvas with 10 PipelineNodes + 9 directed edges
// Fixed horizontal layout, no drag
// Connects to WebSocket for pipeline_event messages
// Re-evaluates node status every 1 second
```

#### PipelineNode (Custom ReactFlow Node)

```typescript
interface PipelineNodeData {
  label: string;
  status: NodeStatus;
  lastEventTime: number | null;
}

type NodeStatus = 'active' | 'idle' | 'stale' | 'never_fired';

// Background colors: active=green, idle=amber, stale=red, never_fired=grey
// Displays stage name as label
```

## Data Models

### Simulation Types

```typescript
// src/types/simulation.ts

export type SignalKey = 'stress' | 'cognitive_load' | 'engagement' | 'openness' | 'recovery';

export interface SignalValues {
  stress: number;         // 0.0 - 1.0
  cognitive_load: number; // 0.0 - 1.0
  engagement: number;     // 0.0 - 1.0
  openness: number;       // 0.0 - 1.0
  recovery: number;       // 0.0 - 1.0
}

export interface SignalSnapshot {
  signals: SignalValues;
  timestamp: number;       // Date.now()
  stability: number;       // Computed: 1 - stddev(signals), clamped [0, 1]
}

export type ScenarioPresetName =
  | 'HIGH_STRESS'
  | 'OVERLOAD'
  | 'RECOVERY'
  | 'LATE_NIGHT'
  | 'FOCUS'
  | 'Custom';

export interface ScenarioPreset {
  name: ScenarioPresetName;
  values: SignalValues;
}

export type ResponseMode = 'minimal' | 'grounding' | 'supportive' | 'reflective' | 'practical' | 'neutral';

export type Pacing = 'slow' | 'moderate' | 'normal';

export interface ResponsePolicy {
  mode: ResponseMode;
  sentences: number;
  questions: number;
  pacing: Pacing;
  silence: boolean;
}
```

### Pipeline Types

```typescript
// src/types/pipeline.ts

export type PipelineStage =
  | 'VAD'
  | 'Transcription'
  | 'Prosody'
  | 'Fusion'
  | 'Policy'
  | 'Prompt'
  | 'LLM'
  | 'Enforcer'
  | 'TTS'
  | 'Output';

export type NodeStatus = 'active' | 'idle' | 'stale' | 'never_fired';

export interface PipelineEvent {
  type: 'pipeline_event';
  stage: PipelineStage;
  lineage_id: string;
  timestamp: number;
}

export interface PipelineNodeState {
  stage: PipelineStage;
  status: NodeStatus;
  lastEventTime: number | null;
  lastLineageId: string | null;
}
```

### Zustand Store: SimulationStore

```typescript
// src/stores/simulation-store.ts

import { create } from 'zustand';
import { SignalValues, SignalKey, ScenarioPresetName, SignalSnapshot } from '@/types/simulation';

interface SimulationStoreState {
  // Current signal values
  signals: SignalValues;

  // Active preset
  activePreset: ScenarioPresetName;

  // History (max 30 snapshots)
  history: SignalSnapshot[];

  // Actions
  setSignal: (key: SignalKey, value: number) => void;
  applyPreset: (preset: ScenarioPresetName) => void;
  resetToDefaults: () => void;
  addSnapshot: (snapshot: SignalSnapshot) => void;
}

const DEFAULT_SIGNALS: SignalValues = {
  stress: 0.5,
  cognitive_load: 0.5,
  engagement: 0.5,
  openness: 0.5,
  recovery: 0.5,
};

const MAX_HISTORY = 30;
```

### Scenario Preset Definitions

```typescript
// src/lib/policy-engine.ts (partial)

export const SCENARIO_PRESETS: Record<Exclude<ScenarioPresetName, 'Custom'>, SignalValues> = {
  HIGH_STRESS: { stress: 0.80, cognitive_load: 0.70, engagement: 0.30, openness: 0.20, recovery: 0.20 },
  OVERLOAD:    { stress: 0.90, cognitive_load: 0.85, engagement: 0.20, openness: 0.10, recovery: 0.10 },
  RECOVERY:    { stress: 0.30, cognitive_load: 0.30, engagement: 0.60, openness: 0.75, recovery: 0.75 },
  LATE_NIGHT:  { stress: 0.50, cognitive_load: 0.65, engagement: 0.25, openness: 0.40, recovery: 0.40 },
  FOCUS:       { stress: 0.20, cognitive_load: 0.40, engagement: 0.85, openness: 0.70, recovery: 0.70 },
};
```

### Policy Engine (Pure Functions)

```typescript
// src/lib/policy-engine.ts

export function deriveResponseMode(signals: SignalValues): ResponseMode {
  const { stress, cognitive_load, engagement } = signals;

  // Priority order — first match wins
  if (stress > 0.75) return 'minimal';
  if (cognitive_load > 0.70 && stress > 0.60) return 'grounding';
  if (stress > 0.50 && engagement < 0.40) return 'supportive';
  if (engagement > 0.60 && stress < 0.40) return 'reflective';
  if (cognitive_load > 0.50 && engagement > 0.50) return 'practical';
  return 'neutral';
}

export function deriveSentenceCount(mode: ResponseMode): number {
  const map: Record<ResponseMode, number> = {
    minimal: 1,
    grounding: 2,
    supportive: 2,
    reflective: 3,
    practical: 2,
    neutral: 2,
  };
  return map[mode];
}

export function deriveQuestionAllowance(mode: ResponseMode): number {
  const map: Record<ResponseMode, number> = {
    minimal: 0,
    grounding: 0,
    supportive: 1,
    reflective: 1,
    practical: 1,
    neutral: 1,
  };
  return map[mode];
}

export function derivePacing(signals: SignalValues): Pacing {
  const { stress, cognitive_load, engagement } = signals;
  if (stress > 0.60 || cognitive_load > 0.70) return 'slow';
  if (engagement > 0.50) return 'moderate';
  return 'normal';
}

export function deriveSilenceAllowance(signals: SignalValues): boolean {
  return signals.stress > 0.70 || signals.recovery > 0.60;
}

export function deriveResponsePolicy(signals: SignalValues): ResponsePolicy {
  const mode = deriveResponseMode(signals);
  return {
    mode,
    sentences: deriveSentenceCount(mode),
    questions: deriveQuestionAllowance(mode),
    pacing: derivePacing(signals),
    silence: deriveSilenceAllowance(signals),
  };
}
```

### Signal Stability Computation

```typescript
// src/lib/signal-stability.ts

export function computeSignalStability(signals: SignalValues): number {
  const values = [signals.stress, signals.cognitive_load, signals.engagement, signals.openness, signals.recovery];
  const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
  const variance = values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / values.length;
  const stddev = Math.sqrt(variance);
  return Math.max(0, Math.min(1, 1 - stddev));
}
```

### Pipeline Node Status Derivation

```typescript
// src/lib/pipeline-status.ts

export function deriveNodeStatus(lastEventTime: number | null, now: number): NodeStatus {
  if (lastEventTime === null) return 'never_fired';
  const elapsed = (now - lastEventTime) / 1000; // seconds
  if (elapsed < 2) return 'active';
  if (elapsed <= 10) return 'idle';
  return 'stale';
}

export function getStatusColor(status: NodeStatus): string {
  const colors: Record<NodeStatus, string> = {
    active: '#22c55e',      // green-500
    idle: '#f59e0b',        // amber-500
    stale: '#ef4444',       // red-500
    never_fired: '#6b7280', // grey-500
  };
  return colors[status];
}
```

### Lineage ID Display

```typescript
// src/lib/pipeline-status.ts

export function formatLineageId(lineageId: string | null): string | null {
  if (!lineageId) return null;
  return lineageId.substring(0, 8);
}
```

### WebSocket Message Types (Simulation)

```typescript
// Outgoing: inject signal
interface WSInjectSignal {
  type: 'emotional_state';
  data: SignalValues;
}

// Incoming: pipeline event (for Runtime Graph)
interface WSPipelineEvent {
  type: 'pipeline_event';
  stage: PipelineStage;
  lineage_id: string;
  timestamp: number;
}
```

### Mock WebSocket Server

```javascript
// scripts/mock-ws-server.js
// Standalone Node.js script using 'ws' package
// - Listens on ws://localhost:8080
// - On client connect: begins emitting pipeline_event messages
// - Generates new UUID lineage_id per simulated utterance
// - Emits events for all 10 stages in sequential order
// - Configurable interval via EMIT_INTERVAL_MS env var (default: 500ms)
// - Starts emitting within 1 second of connection
```

### ReactFlow Node Layout

```typescript
// Fixed positions for 10 pipeline nodes (left to right)
const PIPELINE_LAYOUT = [
  { id: 'VAD',           position: { x: 0,   y: 100 } },
  { id: 'Transcription', position: { x: 180, y: 100 } },
  { id: 'Prosody',       position: { x: 360, y: 100 } },
  { id: 'Fusion',        position: { x: 540, y: 100 } },
  { id: 'Policy',        position: { x: 720, y: 100 } },
  { id: 'Prompt',        position: { x: 900, y: 100 } },
  { id: 'LLM',           position: { x: 1080, y: 100 } },
  { id: 'Enforcer',      position: { x: 1260, y: 100 } },
  { id: 'TTS',           position: { x: 1440, y: 100 } },
  { id: 'Output',        position: { x: 1620, y: 100 } },
];

// 9 directed edges connecting sequential nodes
const PIPELINE_EDGES = PIPELINE_LAYOUT.slice(0, -1).map((node, i) => ({
  id: `edge-${node.id}-${PIPELINE_LAYOUT[i + 1].id}`,
  source: node.id,
  target: PIPELINE_LAYOUT[i + 1].id,
  animated: false, // set to true when data flows
  label: '',       // set to first 8 chars of lineage_id when available
}));
```

## Error Handling

### Policy Engine Errors

| Error Scenario | Handling Strategy |
|---|---|
| Signal value out of [0, 1] range | Clamp to [0.0, 1.0] before computation |
| Unknown preset name | No-op, retain current signal values |
| NaN signal value | Treat as 0.5 (default) |

### WebSocket Errors (Simulation)

| Error Scenario | Handling Strategy |
|---|---|
| Connection refused (inject) | Disable inject button, show disconnected indicator |
| Send failure | Log error, do not append to history |
| Invalid incoming pipeline event | Discard, do not update node state |

### Runtime Graph Errors

| Error Scenario | Handling Strategy |
|---|---|
| Unknown pipeline stage in event | Discard event, log warning |
| Malformed lineage_id | Display edge without label |
| WebSocket disconnect | Show disconnected banner, nodes decay to stale over time |

### Store Errors

| Error Scenario | Handling Strategy |
|---|---|
| History exceeds 30 entries | Remove oldest entry before appending |
| Concurrent slider updates | Zustand handles atomic updates; last write wins |
| Store not hydrated | Initialize with defaults (all signals at 0.5) |

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Policy Engine Mode Derivation Priority

*For any* combination of signal values (stress, cognitive_load, engagement, openness, recovery) each in [0.0, 1.0], the `deriveResponseMode` function SHALL return the highest-priority mode whose condition is satisfied, evaluated in strict order: minimal → grounding → supportive → reflective → practical → neutral.

**Validates: Requirements 5.3**

### Property 2: Policy Engine Sentence and Question Derivation

*For any* valid ResponseMode, the `deriveSentenceCount` function SHALL return a value within the specified range for that mode (minimal=1, grounding=2, supportive=2–3, reflective=3–4, practical=2–3, neutral=2), and the `deriveQuestionAllowance` function SHALL return a value within the specified range (minimal=0, grounding=0, supportive=1, reflective=1–2, practical=1, neutral=1).

**Validates: Requirements 5.4, 5.5**

### Property 3: Policy Engine Pacing Derivation

*For any* signal values (stress, cognitive_load, engagement) each in [0.0, 1.0], the `derivePacing` function SHALL return 'slow' if stress > 0.60 OR cognitive_load > 0.70, 'moderate' if engagement > 0.50 (and slow conditions not met), and 'normal' otherwise.

**Validates: Requirements 5.6**

### Property 4: Policy Engine Silence Derivation

*For any* signal values where stress and recovery are each in [0.0, 1.0], the `deriveSilenceAllowance` function SHALL return true if and only if stress > 0.70 OR recovery > 0.60.

**Validates: Requirements 5.7**

### Property 5: Simulation Store History Bounded Buffer

*For any* sequence of N signal snapshots appended to the SimulationStore, the history array SHALL contain at most 30 entries, ordered chronologically with the most recent last, and when a new entry is appended to a full buffer, the oldest entry SHALL be removed.

**Validates: Requirements 1.4, 8.5**

### Property 6: Scenario Preset Application

*For any* named scenario preset (HIGH_STRESS, OVERLOAD, RECOVERY, LATE_NIGHT, FOCUS), applying the preset SHALL set the store's signal values to exactly the predefined values for that preset as specified in the SCENARIO_PRESETS mapping.

**Validates: Requirements 4.2, 4.3, 4.4, 4.5, 4.6**

### Property 7: Preset-to-Custom Transition

*For any* active non-Custom preset and any subsequent manual signal adjustment (changing any signal to any value in [0.0, 1.0]), the active preset indicator SHALL switch to 'Custom'.

**Validates: Requirements 4.7**

### Property 8: Signal Stability Computation

*For any* five signal values each in [0.0, 1.0], the `computeSignalStability` function SHALL return a value equal to max(0, min(1, 1 - stddev(signals))), where stddev is the population standard deviation of the five values.

**Validates: Requirements 8.6**

### Property 9: Pipeline Node Status Color Derivation

*For any* elapsed time value (or null representing never_fired), the `deriveNodeStatus` function SHALL return 'active' if elapsed < 2s, 'idle' if 2s ≤ elapsed ≤ 10s, 'stale' if elapsed > 10s, and 'never_fired' if lastEventTime is null.

**Validates: Requirements 10.1, 10.2, 10.3, 10.4**

### Property 10: Lineage ID Truncation

*For any* non-null lineage_id string, the `formatLineageId` function SHALL return the first 8 characters of the string; and for any null input, it SHALL return null.

**Validates: Requirements 11.1, 11.3**

### Property 11: Signal Slider Store Synchronization

*For any* signal key and any value in [0.0, 1.0], calling `setSignal(key, value)` on the SimulationStore SHALL result in `store.signals[key]` equaling the provided value.

**Validates: Requirements 1.3, 3.3**

### Property 12: Inject Signal Message Structure

*For any* signal values (each in [0.0, 1.0]) present in the SimulationStore at the time of injection, the WebSocket message sent SHALL be a JSON object with type 'emotional_state' and data containing all five signal values matching the store's current values.

**Validates: Requirements 7.2**

## Testing Strategy

### Property-Based Testing

**Library:** [fast-check](https://github.com/dubzzz/fast-check) (TypeScript PBT library)

**Configuration:**
- Minimum 100 iterations per property test
- Each test tagged with: `Feature: simulation-runtime, Property {N}: {title}`

| Property | Target Function/Module | Generator Strategy |
|---|---|---|
| 1: Mode Derivation Priority | `deriveResponseMode()` | Arbitrary floats [0,1] for all 5 signals |
| 2: Sentence & Question Derivation | `deriveSentenceCount()`, `deriveQuestionAllowance()` | Arbitrary ResponseMode from enum |
| 3: Pacing Derivation | `derivePacing()` | Arbitrary floats [0,1] for stress, cognitive_load, engagement |
| 4: Silence Derivation | `deriveSilenceAllowance()` | Arbitrary floats [0,1] for stress and recovery |
| 5: History Bounded Buffer | `SimulationStore.addSnapshot()` | Arbitrary sequences of 1–50 snapshots |
| 6: Preset Application | `applyPreset()` | Arbitrary preset name from enum (excluding Custom) |
| 7: Preset-to-Custom | `setSignal()` after `applyPreset()` | Arbitrary preset + arbitrary signal key + arbitrary value |
| 8: Signal Stability | `computeSignalStability()` | Arbitrary 5 floats [0,1] |
| 9: Node Status Color | `deriveNodeStatus()` | Arbitrary elapsed time [0, 60000]ms or null |
| 10: Lineage ID Truncation | `formatLineageId()` | Arbitrary strings [0, 100] chars or null |
| 11: Slider Store Sync | `SimulationStore.setSignal()` | Arbitrary signal key + arbitrary float [0,1] |
| 12: Inject Message Structure | Message construction logic | Arbitrary 5 floats [0,1] |

### Unit Tests (Example-Based)

- Store initialization: all signals at 0.5, preset is 'Custom', history is empty
- TopNavigation renders 4 links with correct hrefs
- TopNavigation active link styling matches current route
- SimulationPlayground renders all sections (presets, sliders, preview, timeline)
- SignalSlider has min=0, max=1, step=0.01
- ResponsePreview displays all 5 parameters with labels
- InjectSignalButton disabled when disconnected
- StateTimelineChart renders 5 colored lines
- RuntimeGraph renders 10 nodes and 9 edges
- PipelineNode displays correct background color per status
- Edge label shows first 8 chars of lineage_id
- Edge has no label when lineage_id is null
- Mock WS server emits events within 1 second of connection

### Integration Tests

- Slider adjustment → store update → policy recomputation → preview update (synchronous)
- Preset selection → all sliders update → preview updates
- Inject signal → WebSocket send → history append → timeline update
- Pipeline event received → node status update → color change
- WebSocket disconnect → inject button disabled → nodes decay to stale

### Visual/Manual Testing

- Mode change transition animation in ResponsePreview
- StateTimelineChart smooth animation on new data point
- ReactFlow edge animation on active data flow
- TopNavigation touch targets ≥ 44x44px
- Responsive layout on mobile viewports
- Node status color transitions (green → amber → red)
