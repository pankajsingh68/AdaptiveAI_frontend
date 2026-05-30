# Design Document: PulseCompanion Frontend

## Overview

PulseCompanion Frontend is an adaptive emotional operating system interface that dynamically adjusts its visual presentation, layout density, and interaction patterns based on real-time emotional state data streamed from a backend WebSocket. The system replaces the existing prototype dashboard with a production-ready architecture using Zustand for state management, react-use-websocket for real-time communication, and Framer Motion for smooth UX mode transitions.

The core architectural insight is that the UI is not static — it derives a UX mode (NORMAL, CALM, FOCUSED, OVERLOAD, RECOVERY) from emotional metrics and applies mode-specific styling to the entire component tree via an Adaptive Shell wrapper. This creates a responsive emotional feedback loop where the interface itself becomes a therapeutic tool.

### Key Design Decisions

1. **Zustand over React Context** — The existing `HumanStateContext` uses React Context with `useState`, which causes unnecessary re-renders across the tree. Zustand provides selector-based subscriptions so only affected components re-render.
2. **react-use-websocket over raw WebSocket** — Provides built-in reconnection, heartbeat, and lifecycle management without custom implementation.
3. **Framer Motion AnimatePresence for mode transitions** — Enables 800ms cross-fade transitions between UX modes with layout animations.
4. **Single WebSocket connection with message routing** — One connection distributes to three stores via a message dispatcher, avoiding multiple connections.

## Architecture

```mermaid
graph TD
    subgraph "Next.js App Router"
        A[RootLayout] --> B[WebSocketProvider]
        B --> C[AdaptiveShell]
        C --> D[DashboardPage]
    end

    subgraph "Zustand Stores"
        E[EmotionalStore]
        F[RuntimeStore]
        G[ConversationStore]
    end

    subgraph "WebSocket Layer"
        H[Backend WS Server] -->|ws://localhost:8000/ws/session_id| B
        B -->|emotional_state| E
        B -->|runtime_status| F
        B -->|conversation_message| G
    end

    subgraph "Dashboard Zones"
        D --> I[RuntimeStatusBar - Top Fixed]
        D --> J[ConversationPanel - Left 60%]
        D --> K[RightPanel - Right 40%]
        D --> L[InputBar - Bottom Fixed]
        K --> M[EmotionalStatePanel]
        K --> N[ModeIndicator]
        K --> O[StateTimeline]
    end

    E -->|metrics| C
    F -->|overload/recovery flags| C
    C -->|UX Mode class + transitions| D
```

### UX Mode Derivation Flow

```mermaid
stateDiagram-v2
    [*] --> NORMAL
    NORMAL --> OVERLOAD: overload_detected = true
    NORMAL --> FOCUSED: engagement > 0.6 && stress < 0.5
    NORMAL --> CALM: fallback
    CALM --> OVERLOAD: overload_detected = true
    CALM --> RECOVERY: recovery_mode_active = true
    FOCUSED --> OVERLOAD: overload_detected = true
    OVERLOAD --> RECOVERY: recovery_mode_active = true
    RECOVERY --> NORMAL: stress < 0.4 && cognitive_load < 0.4
    RECOVERY --> CALM: fallback
```

### Priority Evaluation Order

1. **OVERLOAD** — `overload_detected === true`
2. **RECOVERY** — `recovery_mode_active === true && !overload_detected`
3. **NORMAL** — `stress < 0.4 && cognitive_load < 0.4 && !overload && !recovery`
4. **FOCUSED** — `engagement > 0.6 && stress < 0.5 && !overload && !recovery && !normal`
5. **CALM** — fallback (none of the above)

## Components and Interfaces

### Component Hierarchy

```
src/
├── app/
│   ├── layout.tsx              # RootLayout with WebSocketProvider
│   ├── page.tsx                # Redirect to /dashboard
│   ├── dashboard/
│   │   └── page.tsx            # Dashboard page
│   ├── simulation/
│   │   └── page.tsx            # Phase 3 placeholder
│   └── not-found.tsx           # 404 page
├── components/
│   ├── adaptive-shell/
│   │   └── AdaptiveShell.tsx   # UX mode wrapper with Framer Motion
│   ├── dashboard/
│   │   ├── RuntimeStatusBar.tsx
│   │   ├── ConversationPanel.tsx
│   │   ├── EmotionalStatePanel.tsx
│   │   ├── ModeIndicator.tsx
│   │   ├── StateTimeline.tsx
│   │   └── InputBar.tsx
│   ├── messages/
│   │   └── MessageBubble.tsx   # Mode-aware message rendering
│   └── ui/
│       ├── ProgressBar.tsx     # Animated metric bar
│       └── StatusDot.tsx       # Connection status indicator
├── stores/
│   ├── emotional-store.ts
│   ├── runtime-store.ts
│   └── conversation-store.ts
├── providers/
│   └── WebSocketProvider.tsx   # WS connection + message routing
├── lib/
│   ├── utils.ts                # Existing cn() utility
│   ├── ux-mode.ts              # UX mode derivation logic
│   └── ws-messages.ts          # Message parsing + validation
└── types/
    ├── emotional.ts            # Emotional state types
    ├── runtime.ts              # Runtime status types
    ├── conversation.ts         # Message types
    └── ws-messages.ts          # WebSocket message schemas
```

### Component Specifications

#### AdaptiveShell

```typescript
interface AdaptiveShellProps {
  children: React.ReactNode;
}
```

- Subscribes to `EmotionalStore` and `RuntimeStore` via selectors
- Derives UX mode using `deriveUXMode()` from `lib/ux-mode.ts`
- Wraps children in `motion.div` with `animate` prop keyed to mode
- Applies mode-specific CSS classes to the wrapper div
- Transitions opacity, background, spacing over 800ms ease-in-out

#### RuntimeStatusBar

```typescript
interface RuntimeStatusBarProps {}
// Reads from RuntimeStore via useRuntimeStore selectors
```

- Fixed top position (`sticky top-0 z-50`)
- Displays: connection dot, response_mode badge, LLM name, session count, version
- Shows warning icon when `degraded === true`
- Placeholder shimmer for unavailable data

#### ConversationPanel

```typescript
interface ConversationPanelProps {}
// Reads from ConversationStore + RuntimeStore
```

- Scrollable message list with auto-scroll on new messages
- In OVERLOAD mode: shows only the most recent message
- Renders `MessageBubble` for each message

#### MessageBubble

```typescript
interface MessageBubbleProps {
  message: ConversationMessage;
  responseMode: ResponseMode;
  isLatest: boolean;
}
```

- Applies mode-specific styling based on `responseMode`
- Preserves styling from time of receipt (stored in message)
- Handles "silence" mode with animated ellipsis

#### EmotionalStatePanel

```typescript
interface EmotionalStatePanelProps {}
// Reads from EmotionalStore
```

- Five animated progress bars with 300ms transitions
- Color logic: stress > 0.6 → red, cognitive_load > 0.5 → amber
- Displays `dominant_source` badge
- Clamps values to [0, 1]

#### InputBar

```typescript
interface InputBarProps {}
// Reads from RuntimeStore (connection status) + sends via WS
```

- Fixed bottom position
- Max 2000 characters
- Send button enabled only when input has non-whitespace content
- Disabled when disconnected/reconnecting
- Simplified in OVERLOAD mode

#### StateTimeline

```typescript
interface StateTimelineProps {}
// Reads from EmotionalStore history
```

- Displays up to 20 snapshots chronologically
- Each entry: timestamp (HH:MM:SS) + metric mini-bars
- No placeholders for missing entries

#### ModeIndicator

```typescript
interface ModeIndicatorProps {}
// Reads from RuntimeStore
```

- Badge showing current `response_mode` value
- Color-coded per mode

## Data Models

### Zustand Store Schemas

#### EmotionalStore

```typescript
interface EmotionalState {
  stress: number;           // 0.0 - 1.0
  cognitive_load: number;   // 0.0 - 1.0
  engagement: number;       // 0.0 - 1.0
  emotional_openness: number; // 0.0 - 1.0
  recovery_state: number;   // 0.0 - 1.0
  dominant_source: string;  // e.g. "voice_tone", "text_sentiment"
}

interface EmotionalSnapshot {
  state: EmotionalState;
  timestamp: number;        // Date.now()
}

interface EmotionalStoreState {
  // Current values
  stress: number;
  cognitive_load: number;
  engagement: number;
  emotional_openness: number;
  recovery_state: number;
  dominant_source: string;
  
  // History
  history: EmotionalSnapshot[];
  
  // Actions
  updateEmotionalState: (state: Partial<EmotionalState>) => void;
}
```

#### RuntimeStore

```typescript
type ResponseMode = 
  | 'minimal' 
  | 'grounding' 
  | 'supportive' 
  | 'reflective' 
  | 'practical' 
  | 'neutral' 
  | 'silence';

type ConnectionStatus = 'connecting' | 'connected' | 'reconnecting' | 'disconnected';

type UXMode = 'NORMAL' | 'CALM' | 'FOCUSED' | 'OVERLOAD' | 'RECOVERY';

interface RuntimeStoreState {
  // Connection
  connectionStatus: ConnectionStatus;
  
  // Runtime values
  response_mode: ResponseMode;
  overload_detected: boolean;
  recovery_mode_active: boolean;
  conversational_pressure: number; // 0.0 - 1.0
  degraded: boolean;
  
  // System info
  llm_backend: string;
  active_sessions: number;
  version: string;
  
  // Derived
  uxMode: UXMode;
  
  // Actions
  updateRuntime: (data: Partial<RuntimeStoreState>) => void;
  setConnectionStatus: (status: ConnectionStatus) => void;
  setUXMode: (mode: UXMode) => void;
}
```

#### ConversationStore

```typescript
interface ConversationMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  mode: ResponseMode;
  emotional_state_at_time: EmotionalState | null;
}

interface ConversationStoreState {
  messages: ConversationMessage[];
  
  // Actions
  addMessage: (message: ConversationMessage) => void;
  clearMessages: () => void;
}
```

### WebSocket Message Types

```typescript
// Discriminated union for incoming messages
type WSMessage = 
  | WSEmotionalUpdate
  | WSRuntimeUpdate
  | WSConversationMessage;

interface WSEmotionalUpdate {
  type: 'emotional_state';
  data: {
    stress: number;
    cognitive_load: number;
    engagement: number;
    emotional_openness: number;
    recovery_state: number;
    dominant_source: string;
  };
}

interface WSRuntimeUpdate {
  type: 'runtime_status';
  data: {
    response_mode: string;
    overload_detected: boolean;
    recovery_mode_active: boolean;
    conversational_pressure: number;
    degraded: boolean;
    llm_backend?: string;
    active_sessions?: number;
    version?: string;
  };
}

interface WSConversationMessage {
  type: 'conversation_message';
  data: {
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: number;
    mode: string;
    emotional_state_at_time: EmotionalState | null;
  };
}

// Outgoing message
interface WSOutgoingMessage {
  type: 'user_message';
  data: {
    content: string;
    session_id: string;
    timestamp: number;
  };
}
```

### UX Mode Derivation Function

```typescript
function deriveUXMode(
  emotional: Pick<EmotionalStoreState, 'stress' | 'cognitive_load' | 'engagement'>,
  runtime: Pick<RuntimeStoreState, 'overload_detected' | 'recovery_mode_active'>
): UXMode {
  // Priority 1: OVERLOAD
  if (runtime.overload_detected) return 'OVERLOAD';
  
  // Priority 2: RECOVERY
  if (runtime.recovery_mode_active) return 'RECOVERY';
  
  // Priority 3: NORMAL
  if (emotional.stress < 0.4 && emotional.cognitive_load < 0.4) return 'NORMAL';
  
  // Priority 4: FOCUSED
  if (emotional.engagement > 0.6 && emotional.stress < 0.5) return 'FOCUSED';
  
  // Priority 5: CALM (fallback)
  return 'CALM';
}
```

### UX Mode Style Map

| Mode | Background | Opacity | Font Scale | Animations | Layout |
|------|-----------|---------|------------|------------|--------|
| NORMAL | bg-slate-950 | 100% | 1.0x | All enabled | 60/40 split |
| CALM | bg-slate-900 | 100% | 1.0x | Non-essential disabled | 60/40 split |
| FOCUSED | bg-slate-950 | 100% | 1.0x | All enabled | 60/40, non-task hidden |
| OVERLOAD | bg-slate-950 | 100% | 1.25x | All disabled | 100% single panel |
| RECOVERY | bg-slate-900 | 70-100% cycle | 1.0x (18px base) | Breathing only | 75/25 split |

### Message Routing Logic

```typescript
function routeWSMessage(message: WSMessage): void {
  switch (message.type) {
    case 'emotional_state':
      useEmotionalStore.getState().updateEmotionalState(message.data);
      break;
    case 'runtime_status':
      useRuntimeStore.getState().updateRuntime(message.data);
      break;
    case 'conversation_message':
      useConversationStore.getState().addMessage(message.data);
      break;
  }
}
```



## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: UX Mode Derivation Priority

*For any* combination of emotional metric values (stress, cognitive_load, engagement in [0,1]) and runtime flags (overload_detected, recovery_mode_active as booleans), the `deriveUXMode` function SHALL return the highest-priority mode whose condition is satisfied, evaluated in strict order: OVERLOAD → RECOVERY → NORMAL → FOCUSED → CALM.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5, 3.7**

### Property 2: Emotional Metric Clamping

*For any* numeric value received for stress, cognitive_load, engagement, emotional_openness, or recovery_state, the Emotional_Store SHALL store a value clamped to the range [0.0, 1.0] such that values below 0 become 0, values above 1 become 1, and values within range are unchanged.

**Validates: Requirements 2.8, 10.1**

### Property 3: Metric Color Threshold Determination

*For any* stress value in [0,1], the stress bar color SHALL be red if stress > 0.6 and default otherwise; and *for any* cognitive_load value in [0,1], the cognitive_load bar color SHALL be amber if cognitive_load > 0.5 and default otherwise.

**Validates: Requirements 2.3, 2.4, 2.5**

### Property 4: WebSocket Message Routing

*For any* valid WSMessage with type "emotional_state", "runtime_status", or "conversation_message", the message dispatcher SHALL route the message data exclusively to the corresponding store (EmotionalStore, RuntimeStore, or ConversationStore respectively) without modifying other stores.

**Validates: Requirements 1.6**

### Property 5: Invalid Message Rejection

*For any* string that is not valid JSON, or any JSON object that does not conform to the WSMessage discriminated union schema (missing `type` field, unknown type value, or missing required data fields), the message handler SHALL discard the message without modifying any store state.

**Validates: Requirements 1.7, 10.5**

### Property 6: Emotional History Bounded Buffer

*For any* sequence of N emotional state updates received over time, the EmotionalStore history array SHALL contain at most 20 entries, ordered chronologically with the most recent last, and when a new entry is appended to a full buffer, the oldest entry SHALL be removed.

**Validates: Requirements 8.1, 8.2, 10.4**

### Property 7: Conversation Buffer Bounded at 200

*For any* sequence of conversation messages received, the ConversationStore messages array SHALL contain at most 200 entries, and when a new message is appended to a full buffer, the oldest message SHALL be removed.

**Validates: Requirements 10.3**

### Property 8: Message Chronological Ordering

*For any* sequence of messages added to the ConversationStore, the messages array SHALL maintain chronological order such that for any two adjacent messages at indices i and i+1, messages[i].timestamp <= messages[i+1].timestamp.

**Validates: Requirements 7.6**

### Property 9: Message Mode Preservation

*For any* message stored in the ConversationStore, the message's `mode` field SHALL equal the response_mode that was active at the time the message was received, regardless of subsequent response_mode changes.

**Validates: Requirements 7.7**

### Property 10: Timestamp Formatting

*For any* valid Unix timestamp (milliseconds), the timeline formatting function SHALL produce a string matching the pattern HH:MM:SS where HH is 00-23, MM is 00-59, and SS is 00-59, representing the local time.

**Validates: Requirements 8.3**

### Property 11: LLM Backend Name Truncation

*For any* string representing the LLM backend name, if the string length exceeds 32 characters, the displayed value SHALL be the first 32 characters followed by an ellipsis ("…"); if 32 characters or fewer, the full string SHALL be displayed unchanged.

**Validates: Requirements 6.3**

### Property 12: Input Send Button State

*For any* string in the input field, the send button SHALL be enabled if and only if the string contains at least one non-whitespace character (i.e., `string.trim().length > 0`).

**Validates: Requirements 9.1**

### Property 13: Sent Message Structure

*For any* non-whitespace message content submitted by the user, the ConversationStore SHALL receive a message object with a non-empty `id` string, `role` equal to "user", `content` equal to the submitted text, and a `timestamp` that is a valid number greater than 0.

**Validates: Requirements 9.4**

### Property 14: OVERLOAD Mode Shows Only Latest Message

*For any* non-empty message array in the ConversationStore, when UX_Mode is OVERLOAD, the ConversationPanel SHALL render exactly one message, and that message SHALL be the last element of the messages array.

**Validates: Requirements 5.5**

### Property 15: Metric Indicator Proportionality

*For any* two metric values a and b where 0 ≤ a < b ≤ 1, the visual indicator size for value b SHALL be greater than or equal to the visual indicator size for value a (monotonically non-decreasing mapping).

**Validates: Requirements 8.5**

## Error Handling

### WebSocket Errors

| Error Scenario | Handling Strategy |
|---|---|
| Connection refused | Set status to "connecting", begin retry loop (3s interval, max 5 attempts) |
| All retries exhausted | Set status to "disconnected", show persistent indicator |
| Invalid JSON received | Log to console, discard message, no store update |
| Schema validation failure | Log to console with message type info, discard, no store update |
| Connection dropped mid-session | Set status to "reconnecting", begin retry loop |

### Store Update Errors

| Error Scenario | Handling Strategy |
|---|---|
| Metric value out of range | Clamp to [0.0, 1.0] before storing |
| Missing required fields | Discard entire message, retain current state |
| Unknown message type | Log warning, discard message |
| Unknown response_mode value | Store as-is, MessageBubble falls back to default styling |
| Unknown UX mode derived | Fall back to NORMAL mode styling |

### UI Resilience

| Error Scenario | Handling Strategy |
|---|---|
| Store not yet hydrated | Show placeholder/skeleton UI elements |
| Runtime data unavailable | Display shimmer placeholders in RuntimeStatusBar |
| Empty message history | Show empty state in ConversationPanel |
| Session storage unavailable | Generate new UUID, proceed without persistence |

### Graceful Degradation

- If WebSocket never connects, the UI renders in NORMAL mode with placeholder data
- If emotional data stops arriving, the last known state persists (no mode flicker)
- If runtime flags are missing, `overload_detected` and `recovery_mode_active` default to `false`

## Testing Strategy

### Property-Based Testing

**Library:** [fast-check](https://github.com/dubzzz/fast-check) (TypeScript PBT library)

**Configuration:**
- Minimum 100 iterations per property test
- Each test tagged with: `Feature: pulse-companion-frontend, Property {N}: {title}`

**Properties to implement as PBT:**

| Property | Target Function/Module | Generator Strategy |
|---|---|---|
| 1: UX Mode Priority | `deriveUXMode()` | Arbitrary floats [0,1] for metrics + booleans for flags |
| 2: Metric Clamping | `EmotionalStore.updateEmotionalState()` | Arbitrary floats [-10, 10] for each metric |
| 3: Color Thresholds | `getMetricColor()` | Arbitrary floats [0,1] for stress and cognitive_load |
| 4: Message Routing | `routeWSMessage()` | Arbitrary valid WSMessage objects |
| 5: Invalid Rejection | `parseWSMessage()` | Arbitrary strings + malformed objects |
| 6: History Buffer | `EmotionalStore` history management | Arbitrary sequences of emotional states |
| 7: Conversation Buffer | `ConversationStore` message management | Arbitrary sequences of messages (up to 250) |
| 8: Chronological Order | `ConversationStore.addMessage()` | Arbitrary message sequences with timestamps |
| 9: Mode Preservation | `ConversationStore.addMessage()` | Messages with varying modes |
| 10: Timestamp Format | `formatTimestamp()` | Arbitrary integers [0, 2^53] |
| 11: Name Truncation | `truncateName()` | Arbitrary strings [0, 100] chars |
| 12: Send Button State | `isInputValid()` | Arbitrary strings including whitespace-only |
| 13: Message Structure | `createUserMessage()` | Arbitrary non-whitespace strings |
| 14: OVERLOAD Latest | `getVisibleMessages()` | Arbitrary message arrays + UX mode |
| 15: Indicator Proportionality | `getIndicatorSize()` | Pairs of floats [0,1] where a < b |

### Unit Tests (Example-Based)

- WebSocket connection URL construction with session_id
- Session_ID generation when missing from sessionStorage
- Session_ID reuse when present in sessionStorage
- Reconnection timing (3s interval, max 5 attempts)
- Connection status transitions (connecting → connected → disconnected)
- Component rendering: 5 metric bars present
- Fixed color assignments (engagement=blue, openness=purple, recovery=green)
- Dominant source badge rendering
- RuntimeStatusBar connection dot colors (green/amber/red)
- Response mode badge text rendering
- Degraded warning icon visibility
- Placeholder rendering for unavailable data
- Mode-specific message styling (grounding, minimal, supportive, reflective, silence)
- Mobile layout collapse at < 768px
- Route redirects (/ → /dashboard)
- 404 page for undefined routes
- Store initialization with default values

### Integration Tests

- Full WebSocket message flow: connect → receive message → store update → component re-render
- UX mode transition: emotional state change → mode derivation → shell animation → layout change
- Message send flow: input → WebSocket send → store append → panel render
- Reconnection flow: disconnect → retry → reconnect → resume updates

### Visual/Manual Testing

- 800ms mode transition animations (smooth, no jank)
- RECOVERY breathing animation (70-100% opacity, 4s cycle)
- Glassmorphism limited to one panel per viewport
- Contrast ratio ≥ 4.5:1 for all text
- Touch targets ≥ 44×44px on mobile
- No saturated glow > 0.3 opacity
- Frame rate ≥ 30fps during animations
