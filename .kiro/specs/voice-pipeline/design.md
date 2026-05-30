# Design Document: Voice Pipeline Integration (Phase 2)

## Overview

Voice Pipeline Integration adds a `/voice` route to the PulseCompanion frontend enabling real-time bidirectional voice communication. The system captures microphone audio via an AudioWorklet, streams 16kHz mono 16-bit PCM over a dedicated Voice WebSocket (`ws://localhost:8000/voice/{session_id}`), receives synthesized WAV audio and modulation metadata, and renders live dual-waveform visualizations, transcription, and emotional voice indicators.

The architecture follows the existing NavigationRail + CompactSidebar layout pattern, placing voice interaction components (waveforms, controls, transcription) in the main content area and the EmotionalVoiceIndicator in the sidebar.

### Key Design Decisions

1. **Dedicated Voice WebSocket** — Separate from the existing emotional/runtime WebSocket to isolate binary audio streaming from JSON message routing. The voice endpoint handles both binary PCM upload and JSON event download on a single connection.
2. **AudioWorklet over ScriptProcessorNode** — AudioWorklet runs on a dedicated audio thread, avoiding main-thread jank during real-time audio processing. No fallback to the deprecated ScriptProcessorNode.
3. **AnalyserNode for waveforms** — Real frequency/time-domain data from Web Audio AnalyserNode ensures waveforms reflect actual audio, never random values.
4. **Zustand voice store** — A dedicated `useVoiceStore` manages voice session state (connection, playback, modulation) with selector-based subscriptions to minimize re-renders.
5. **Interruption via AudioBufferSourceNode.stop()** — Immediate playback termination when user speech is detected, with chunk queue flushing.
6. **Shared modulation interface** — Modulation data from VoiceOutputEvents is exposed through the voice store, accessible by both the EmotionalVoiceIndicator and any connected emotional dashboard components.

## Architecture

```mermaid
graph TD
    subgraph "Next.js App Router - /voice"
        A[VoicePage] --> B[NavigationRail]
        A --> C[VoiceSessionPanel]
        A --> D[VoiceSidebar]
    end

    subgraph "VoiceSessionPanel"
        C --> E[WaveformVisualizer - User]
        C --> F[WaveformVisualizer - System]
        C --> G[TranscriptionDisplay]
        C --> H[VoiceControls]
    end

    subgraph "VoiceSidebar"
        D --> I[EmotionalVoiceIndicator]
    end

    subgraph "Hooks Layer"
        J[useVoicePipeline] --> K[useAudioCapture]
        J --> L[useAudioPlayback]
        J --> M[Voice WebSocket]
    end

    subgraph "Audio Graph"
        N[Microphone] --> O[AudioWorkletNode]
        O --> P[AnalyserNode - Input]
        P --> Q[PCM Binary → WebSocket]
        
        R[WebSocket WAV] --> S[decodeAudioData]
        S --> T[AudioBufferSourceNode]
        T --> U[AnalyserNode - Output]
        U --> V[AudioContext.destination]
    end

    K --> N
    L --> R
    E --> P
    F --> U
```

### Voice Session State Machine

```mermaid
stateDiagram-v2
    [*] --> IDLE
    IDLE --> CONNECTING: start()
    CONNECTING --> CONNECTED: ws.onopen
    CONNECTING --> DISCONNECTED: retries exhausted
    CONNECTED --> CAPTURING: activateCapture()
    CAPTURING --> CONNECTED: deactivateCapture()
    CONNECTED --> RECONNECTING: ws.onclose unexpected
    CAPTURING --> RECONNECTING: ws.onclose unexpected
    RECONNECTING --> CONNECTED: ws.onopen
    RECONNECTING --> DISCONNECTED: retries exhausted
    CONNECTED --> IDLE: stop()
    CAPTURING --> IDLE: stop()
    DISCONNECTED --> CONNECTING: start() retry
```

### Audio Data Flow

```
Microphone (48kHz stereo)
    → getUserMedia stream
    → MediaStreamSource
    → AudioWorkletNode (pcm-processor.js)
        → Downsample to 16kHz mono
        → Convert to Int16Array
    → AnalyserNode (user waveform data)
    → Binary WebSocket send (every 100ms)

WebSocket receive (VoiceOutputEvent)
    → Parse JSON envelope
    → Extract WAV bytes (base64 → ArrayBuffer)
    → AudioContext.decodeAudioData
    → Queue by chunk_index
    → AudioBufferSourceNode.start()
    → AnalyserNode (system waveform data)
    → AudioContext.destination (speakers)
```

## Components and Interfaces

### File Structure

```
src/
├── app/
│   └── voice/
│       └── page.tsx                    # Voice page with layout
├── components/
│   └── voice/
│       ├── VoiceSessionPanel.tsx       # Main voice UI container
│       ├── WaveformVisualizer.tsx      # Real-time audio waveform (canvas)
│       ├── TranscriptionDisplay.tsx    # Live STT text display
│       ├── EmotionalVoiceIndicator.tsx # Modulation state display
│       └── VoiceControls.tsx           # Start/stop/mute buttons
├── hooks/
│   └── voice/
│       ├── useVoicePipeline.ts         # Orchestrates voice session
│       ├── useAudioCapture.ts          # Mic → PCM via AudioWorklet
│       └── useAudioPlayback.ts         # WAV → speakers, interruption
├── stores/
│   └── voice-store.ts                  # Zustand store for voice state
├── types/
│   └── voice.ts                        # Voice-specific type definitions
└── lib/
    └── voice-messages.ts               # Message parsing + validation
public/
└── worklets/
    └── pcm-processor.js                # AudioWorklet processor (16kHz PCM)
```

### Component Specifications

#### VoicePage (`src/app/voice/page.tsx`)

```typescript
// Next.js App Router page component
// Reuses NavigationRail + sidebar layout pattern from /interaction
export default function VoicePage(): JSX.Element;
```

- Renders NavigationRail (left), VoiceSessionPanel (center), VoiceSidebar (right)
- Deep space gradient background matching existing pages
- Responsive: sidebar collapses below main content at < 768px
- Initializes `useVoicePipeline` hook at page level

#### VoiceSessionPanel (`src/components/voice/VoiceSessionPanel.tsx`)

```typescript
interface VoiceSessionPanelProps {
  className?: string;
}
```

- Main content area container
- Renders dual WaveformVisualizers side by side (user left, system right)
- Renders TranscriptionDisplay below waveforms
- Renders VoiceControls at bottom
- Glass morphism card styling (`glass rounded-2xl border border-white/[0.08]`)

#### WaveformVisualizer (`src/components/voice/WaveformVisualizer.tsx`)

```typescript
interface WaveformVisualizerProps {
  analyserNode: AnalyserNode | null;
  color: 'grey' | 'indigo';
  label: string;
  isActive: boolean;
}
```

- Uses `<canvas>` element for performant rendering
- Reads time-domain data from AnalyserNode via `getByteTimeDomainData()`
- Renders waveform using `requestAnimationFrame` loop (≥30fps)
- Grey color (`#94a3b8`) for user input, indigo/purple (`#818cf8`) for system output
- Flat line (centered horizontal line) when `isActive` is false or analyserNode is null
- Canvas dimensions responsive to container

#### TranscriptionDisplay (`src/components/voice/TranscriptionDisplay.tsx`)

```typescript
interface TranscriptionEntry {
  id: string;
  speaker: 'user' | 'system';
  text: string;
  isFinal: boolean;
  timestamp: number;
}

interface TranscriptionDisplayProps {
  entries: TranscriptionEntry[];
  currentPartial: { speaker: 'user' | 'system'; text: string } | null;
}
```

- Scrollable container with auto-scroll to bottom on new entries
- Partial text: grey italic (`text-slate-400 italic`)
- Final text: white non-italic (`text-white`)
- User entries aligned left, system entries aligned right
- Max height with overflow-y-auto

#### EmotionalVoiceIndicator (`src/components/voice/EmotionalVoiceIndicator.tsx`)

```typescript
interface ModulationData {
  speaking_rate: number;
  softness_level: number;
  response_timing_mode: string;
  max_response_sentences: number;
}

interface EmotionalVoiceIndicatorProps {
  modulation: ModulationData | null;
  isSpeaking: boolean;
}
```

- Rendered in sidebar area
- `speaking_rate`: horizontal bar indicator (0–2x range)
- `softness_level`: horizontal bar indicator (0–1 range)
- `response_timing_mode`: labeled badge with mode-specific color
- `max_response_sentences`: numeric display
- "Grounding" mode: reduced animation speed, calming blue/teal treatment
- Glass card styling matching CompactSidebar pattern

#### VoiceControls (`src/components/voice/VoiceControls.tsx`)

```typescript
interface VoiceControlsProps {
  isCapturing: boolean;
  isMuted: boolean;
  connectionStatus: VoiceConnectionStatus;
  onStart: () => void;
  onStop: () => void;
  onToggleMute: () => void;
}
```

- Three buttons: Start (Mic icon), Stop (Square icon), Mute (MicOff icon)
- Start button: disabled when disconnected, shows pulsing animation when capturing
- Stop button: disabled when not capturing
- Mute button: toggles between Mic and MicOff icons, disabled when not capturing
- Connection status indicator dot (green/amber/red)

### Hook Specifications

#### useVoicePipeline (`src/hooks/voice/useVoicePipeline.ts`)

```typescript
interface UseVoicePipelineReturn {
  // State
  connectionStatus: VoiceConnectionStatus;
  isCapturing: boolean;
  isMuted: boolean;
  isPlaying: boolean;
  
  // Audio nodes for waveform
  inputAnalyser: AnalyserNode | null;
  outputAnalyser: AnalyserNode | null;
  
  // Transcription
  transcriptionEntries: TranscriptionEntry[];
  currentPartial: { speaker: 'user' | 'system'; text: string } | null;
  
  // Modulation
  modulation: ModulationData | null;
  
  // Actions
  start: () => Promise<void>;
  stop: () => void;
  toggleMute: () => void;
}
```

- Orchestrates WebSocket lifecycle, audio capture, and audio playback
- Generates UUID v4 session_id (persisted in sessionStorage for page refreshes)
- Routes incoming VoiceOutputEvent messages to appropriate handlers
- Manages retry logic (3s interval, max 5 attempts)
- Cleans up all resources on unmount (WebSocket close, audio context close, stream stop)

#### useAudioCapture (`src/hooks/voice/useAudioCapture.ts`)

```typescript
interface UseAudioCaptureReturn {
  isCapturing: boolean;
  isMuted: boolean;
  analyserNode: AnalyserNode | null;
  startCapture: () => Promise<void>;
  stopCapture: () => void;
  toggleMute: () => void;
  getPCMData: () => ArrayBuffer | null;
}
```

- Requests microphone via `getUserMedia({ audio: { sampleRate: 16000, channelCount: 1 } })`
- Creates AudioContext (sample rate 16000)
- Loads AudioWorklet from `/worklets/pcm-processor.js`
- Connects: MediaStreamSource → AudioWorkletNode → AnalyserNode
- AudioWorkletNode posts PCM Int16Array buffers to main thread via `port.onmessage`
- `getPCMData()` returns accumulated PCM buffer since last call
- Mute: sets a flag that prevents `getPCMData()` from returning data (stream continues)
- Cleanup: stops all MediaStream tracks, closes AudioContext

#### useAudioPlayback (`src/hooks/voice/useAudioPlayback.ts`)

```typescript
interface UseAudioPlaybackReturn {
  isPlaying: boolean;
  analyserNode: AnalyserNode | null;
  playChunk: (wavBytes: ArrayBuffer, chunkIndex: number) => Promise<void>;
  interrupt: () => void;
  markComplete: () => void;
}
```

- Maintains a priority queue of audio chunks sorted by `chunk_index`
- `playChunk`: decodes WAV via `AudioContext.decodeAudioData`, enqueues
- Sequential playback: plays next chunk when current finishes (`onended` callback)
- Audio graph: AudioBufferSourceNode → AnalyserNode → destination
- `interrupt()`: calls `sourceNode.stop()`, disconnects node, flushes queue
- `markComplete()`: sets flag so no more chunks are expected for current sequence
- Creates new AudioContext if none exists (handles browser autoplay policy)

### Store Specification

#### Voice Store (`src/stores/voice-store.ts`)

```typescript
import { create } from 'zustand';

type VoiceConnectionStatus = 'idle' | 'connecting' | 'connected' | 'reconnecting' | 'disconnected';

interface VoiceStoreState {
  // Connection
  connectionStatus: VoiceConnectionStatus;
  sessionId: string | null;
  
  // Capture
  isCapturing: boolean;
  isMuted: boolean;
  
  // Playback
  isPlaying: boolean;
  chunkQueue: AudioChunk[];
  
  // Modulation
  modulation: ModulationData | null;
  
  // Transcription
  transcriptionEntries: TranscriptionEntry[];
  currentPartial: { speaker: 'user' | 'system'; text: string } | null;
  
  // Actions
  setConnectionStatus: (status: VoiceConnectionStatus) => void;
  setSessionId: (id: string) => void;
  setCapturing: (capturing: boolean) => void;
  setMuted: (muted: boolean) => void;
  setPlaying: (playing: boolean) => void;
  setModulation: (data: ModulationData) => void;
  addTranscriptionEntry: (entry: TranscriptionEntry) => void;
  setCurrentPartial: (partial: { speaker: 'user' | 'system'; text: string } | null) => void;
  reset: () => void;
}
```

## Data Models

### Voice WebSocket Message Types

```typescript
// === Incoming Messages (Server → Client) ===

interface VoiceOutputEvent {
  event_type: 'voice.chunk_ready' | 'voice.complete' | 'voice.interrupted' | 'voice.transcription';
  lineage_id: string;
  session_id: string;
  chunk_index?: number;
  audio_data?: string;        // base64-encoded WAV bytes (for chunk_ready)
  modulation?: ModulationData;
  transcription?: TranscriptionPayload;
}

interface ModulationData {
  speaking_rate: number;       // 0.5 - 2.0 (relative speed multiplier)
  softness_level: number;      // 0.0 - 1.0
  response_timing_mode: string; // "grounding" | "supportive" | "neutral" | "reflective"
  max_response_sentences: number; // positive integer
}

interface TranscriptionPayload {
  text: string;
  is_final: boolean;
  speaker: 'user' | 'system';
}

// === Outgoing Messages (Client → Server) ===
// Binary: Raw PCM Int16Array bytes (no JSON wrapper)
// The WebSocket sends binary frames directly

// === Internal Types ===

interface AudioChunk {
  chunkIndex: number;
  audioBuffer: AudioBuffer;
}

interface TranscriptionEntry {
  id: string;
  speaker: 'user' | 'system';
  text: string;
  isFinal: boolean;
  timestamp: number;
}
```

### Message Parsing and Validation

```typescript
// lib/voice-messages.ts

const KNOWN_EVENT_TYPES = [
  'voice.chunk_ready',
  'voice.complete',
  'voice.interrupted',
  'voice.transcription',
] as const;

type KnownEventType = typeof KNOWN_EVENT_TYPES[number];

function isKnownEventType(type: string): type is KnownEventType {
  return KNOWN_EVENT_TYPES.includes(type as KnownEventType);
}

function parseVoiceMessage(raw: string): VoiceOutputEvent | null {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    if (!parsed.event_type || typeof parsed.event_type !== 'string') return null;
    if (!isKnownEventType(parsed.event_type)) {
      console.warn(`[VoicePipeline] Unknown event_type: ${parsed.event_type}`);
      return null;
    }
    return parsed as VoiceOutputEvent;
  } catch (e) {
    console.error('[VoicePipeline] Invalid JSON received:', e);
    return null;
  }
}
```

### Session ID Generation

```typescript
function generateSessionId(): string {
  return crypto.randomUUID(); // UUID v4
}

function getOrCreateSessionId(): string {
  const stored = sessionStorage.getItem('voice_session_id');
  if (stored) return stored;
  const id = generateSessionId();
  sessionStorage.setItem('voice_session_id', id);
  return id;
}
```

### PCM Processor (AudioWorklet)

```javascript
// public/worklets/pcm-processor.js
class PCMProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.bufferSize = 1600; // 100ms at 16kHz
    this.buffer = new Int16Array(this.bufferSize);
    this.bufferIndex = 0;
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0];
    if (!input || !input[0]) return true;

    const channelData = input[0]; // mono channel
    for (let i = 0; i < channelData.length; i++) {
      // Convert float32 [-1, 1] to int16 [-32768, 32767]
      const sample = Math.max(-1, Math.min(1, channelData[i]));
      this.buffer[this.bufferIndex++] = sample * 0x7FFF;

      if (this.bufferIndex >= this.bufferSize) {
        this.port.postMessage(this.buffer.slice());
        this.bufferIndex = 0;
      }
    }
    return true;
  }
}

registerProcessor('pcm-processor', PCMProcessor);
```

### WebSocket Connection Logic

```typescript
// Inside useVoicePipeline

const MAX_RETRIES = 5;
const RETRY_INTERVAL_MS = 3000;

function connectWebSocket(sessionId: string): WebSocket {
  const ws = new WebSocket(`ws://localhost:8000/voice/${sessionId}`);
  ws.binaryType = 'arraybuffer';
  return ws;
}

// Retry logic:
// - On connection failure or unexpected close: wait 3s, retry
// - Track attempt count, max 5
// - On success: reset attempt count
// - On exhaustion: set status to 'disconnected'
```

### Interruption Flow

```typescript
// When user speech is detected (VAD or first PCM chunk sent):
function handleInterruption(playback: UseAudioPlaybackReturn): void {
  if (playback.isPlaying) {
    playback.interrupt(); // stops current source, flushes queue
  }
}

// When server sends voice.interrupted:
function handleServerInterrupt(playback: UseAudioPlaybackReturn): void {
  playback.interrupt();
}
```

## Error Handling

### WebSocket Errors

| Error Scenario | Handling Strategy |
|---|---|
| Connection refused | Set status to "connecting", begin retry (3s interval, max 5) |
| All retries exhausted | Set status to "disconnected", disable start button, show error indicator |
| Unexpected close | Set status to "reconnecting", begin retry sequence |
| Invalid JSON received | Log error to console, discard message, no state change |
| Unknown event_type | Log warning to console, discard message, no state change |
| Page unmount during connection | Close WebSocket cleanly, cancel pending retries |

### Audio Errors

| Error Scenario | Handling Strategy |
|---|---|
| Microphone permission denied | Display error message, keep UI in idle state |
| AudioContext creation fails | Display error, suggest browser compatibility |
| AudioWorklet load fails | Display error, voice capture unavailable |
| decodeAudioData fails (corrupt WAV) | Log error, skip chunk, continue with next |
| AudioContext suspended (autoplay policy) | Resume on user gesture (start button click) |

### UI Resilience

| Error Scenario | Handling Strategy |
|---|---|
| No modulation data yet | EmotionalVoiceIndicator shows placeholder/default values |
| WebSocket never connects | UI renders in idle state, start button disabled |
| Audio stream interrupted | Stop capture gracefully, allow restart |
| Chunk received out of order | Queue sorts by chunk_index, plays in correct order |

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Session ID UUID v4 Format

*For any* generated session ID, the value SHALL conform to UUID v4 format (8-4-4-4-12 hexadecimal characters with version nibble = 4 and variant bits = 10xx).

**Validates: Requirements 1.2**

### Property 2: PCM Output Format Invariant

*For any* audio input buffer (regardless of source sample rate or channel count), the AudioWorklet processor output SHALL always be 16-bit signed integers (Int16Array) with values in the range [-32768, 32767], representing mono audio at 16kHz sample rate.

**Validates: Requirements 2.3**

### Property 3: Interruption Stops Playback

*For any* voice session state where TTS playback is active (isPlaying = true), when a user speech event is detected OR a `voice.interrupted` event is received, the playback SHALL immediately stop (isPlaying = false) and the chunk queue SHALL be emptied.

**Validates: Requirements 3.3, 3.4**

### Property 4: Chunk Queue Ordering

*For any* sequence of audio chunks received with arbitrary chunk_index values, the playback queue SHALL maintain ascending order by chunk_index such that for any two adjacent entries at positions i and i+1, queue[i].chunkIndex < queue[i+1].chunkIndex.

**Validates: Requirements 3.6**

### Property 5: Flat Waveform When Inactive

*For any* WaveformVisualizer state where isActive is false or analyserNode is null, the rendered waveform data SHALL consist entirely of the midpoint value (128 for unsigned byte time-domain data), producing a flat horizontal line.

**Validates: Requirements 4.6**

### Property 6: Final Transcription Replaces Partial

*For any* transcription sequence where a partial transcription event is followed by a final transcription event for the same speaker, the currentPartial SHALL be set to null and the final text SHALL appear as a new entry in transcriptionEntries with isFinal = true.

**Validates: Requirements 5.2, 5.4**

### Property 7: Modulation Data Propagation

*For any* valid VoiceOutputEvent containing a modulation object with numeric speaking_rate, numeric softness_level, string response_timing_mode, and numeric max_response_sentences, the voice store's modulation state SHALL be updated to exactly match those values, and both the EmotionalVoiceIndicator and any connected consumers SHALL reflect the updated values.

**Validates: Requirements 6.1, 9.4, 10.2**

### Property 8: Mute Behavior Invariant

*For any* voice session state where isMuted is true, the system SHALL NOT send any PCM binary data over the WebSocket, AND the microphone MediaStream SHALL remain active (tracks not stopped), AND incoming VoiceOutputEvents SHALL continue to be processed and audio SHALL continue to play.

**Validates: Requirements 7.3, 7.4**

### Property 9: Voice Message Validation and Routing

*For any* string received on the Voice WebSocket, if the string is valid JSON with an `event_type` field matching one of the known types (`voice.chunk_ready`, `voice.complete`, `voice.interrupted`, `voice.transcription`), the message SHALL be parsed and routed to the appropriate handler; if the event_type is not in the known set, the message SHALL be discarded without state change.

**Validates: Requirements 9.1, 9.2**

### Property 10: Invalid JSON Rejection

*For any* string received on the Voice WebSocket that is not valid JSON (fails JSON.parse), the message SHALL be discarded without modifying any application state, and an error SHALL be logged.

**Validates: Requirements 9.3**

### Property 11: Event Lineage Tracking

*For any* valid VoiceOutputEvent, the parsed event object SHALL preserve the `lineage_id` and `session_id` fields with their original string values unchanged.

**Validates: Requirements 9.5**

### Property 12: Transcription History Append-Only Growth

*For any* sequence of N final transcription events received, the transcriptionEntries array length SHALL equal N, with each new final entry appended at the end, preserving all previous entries in their original order.

**Validates: Requirements 5.4**

## Testing Strategy

### Property-Based Testing

**Library:** [fast-check](https://github.com/dubzzz/fast-check) (TypeScript PBT library)

**Configuration:**
- Minimum 100 iterations per property test
- Each test tagged with: `Feature: voice-pipeline, Property {N}: {title}`

| Property | Target Function/Module | Generator Strategy |
|---|---|---|
| 1: UUID v4 Format | `generateSessionId()` | Generate 100+ IDs, validate regex |
| 2: PCM Output Format | `PCMProcessor.process()` | Arbitrary Float32Arrays [-1,1] of varying lengths |
| 3: Interruption Stops | `interrupt()` state transition | Arbitrary playback states + interrupt triggers |
| 4: Chunk Queue Ordering | Chunk queue insertion | Arbitrary sequences of (chunkIndex, buffer) pairs in random order |
| 5: Flat Waveform | `getByteTimeDomainData()` mock | Arbitrary inactive states (null analyser, isActive=false) |
| 6: Final Replaces Partial | Transcription state machine | Arbitrary (partial, final) event sequences per speaker |
| 7: Modulation Propagation | `setModulation()` | Arbitrary ModulationData objects with random numeric/string values |
| 8: Mute Invariant | Mute state + send/receive behavior | Arbitrary PCM buffers + incoming events while muted |
| 9: Message Validation | `parseVoiceMessage()` | Arbitrary JSON objects with valid/invalid event_type values |
| 10: Invalid JSON Rejection | `parseVoiceMessage()` | Arbitrary non-JSON strings (random bytes, partial JSON, etc.) |
| 11: Lineage Tracking | `parseVoiceMessage()` | Arbitrary valid events with random UUID lineage_id/session_id |
| 12: History Append | `addTranscriptionEntry()` | Arbitrary sequences of TranscriptionEntry objects |

### Unit Tests (Example-Based)

- WebSocket URL construction with session_id
- Session_ID persistence in sessionStorage
- Connection status transitions (idle → connecting → connected)
- Retry timing verification (3s intervals, max 5)
- Microphone permission denied error display
- Start/stop/mute button state transitions
- WaveformVisualizer canvas rendering with mock AnalyserNode
- Grey color for user waveform, indigo for system waveform
- Partial transcription grey italic styling
- Final transcription white non-italic styling
- EmotionalVoiceIndicator "grounding" mode visual treatment
- NavigationRail voice item presence
- Responsive layout collapse at < 768px
- AudioContext resume on user gesture
- Cleanup on page unmount

### Integration Tests

- Full voice session flow: connect → capture → send PCM → receive chunk → play → transcribe
- Interruption flow: playing audio → user speaks → playback stops → new response begins
- Reconnection flow: connected → drop → reconnecting → reconnect → resume
- Modulation update flow: receive VoiceOutputEvent → store update → indicator re-render
- Mute flow: capturing → mute → verify no sends → unmute → verify sends resume

### Visual/Manual Testing

- Dual waveform rendering at ≥30fps
- Waveform flat line when idle
- Smooth transitions on voice state changes
- Dark theme consistency with other pages
- Touch targets ≥ 44×44px for voice controls
- Responsive sidebar collapse behavior
- Auto-scroll in transcription display
