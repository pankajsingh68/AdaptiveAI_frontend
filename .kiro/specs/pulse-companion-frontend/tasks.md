# Implementation Plan: PulseCompanion Frontend

## Overview

This plan implements the adaptive emotional operating system interface as a Next.js App Router application with TypeScript. The architecture uses Zustand for state management, react-use-websocket for real-time communication, Framer Motion for UX mode transitions, and fast-check for property-based testing. Tasks are ordered to build foundational layers first (types, stores, utilities) then compose them into UI components, and finally wire routing and responsive layout.

## Tasks

- [ ] 1. Project setup and dependencies
  - [ ] 1.1 Install required packages and configure project
    - Install zustand, react-use-websocket, recharts, and fast-check (dev dependency)
    - Run: `npm install zustand react-use-websocket recharts` and `npm install -D fast-check @testing-library/react @testing-library/jest-dom jest jest-environment-jsdom ts-jest @types/jest`
    - Create directory structure: `src/stores/`, `src/providers/`, `src/components/adaptive-shell/`, `src/components/dashboard/`, `src/components/messages/`, `src/components/ui/`, `src/types/`, `src/lib/`
    - Add `jest.config.ts` with ts-jest preset and moduleNameMapper for `@/*` path alias
    - Add `"test": "jest"` script to package.json
    - _Requirements: 13.1, 13.2_

- [ ] 2. Type definitions and utility functions
  - [ ] 2.1 Create TypeScript type definitions
    - Create `src/types/emotional.ts` with `EmotionalState`, `EmotionalSnapshot`, and `EmotionalStoreState` interfaces
    - Create `src/types/runtime.ts` with `ResponseMode`, `ConnectionStatus`, `UXMode` types and `RuntimeStoreState` interface
    - Create `src/types/conversation.ts` with `ConversationMessage` and `ConversationStoreState` interfaces
    - Create `src/types/ws-messages.ts` with `WSMessage` discriminated union (`WSEmotionalUpdate`, `WSRuntimeUpdate`, `WSConversationMessage`, `WSOutgoingMessage`)
    - _Requirements: 10.1, 10.2, 10.3, 1.6_

  - [ ] 2.2 Implement utility functions
    - Create `src/lib/ux-mode.ts` with `deriveUXMode(emotional, runtime): UXMode` implementing priority evaluation: OVERLOAD → RECOVERY → NORMAL → FOCUSED → CALM
    - Create `src/lib/ws-messages.ts` with `parseWSMessage(raw: string): WSMessage | null` that validates JSON and schema, returning null for invalid messages
    - Add `clampMetric(value: number): number` utility that clamps to [0.0, 1.0]
    - Add `formatTimestamp(ts: number): string` that formats as HH:MM:SS local time
    - Add `truncateName(name: string, max?: number): string` that truncates at 32 chars with ellipsis
    - Add `isInputValid(text: string): boolean` that returns true if text has non-whitespace
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.7, 1.7, 2.8, 8.3, 6.3, 9.1_

- [ ] 3. Zustand stores
  - [ ] 3.1 Implement EmotionalStore
    - Create `src/stores/emotional-store.ts` using `zustand/vanilla` and `zustand` create
    - Initialize all metrics to 0, dominant_source to empty string, history to empty array
    - Implement `updateEmotionalState` action: clamp each metric to [0,1], update current values, append snapshot to history, trim history to max 20 entries (remove oldest)
    - Export typed selectors for individual metrics and history
    - _Requirements: 10.1, 10.4, 10.5, 10.6, 2.8, 8.2_

  - [ ] 3.2 Implement RuntimeStore
    - Create `src/stores/runtime-store.ts`
    - Initialize: connectionStatus="connecting", response_mode="neutral", overload_detected=false, recovery_mode_active=false, conversational_pressure=0, degraded=false, llm_backend="", active_sessions=0, version="", uxMode="NORMAL"
    - Implement `updateRuntime` action: merge partial runtime data, clamp conversational_pressure to [0,1]
    - Implement `setConnectionStatus` and `setUXMode` actions
    - _Requirements: 10.2, 10.5, 10.6_

  - [ ] 3.3 Implement ConversationStore
    - Create `src/stores/conversation-store.ts`
    - Initialize with empty messages array
    - Implement `addMessage` action: append message, enforce max 200 messages (remove oldest when exceeded), maintain chronological order
    - Implement `clearMessages` action
    - _Requirements: 10.3, 10.5, 10.6_

  - [ ]* 3.4 Write property tests for EmotionalStore
    - **Property 2: Emotional Metric Clamping** — For arbitrary floats [-10, 10], verify stored values are always in [0, 1]
    - **Property 6: Emotional History Bounded Buffer** — For arbitrary sequences of updates, verify history never exceeds 20 entries and maintains chronological order
    - **Validates: Requirements 2.8, 10.1, 8.1, 8.2, 10.4**

  - [ ]* 3.5 Write property tests for ConversationStore
    - **Property 7: Conversation Buffer Bounded at 200** — For arbitrary sequences of messages (up to 250), verify array never exceeds 200
    - **Property 8: Message Chronological Ordering** — For arbitrary message sequences, verify timestamps are non-decreasing
    - **Property 9: Mode Preservation** — For messages with varying modes, verify stored mode equals mode at time of receipt
    - **Validates: Requirements 10.3, 7.6, 7.7**

  - [ ]* 3.6 Write property tests for UX mode derivation and utilities
    - **Property 1: UX Mode Derivation Priority** — For arbitrary metrics [0,1] and boolean flags, verify priority order OVERLOAD → RECOVERY → NORMAL → FOCUSED → CALM
    - **Property 3: Metric Color Threshold Determination** — For arbitrary stress/cognitive_load in [0,1], verify color assignment matches threshold rules
    - **Property 10: Timestamp Formatting** — For arbitrary integers [0, 2^53], verify output matches HH:MM:SS pattern
    - **Property 11: LLM Backend Name Truncation** — For arbitrary strings [0,100] chars, verify truncation at 32 chars with ellipsis
    - **Property 12: Input Send Button State** — For arbitrary strings including whitespace-only, verify isInputValid matches trim().length > 0
    - **Validates: Requirements 3.1-3.5, 3.7, 2.3, 2.4, 2.5, 8.3, 6.3, 9.1**

- [ ] 4. WebSocket provider and message routing
  - [ ] 4.1 Implement WebSocketProvider
    - Create `src/providers/WebSocketProvider.tsx` using react-use-websocket
    - On mount: check sessionStorage for session_id, generate UUID via crypto.randomUUID() if missing, persist to sessionStorage
    - Connect to `ws://localhost:8000/ws/{session_id}` with reconnect options: reconnectInterval=3000, reconnectAttempts=5
    - Set connectionStatus to "connecting" on mount, "connected" on open, "reconnecting" on close (if retries remain), "disconnected" when retries exhausted
    - On message: parse with `parseWSMessage()`, if valid route via `routeWSMessage()` to appropriate store, if invalid log to console and discard
    - Provide sendMessage function via context for InputBar to use
    - Wrap children — no UI of its own
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7_

  - [ ]* 4.2 Write property tests for message routing and validation
    - **Property 4: WebSocket Message Routing** — For arbitrary valid WSMessage objects, verify correct store receives the update and other stores remain unchanged
    - **Property 5: Invalid Message Rejection** — For arbitrary invalid strings/objects, verify no store state changes
    - **Property 13: Sent Message Structure** — For arbitrary non-whitespace strings, verify createUserMessage produces valid structure with id, role="user", content, and timestamp > 0
    - **Validates: Requirements 1.6, 1.7, 10.5, 9.4**

- [ ] 5. Checkpoint - Core infrastructure
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 6. AdaptiveShell with UX mode transitions
  - [ ] 6.1 Implement AdaptiveShell component
    - Create `src/components/adaptive-shell/AdaptiveShell.tsx`
    - Subscribe to EmotionalStore (stress, cognitive_load, engagement) and RuntimeStore (overload_detected, recovery_mode_active) via selectors
    - Call `deriveUXMode()` on each render with current values, update RuntimeStore.uxMode when mode changes
    - If metric values are unavailable or outside [0,1], retain current UX mode unchanged
    - Wrap children in `motion.div` with `animate` prop keyed to current UX mode
    - Apply mode-specific CSS classes: background color, opacity, font scale, animation state, layout density
    - Transition between modes over 800ms with ease-in-out via Framer Motion `transition` prop
    - Implement RECOVERY breathing animation: cyclic opacity 70%-100% over 4 seconds
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7_

- [ ] 7. Dashboard layout and core components
  - [ ] 7.1 Implement Dashboard page with three-zone layout
    - Create `src/app/dashboard/page.tsx`
    - Render three-zone grid: RuntimeStatusBar (top fixed), ConversationPanel (left 60%), right panel (40%) containing EmotionalStatePanel + ModeIndicator + StateTimeline, InputBar (bottom fixed)
    - In OVERLOAD mode: hide right panel, expand ConversationPanel to 100%
    - In RECOVERY mode: right panel shrinks to 25%, base font increases to 18px
    - Animate panel width transitions over 300ms when restoring from OVERLOAD
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

  - [ ] 7.2 Implement RuntimeStatusBar component
    - Create `src/components/dashboard/RuntimeStatusBar.tsx`
    - Fixed top position with z-50
    - Display connection status dot: green (connected), amber (reconnecting), red (disconnected)
    - Display response_mode badge with text label
    - Display LLM backend name (truncated at 32 chars), active session count, version string
    - Show warning icon + "Degraded" label when degraded=true
    - Render shimmer placeholders when data unavailable
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

  - [ ] 7.3 Implement EmotionalStatePanel with animated bars
    - Create `src/components/dashboard/EmotionalStatePanel.tsx` and `src/components/ui/ProgressBar.tsx`
    - Render five animated progress bars for stress, cognitive_load, engagement, emotional_openness, recovery_state
    - Animate bar width transitions with 300ms ease duration
    - Color logic: stress > 0.6 → red, cognitive_load > 0.5 → amber, engagement → blue, emotional_openness → purple, recovery_state → green
    - Default colors for stress (≤0.6) and cognitive_load (≤0.5)
    - Clamp displayed values to [0, 1]
    - Display dominant_source badge
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8_

  - [ ] 7.4 Implement ModeIndicator component
    - Create `src/components/dashboard/ModeIndicator.tsx`
    - Display badge showing current response_mode value
    - Color-code badge per mode (grounding=blue, minimal=gray, supportive=warm, reflective=indigo, practical=green, neutral=slate, silence=muted)
    - _Requirements: 6.2_

  - [ ] 7.5 Implement StateTimeline component
    - Create `src/components/dashboard/StateTimeline.tsx`
    - Read history from EmotionalStore
    - Display up to 20 snapshots chronologically (most recent last)
    - Each entry: timestamp formatted as HH:MM:SS + mini metric bars (proportional filled width for each metric)
    - No placeholder entries for fewer than 20 snapshots
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

  - [ ]* 7.6 Write property test for StateTimeline proportionality
    - **Property 15: Metric Indicator Proportionality** — For arbitrary pairs (a, b) where 0 ≤ a < b ≤ 1, verify indicator size for b ≥ indicator size for a
    - **Validates: Requirements 8.5**

- [ ] 8. Conversation panel and message rendering
  - [ ] 8.1 Implement ConversationPanel component
    - Create `src/components/dashboard/ConversationPanel.tsx`
    - Scrollable message list with auto-scroll to bottom on new messages (within 300ms)
    - In OVERLOAD mode: render only the last message from the messages array
    - Render MessageBubble for each visible message, passing the message's stored mode
    - _Requirements: 5.5, 7.6_

  - [ ] 8.2 Implement MessageBubble with mode-aware styling
    - Create `src/components/messages/MessageBubble.tsx`
    - Accept message object and responseMode prop
    - Mode-specific styling:
      - **grounding**: font-size +2px, fade-in 800-1200ms
      - **minimal**: padding max 8px/12px, no border glow, no animations, no metadata row
      - **supportive**: warm-tone background (HSL hue 20-45, 10-20% opacity), pulse animation on left border every 2-3s
      - **reflective**: italic text, indigo background (HSL hue 220-260, 10-20% opacity)
      - **silence**: animated ellipsis (opacity 0.3-1.0, period 1.5-2.5s), no text content
    - Default styling for undefined/unknown response_mode
    - Preserve mode styling from time of message receipt (use message.mode, not current mode)
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.7, 7.8_

  - [ ]* 8.3 Write property test for OVERLOAD message visibility
    - **Property 14: OVERLOAD Mode Shows Only Latest Message** — For arbitrary non-empty message arrays with UX_Mode=OVERLOAD, verify exactly one message rendered and it equals the last array element
    - **Validates: Requirements 5.5**

- [ ] 9. InputBar component
  - [ ] 9.1 Implement InputBar component
    - Create `src/components/dashboard/InputBar.tsx`
    - Fixed bottom position
    - Text input with maxLength=2000
    - Send button enabled only when input has non-whitespace content (use `isInputValid`)
    - On submit (button click or Enter key): send message via WebSocket context, append to ConversationStore with role="user", generated id (crypto.randomUUID()), content, timestamp (Date.now()), clear input
    - Disable submission when connectionStatus is "disconnected" or "reconnecting", show unavailable indicator
    - In OVERLOAD mode: render only input field and send button, hide supplementary controls
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

- [ ] 10. Checkpoint - UI components complete
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 11. Application routing
  - [ ] 11.1 Configure application routes and layout
    - Update `src/app/layout.tsx`: wrap children with WebSocketProvider → AdaptiveShell
    - Update `src/app/page.tsx`: implement client-side redirect to /dashboard (using next/navigation `redirect()` or `useRouter().push('/dashboard')`)
    - Create `src/app/simulation/page.tsx`: render placeholder page with visible text indicating simulation playground is planned for Phase 3
    - Create `src/app/not-found.tsx`: render 404 page indicating the requested path does not exist
    - _Requirements: 12.1, 12.2, 12.3, 12.4_

- [ ] 12. Mobile responsive layout
  - [ ] 12.1 Implement responsive breakpoints and mobile layout
    - Add Tailwind responsive classes to Dashboard page: below 768px collapse to single-column stacked layout
    - Stack order: RuntimeStatusBar (top), ConversationPanel (≥70% viewport height), EmotionalStatePanel, ModeIndicator, StateTimeline (scrollable below)
    - Keep InputBar fixed at bottom on mobile
    - Ensure all interactive elements have minimum 44×44px touch targets on mobile
    - Restore multi-column layout at ≥768px
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5_

- [ ] 13. CSS variables and global styles
  - [ ] 13.1 Update global CSS and design system tokens
    - Update `src/app/globals.css` with CSS custom properties for mode-specific theming
    - Define variables for each UX mode: background, opacity, font-scale, animation-state, spacing-multiplier
    - Ensure dark-mode-only color scheme with slate-based backgrounds
    - Set minimum contrast ratio 4.5:1 for foreground text
    - Use system font stack
    - Limit glassmorphism (backdrop-blur) to max one panel per viewport
    - Ensure no animation exceeds 8s for ambient loops
    - Avoid neon/cyberpunk styling: no saturated glow > 0.3 opacity, no saturation > 80% on interactive elements, no strobing
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5, 13.6_

- [ ] 14. Final checkpoint
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document using fast-check
- Unit tests validate specific examples and edge cases
- The project already has framer-motion and lucide-react installed; zustand, react-use-websocket, recharts, and fast-check need to be added
- All code uses TypeScript with strict mode enabled (already configured in tsconfig.json)
- Path alias `@/*` maps to `./src/*` (already configured)

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["2.1", "13.1"] },
    { "id": 2, "tasks": ["2.2", "3.1", "3.2", "3.3"] },
    { "id": 3, "tasks": ["3.4", "3.5", "3.6", "4.1"] },
    { "id": 4, "tasks": ["4.2", "6.1"] },
    { "id": 5, "tasks": ["7.1", "7.2", "7.3", "7.4", "7.5"] },
    { "id": 6, "tasks": ["7.6", "8.1", "8.2", "9.1"] },
    { "id": 7, "tasks": ["8.3", "11.1", "12.1"] }
  ]
}
```
