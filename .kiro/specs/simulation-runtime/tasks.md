# Implementation Plan: Simulation Playground & Runtime Visualization

## Overview

This plan implements two new pages (`/simulation` and `/runtime`) with supporting infrastructure: Zustand store, local policy engine, recharts timeline, ReactFlow pipeline graph, top navigation, and a mock WebSocket server. Tasks are ordered so each step builds on the previous, with property-based tests placed close to the code they validate.

## Tasks

- [ ] 1. Package installation and project setup
  - [ ] 1.1 Install production dependencies (zustand, recharts, react-use-websocket, reactflow) and dev dependency (fast-check)
    - Run: `npm install zustand recharts react-use-websocket reactflow` and `npm install -D fast-check`
    - Verify package.json includes all new dependencies
    - _Requirements: 1.1_

  - [ ] 1.2 Create type definitions for simulation domain
    - Create `src/types/simulation.ts` with: `SignalKey`, `SignalValues`, `SignalSnapshot`, `ScenarioPresetName`, `ScenarioPreset`, `ResponseMode`, `Pacing`, `ResponsePolicy`
    - All signal values typed as `number` in range [0.0, 1.0]
    - _Requirements: 1.2, 3.2, 5.1_

  - [ ] 1.3 Create type definitions for pipeline domain
    - Create `src/types/pipeline.ts` with: `PipelineStage`, `NodeStatus`, `PipelineEvent`, `PipelineNodeState`
    - PipelineStage is a union of 10 stage names; NodeStatus is 'active' | 'idle' | 'stale' | 'never_fired'
    - _Requirements: 9.2, 10.1, 10.2, 10.3, 10.4_

- [ ] 2. Policy engine pure functions
  - [ ] 2.1 Implement the local policy engine
    - Create `src/lib/policy-engine.ts` with functions: `deriveResponseMode`, `deriveSentenceCount`, `deriveQuestionAllowance`, `derivePacing`, `deriveSilenceAllowance`, `deriveResponsePolicy`
    - Export `SCENARIO_PRESETS` constant with all 5 named presets and their signal values
    - Mode priority order: minimal → grounding → supportive → reflective → practical → neutral
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 4.2, 4.3, 4.4, 4.5, 4.6_

  - [ ]* 2.2 Write property test: Mode Derivation Priority (Property 1)
    - **Property 1: Policy Engine Mode Derivation Priority**
    - Generate arbitrary floats [0,1] for all 5 signals; verify first-match-wins priority order
    - **Validates: Requirements 5.3**

  - [ ]* 2.3 Write property test: Sentence and Question Derivation (Property 2)
    - **Property 2: Policy Engine Sentence and Question Derivation**
    - Generate arbitrary ResponseMode; verify sentence count and question allowance within specified ranges
    - **Validates: Requirements 5.4, 5.5**

  - [ ]* 2.4 Write property test: Pacing Derivation (Property 3)
    - **Property 3: Policy Engine Pacing Derivation**
    - Generate arbitrary floats [0,1] for stress, cognitive_load, engagement; verify pacing rules
    - **Validates: Requirements 5.6**

  - [ ]* 2.5 Write property test: Silence Derivation (Property 4)
    - **Property 4: Policy Engine Silence Derivation**
    - Generate arbitrary floats [0,1] for stress and recovery; verify silence = true iff stress > 0.70 OR recovery > 0.60
    - **Validates: Requirements 5.7**

- [ ] 3. Signal stability and pipeline status utilities
  - [ ] 3.1 Implement signal stability computation
    - Create `src/lib/signal-stability.ts` with `computeSignalStability(signals: SignalValues): number`
    - Formula: `max(0, min(1, 1 - stddev(signals)))` using population standard deviation of 5 values
    - _Requirements: 8.6_

  - [ ]* 3.2 Write property test: Signal Stability Computation (Property 8)
    - **Property 8: Signal Stability Computation**
    - Generate arbitrary 5 floats [0,1]; verify result equals max(0, min(1, 1 - stddev))
    - **Validates: Requirements 8.6**

  - [ ] 3.3 Implement pipeline node status derivation
    - Create `src/lib/pipeline-status.ts` with `deriveNodeStatus(lastEventTime, now)`, `getStatusColor(status)`, `formatLineageId(lineageId)`
    - Status thresholds: active (<2s), idle (2–10s), stale (>10s), never_fired (null)
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 11.1, 11.3_

  - [ ]* 3.4 Write property test: Pipeline Node Status Color Derivation (Property 9)
    - **Property 9: Pipeline Node Status Color Derivation**
    - Generate arbitrary elapsed time [0, 60000]ms or null; verify correct status returned
    - **Validates: Requirements 10.1, 10.2, 10.3, 10.4**

  - [ ]* 3.5 Write property test: Lineage ID Truncation (Property 10)
    - **Property 10: Lineage ID Truncation**
    - Generate arbitrary strings [0, 100] chars or null; verify first 8 chars returned (or null for null input)
    - **Validates: Requirements 11.1, 11.3**

- [ ] 4. Checkpoint - Core utilities verified
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 5. Zustand SimulationStore
  - [ ] 5.1 Implement the SimulationStore
    - Create `src/stores/simulation-store.ts` using Zustand `create()`
    - State: `signals` (default all 0.5), `activePreset` ('Custom'), `history` (empty array, max 30)
    - Actions: `setSignal(key, value)` — updates signal and sets preset to 'Custom'; `applyPreset(name)` — sets signals from SCENARIO_PRESETS; `resetToDefaults()`; `addSnapshot(snapshot)` — appends and trims to 30
    - _Requirements: 1.2, 1.3, 1.4, 4.7_

  - [ ]* 5.2 Write property test: History Bounded Buffer (Property 5)
    - **Property 5: Simulation Store History Bounded Buffer**
    - Generate arbitrary sequences of 1–50 snapshots; verify history never exceeds 30 and is chronologically ordered
    - **Validates: Requirements 1.4, 8.5**

  - [ ]* 5.3 Write property test: Scenario Preset Application (Property 6)
    - **Property 6: Scenario Preset Application**
    - Generate arbitrary preset name (excluding Custom); verify store signals match predefined values exactly
    - **Validates: Requirements 4.2, 4.3, 4.4, 4.5, 4.6**

  - [ ]* 5.4 Write property test: Preset-to-Custom Transition (Property 7)
    - **Property 7: Preset-to-Custom Transition**
    - Apply arbitrary preset, then call setSignal with arbitrary key and value; verify activePreset becomes 'Custom'
    - **Validates: Requirements 4.7**

  - [ ]* 5.5 Write property test: Signal Slider Store Synchronization (Property 11)
    - **Property 11: Signal Slider Store Synchronization**
    - Generate arbitrary signal key + float [0,1]; verify store.signals[key] equals provided value after setSignal
    - **Validates: Requirements 1.3, 3.3**

- [ ] 6. TopNavigation component
  - [ ] 6.1 Implement TopNavigation component
    - Create `src/components/TopNavigation.tsx` as a 'use client' component
    - Fixed horizontal bar at top, z-50, with links: Dashboard (/), Voice (/interaction), Simulation (/simulation), Runtime (/runtime)
    - Use `usePathname()` from next/navigation to highlight active link with distinct styling (bottom border + color)
    - Minimum touch target 44x44px per link; use lucide-react icons
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

  - [ ] 6.2 Integrate TopNavigation into root layout
    - Update `src/app/layout.tsx` to render TopNavigation above page content
    - Adjust body padding to account for fixed nav height
    - _Requirements: 2.1, 2.4_

- [ ] 7. Simulation page components
  - [ ] 7.1 Implement ScenarioPresetSelector component
    - Create `src/components/simulation/ScenarioPresetSelector.tsx`
    - Render 6 preset buttons (HIGH_STRESS, OVERLOAD, RECOVERY, LATE_NIGHT, FOCUS, Custom)
    - Highlight active preset; call `onSelect` callback on click
    - _Requirements: 4.1, 4.7_

  - [ ] 7.2 Implement SignalSlider component
    - Create `src/components/simulation/SignalSlider.tsx`
    - Range input: min=0, max=1, step=0.01; display numeric value (2 decimal places) adjacent to slider
    - Call onChange synchronously on input event
    - _Requirements: 3.2, 3.4_

  - [ ] 7.3 Implement ResponsePreview component
    - Create `src/components/simulation/ResponsePreview.tsx`
    - Display derived mode, sentences, questions, pacing, silence as label/value pairs
    - Apply framer-motion transition on mode change
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

  - [ ] 7.4 Implement InjectSignalButton component
    - Create `src/components/simulation/InjectSignalButton.tsx`
    - Disabled when `isConnected` is false; sends emotional_state message via WebSocket on click
    - On success, appends snapshot to history via store
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

  - [ ] 7.5 Implement StateTimelineChart component
    - Create `src/components/simulation/StateTimelineChart.tsx`
    - recharts LineChart with max 30 data points
    - 5 lines: stress (red), cognitive_load (amber), engagement (blue), recovery (green), signal_stability (grey)
    - X-axis: relative time (seconds ago); Y-axis: 0.0–1.0; smooth animation on update
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_

- [ ] 8. Simulation page route
  - [ ] 8.1 Create the /simulation page
    - Create `src/app/simulation/page.tsx`
    - Compose: ScenarioPresetSelector, SignalSlider x5, ResponsePreview, InjectSignalButton, StateTimelineChart
    - Read signals from SimulationStore via selectors; pass through deriveResponsePolicy for preview
    - Use react-use-websocket for WebSocket connection management
    - _Requirements: 3.1, 3.3, 13.1_

  - [ ]* 8.2 Write property test: Inject Signal Message Structure (Property 12)
    - **Property 12: Inject Signal Message Structure**
    - Generate arbitrary 5 floats [0,1]; verify constructed message has type 'emotional_state' and data matches signal values
    - **Validates: Requirements 7.2**

- [ ] 9. Checkpoint - Simulation page complete
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 10. Runtime page components
  - [ ] 10.1 Implement PipelineNode custom ReactFlow node
    - Create `src/components/runtime/PipelineNode.tsx`
    - Custom node component with background color based on NodeStatus (green/amber/red/grey)
    - Display stage name as label
    - _Requirements: 9.2, 10.1, 10.2, 10.3, 10.4_

  - [ ] 10.2 Implement RuntimeGraph component
    - Create `src/components/runtime/RuntimeGraph.tsx`
    - ReactFlow canvas with 10 PipelineNodes in fixed horizontal layout (no drag)
    - 9 directed edges connecting sequential nodes; edge labels show first 8 chars of lineage_id
    - Animate edges on active data flow
    - Connect to WebSocket for pipeline_event messages; re-evaluate node status every 1 second via setInterval
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 10.5, 11.1, 11.2, 11.3_

- [ ] 11. Runtime page route
  - [ ] 11.1 Create the /runtime page
    - Create `src/app/runtime/page.tsx`
    - Render RuntimeGraph component with WebSocket connection to backend/mock server
    - Show disconnected banner when WebSocket is not connected
    - _Requirements: 9.1, 13.2, 13.3_

- [ ] 12. Mock WebSocket server
  - [ ] 12.1 Implement the mock WebSocket server script
    - Create `scripts/mock-ws-server.js` as standalone Node.js script using 'ws' package
    - Listen on ws://localhost:8080
    - On client connect: begin emitting pipeline_event messages within 1 second
    - Generate UUID lineage_id per simulated utterance; emit events for all 10 stages sequentially
    - Configurable interval via EMIT_INTERVAL_MS env var (default: 500ms)
    - Add `"mock-ws"` script to package.json: `"node scripts/mock-ws-server.js"`
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5_

- [ ] 13. Final checkpoint - All features integrated
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document using fast-check
- Unit tests validate specific examples and edge cases
- The mock WebSocket server enables independent frontend development without backend dependency
- TypeScript is used for all implementation; the project uses Next.js App Router with Tailwind CSS

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "1.3"] },
    { "id": 2, "tasks": ["2.1", "3.1", "3.3"] },
    { "id": 3, "tasks": ["2.2", "2.3", "2.4", "2.5", "3.2", "3.4", "3.5"] },
    { "id": 4, "tasks": ["5.1"] },
    { "id": 5, "tasks": ["5.2", "5.3", "5.4", "5.5", "6.1"] },
    { "id": 6, "tasks": ["6.2", "7.1", "7.2", "7.3", "7.4", "7.5"] },
    { "id": 7, "tasks": ["8.1", "10.1"] },
    { "id": 8, "tasks": ["8.2", "10.2"] },
    { "id": 9, "tasks": ["11.1", "12.1"] }
  ]
}
```
