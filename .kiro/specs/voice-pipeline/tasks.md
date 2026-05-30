# Implementation Plan: Voice Pipeline Integration (Phase 2)

## Overview

Implement a real-time bidirectional voice communication page at `/voice` using Web Audio API (AudioWorklet for capture, AudioBufferSourceNode for playback), a dedicated Voice WebSocket, Zustand state management, and canvas-based waveform visualization. The implementation follows the existing NavigationRail + sidebar layout pattern with TypeScript, Next.js App Router, Tailwind CSS, and framer-motion.

## Tasks

- [ ] 1. Define voice type definitions and message utilities
  - [ ] 1.1 Create voice type definitions
    - Create `src/types/voice.ts` with all TypeScript interfaces: `VoiceOutputEvent`, `ModulationData`, `TranscriptionPayload`, `AudioChunk`, `TranscriptionEntry`, `VoiceConnectionStatus` type
    - Include JSDoc comments for each interface field
    - _Requirements: 9.1, 9.5, 6.1, 5.1_

  - [ ] 1.2 Create voice message parsing and validation utilities
    - Create `src/lib/voice-messages.ts` with `parseVoiceMessage()`, `isKnownEventType()`, `generateSessionId()`, `getOrCreateSessionId()`
    - `parseVoiceMessage` validates JSON structure and event_type against known types
    - Unknown event_type logs warning and returns null; invalid JSON logs error and returns null
    - Session ID uses `crypto.randomUUID()` with sessionStorage persistence
    - _Requirements: 9.1, 9.2, 9.3, 1.2_

  - [ ]* 1.3 Write property tests for session ID and message parsing
    - **Property 1: Session ID UUID v4 Format** — generate 100+ IDs, validate UUID v4 regex
    - **Property 9: Voice Message Validation and Routing** — arbitrary JSON objects with valid/invalid event_type
    - **Property 10: Invalid JSON Rejection** — arbitrary non-JSON strings must return null without state change
    - **Property 11: Event Lineage Tracking** — parsed events preserve lineage_id and session_id unchanged
    - **Validates: Requirements 1.2, 9.1, 9.2, 9.3, 9.5**

- [ ] 2. Create PCM AudioWorklet processor
  - [ ] 2.1 Implement pcm-processor.js AudioWorklet
    - Create `public/worklets/pcm-processor.js` implementing `AudioWorkletProcessor`
    - Buffer 1600 samples (100ms at 16kHz) before posting Int16Array to main thread
    - Convert Float32 [-1, 1] to Int16 [-32768, 32767] with clamping
    - Return `true` from `process()` to keep processor alive
    - _Requirements: 2.3, 2.4_

  - [ ]* 2.2 Write property test for PCM output format
    - **Property 2: PCM Output Format Invariant** — arbitrary Float32Arrays in [-1, 1] of varying lengths always produce Int16 values in [-32768, 32767]
    - **Validates: Requirements 2.3**

- [ ] 3. Implement Zustand voice store
  - [ ] 3.1 Create voice store with Zustand
    - Create `src/stores/voice-store.ts` with full `VoiceStoreState` interface
    - Include connection status, session ID, capture/mute/playback flags, modulation, transcription entries, currentPartial
    - Implement all actions: `setConnectionStatus`, `setSessionId`, `setCapturing`, `setMuted`, `setPlaying`, `setModulation`, `addTranscriptionEntry`, `setCurrentPartial`, `reset`
    - _Requirements: 1.3, 6.1, 5.4, 7.3_

  - [ ]* 3.2 Write property tests for voice store
    - **Property 7: Modulation Data Propagation** — arbitrary ModulationData objects update store state exactly
    - **Property 12: Transcription History Append-Only Growth** — N final entries produce array of length N in order
    - **Validates: Requirements 6.1, 5.4, 9.4, 10.2**

- [ ] 4. Checkpoint - Core data layer
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 5. Implement audio capture hook
  - [ ] 5.1 Create useAudioCapture hook
    - Create `src/hooks/voice/useAudioCapture.ts`
    - Request microphone via `getUserMedia({ audio: { sampleRate: 16000, channelCount: 1 } })`
    - Create AudioContext, load AudioWorklet from `/worklets/pcm-processor.js`
    - Connect: MediaStreamSource → AudioWorkletNode → AnalyserNode
    - Accumulate PCM buffers from worklet `port.onmessage`; expose `getPCMData()` that returns and clears buffer
    - Mute flag prevents `getPCMData()` from returning data but keeps stream active
    - Cleanup: stop MediaStream tracks, close AudioContext on unmount
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 7.3_

  - [ ]* 5.2 Write property test for mute behavior
    - **Property 8: Mute Behavior Invariant** — when muted, getPCMData returns null/empty; stream remains active; incoming events still processed
    - **Validates: Requirements 7.3, 7.4**

- [ ] 6. Implement audio playback hook
  - [ ] 6.1 Create useAudioPlayback hook
    - Create `src/hooks/voice/useAudioPlayback.ts`
    - Maintain priority queue of AudioChunks sorted by `chunk_index`
    - `playChunk`: decode WAV via `decodeAudioData`, enqueue, play sequentially
    - Audio graph: AudioBufferSourceNode → AnalyserNode → destination
    - `interrupt()`: stop current source, disconnect, flush queue
    - `markComplete()`: flag current sequence as finished
    - Handle AudioContext creation and autoplay policy (resume on user gesture)
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

  - [ ]* 6.2 Write property tests for playback
    - **Property 3: Interruption Stops Playback** — interrupt always sets isPlaying=false and empties queue
    - **Property 4: Chunk Queue Ordering** — arbitrary chunk_index sequences maintain ascending order in queue
    - **Validates: Requirements 3.3, 3.4, 3.6**

- [ ] 7. Implement voice pipeline orchestration hook
  - [ ] 7.1 Create useVoicePipeline hook
    - Create `src/hooks/voice/useVoicePipeline.ts`
    - Orchestrate WebSocket lifecycle: connect to `ws://localhost:8000/voice/{session_id}`
    - Route incoming messages via `parseVoiceMessage()` to handlers: chunk_ready → playChunk, complete → markComplete, interrupted → interrupt, transcription → update store
    - Send PCM binary data every 100ms interval while capturing and not muted
    - Retry logic: 3s interval, max 5 attempts, reset on success
    - Handle interruption: detect user speech (first PCM send while playing) → call interrupt
    - Extract modulation from VoiceOutputEvents → update store
    - Cleanup all resources on unmount (WebSocket close, cancel retries, stop capture/playback)
    - _Requirements: 1.1, 1.3, 1.4, 1.5, 1.6, 1.7, 2.4, 3.3, 3.4, 9.4, 10.1, 10.2, 10.3, 10.4_

- [ ] 8. Checkpoint - Hooks layer complete
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 9. Implement voice UI components
  - [ ] 9.1 Create WaveformVisualizer component
    - Create `src/components/voice/WaveformVisualizer.tsx`
    - Canvas-based rendering using `requestAnimationFrame` at ≥30fps
    - Read time-domain data from AnalyserNode via `getByteTimeDomainData()`
    - Grey color (`#94a3b8`) for user input, indigo (`#818cf8`) for system output
    - Flat centered line when `isActive` is false or analyserNode is null
    - Responsive canvas dimensions matching container
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7_

  - [ ]* 9.2 Write property test for flat waveform
    - **Property 5: Flat Waveform When Inactive** — when isActive=false or analyserNode=null, rendered data is all midpoint (128)
    - **Validates: Requirements 4.6**

  - [ ] 9.3 Create TranscriptionDisplay component
    - Create `src/components/voice/TranscriptionDisplay.tsx`
    - Scrollable container with auto-scroll to bottom on new entries
    - Partial text: grey italic (`text-slate-400 italic`)
    - Final text: white non-italic (`text-white`)
    - User entries aligned left, system entries aligned right
    - Max height with `overflow-y-auto`
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

  - [ ]* 9.4 Write property test for transcription state
    - **Property 6: Final Transcription Replaces Partial** — partial followed by final for same speaker clears partial and appends final entry
    - **Validates: Requirements 5.2, 5.4**

  - [ ] 9.5 Create EmotionalVoiceIndicator component
    - Create `src/components/voice/EmotionalVoiceIndicator.tsx`
    - Display `speaking_rate` as horizontal bar (0–2x range)
    - Display `softness_level` as horizontal bar (0–1 range)
    - Display `response_timing_mode` as labeled badge with mode-specific color
    - Display `max_response_sentences` as numeric value
    - "Grounding" mode: reduced animation, calming blue/teal treatment
    - Glass card styling matching CompactSidebar pattern
    - Show placeholder/default values when no modulation data
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7_

  - [ ] 9.6 Create VoiceControls component
    - Create `src/components/voice/VoiceControls.tsx`
    - Three buttons: Start (Mic icon), Stop (Square icon), Mute (MicOff icon) from lucide-react
    - Start: disabled when disconnected, pulsing animation when capturing
    - Stop: disabled when not capturing
    - Mute: toggles Mic/MicOff icons, disabled when not capturing
    - Connection status indicator dot (green=connected, amber=reconnecting, red=disconnected)
    - Touch targets ≥ 44×44px
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6_

- [ ] 10. Assemble voice page and layout integration
  - [ ] 10.1 Create VoiceSessionPanel container
    - Create `src/components/voice/VoiceSessionPanel.tsx`
    - Render dual WaveformVisualizers side by side (user left, system right)
    - Render TranscriptionDisplay below waveforms
    - Render VoiceControls at bottom
    - Glass morphism card styling (`glass rounded-2xl border border-white/[0.08]`)
    - _Requirements: 8.2_

  - [ ] 10.2 Create voice page route
    - Create `src/app/voice/page.tsx`
    - Reuse NavigationRail + sidebar layout pattern from `/interaction` page
    - Render NavigationRail (left), VoiceSessionPanel (center), EmotionalVoiceIndicator in sidebar (right)
    - Deep space gradient background matching existing pages
    - Initialize `useVoicePipeline` hook at page level, pass data to child components
    - Responsive: sidebar collapses below main content at < 768px
    - _Requirements: 8.1, 8.2, 8.3, 8.5, 8.6_

  - [ ] 10.3 Update NavigationRail with voice route
    - Add voice navigation item to `navItems` array in `src/components/NavigationRail.tsx`
    - Use `Mic` icon from lucide-react, link to `/voice`
    - _Requirements: 8.4_

- [ ] 11. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document using fast-check
- Unit tests validate specific examples and edge cases
- The project needs `zustand`, `react-use-websocket`, and `fast-check` (dev) as new dependencies — install them in the first task that requires them
- The AudioWorklet file (`pcm-processor.js`) is plain JavaScript since it runs in a separate worklet thread outside the React/TS build pipeline

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "2.1"] },
    { "id": 1, "tasks": ["1.2", "1.3", "2.2", "3.1"] },
    { "id": 2, "tasks": ["3.2", "5.1"] },
    { "id": 3, "tasks": ["5.2", "6.1"] },
    { "id": 4, "tasks": ["6.2", "7.1"] },
    { "id": 5, "tasks": ["9.1", "9.3", "9.5", "9.6"] },
    { "id": 6, "tasks": ["9.2", "9.4", "10.1"] },
    { "id": 7, "tasks": ["10.2", "10.3"] }
  ]
}
```
