# Requirements Document

## Introduction

The Simulation Playground & Runtime Visualization feature (Phase 3) extends the PulseCompanion frontend with two new pages: a Simulation Playground (`/simulation`) for injecting emotional states and observing real-time system adaptation, and a Runtime Graph (`/runtime`) for visualizing the live voice pipeline as a node graph. This phase also introduces package infrastructure (zustand, recharts, react-use-websocket, reactflow), a local policy engine replica for instant preview, a state timeline chart, a top navigation bar, and a mock WebSocket server for independent development.

## Glossary

- **Simulation_Playground**: The `/simulation` page that allows users to inject emotional signal states and observe derived response policy changes in real-time
- **Runtime_Graph**: The `/runtime` page that displays the live voice pipeline as a directed node graph using ReactFlow
- **Policy_Engine**: The local client-side replica of the backend ResponsePolicyEngine that derives response parameters (mode, sentences, questions, pacing, silence) from emotional signal values
- **Signal_Slider**: A range input control (0.0–1.0) for adjusting individual emotional signal values (stress, cognitive_load, engagement, openness, recovery)
- **Scenario_Preset**: A predefined set of signal values representing a named emotional scenario (HIGH_STRESS, OVERLOAD, RECOVERY, LATE_NIGHT, FOCUS, Custom)
- **Response_Preview**: The live display panel showing derived policy parameters (mode, sentences, questions, pacing, silence) computed locally by the Policy_Engine
- **State_Timeline**: A recharts LineChart displaying the last 30 emotional state snapshots over time
- **Pipeline_Node**: A ReactFlow node representing a single stage in the voice pipeline (VAD, Transcription, Prosody, Fusion, Policy, Prompt, LLM, Enforcer, TTS, Output)
- **Lineage_ID**: A unique identifier that traces a single utterance through all pipeline stages, displayed as the first 8 characters on graph edges
- **Top_Navigation**: A horizontal navigation bar at the top of the application linking Dashboard, Voice, Simulation, and Runtime pages
- **Mock_WebSocket_Server**: A Node.js script that emits fake pipeline stage events with lineage IDs for development and testing of the Runtime_Graph
- **Simulation_Store**: A Zustand store managing simulation state including current signal values, active preset, and signal history
- **Node_Status**: The visual state of a Pipeline_Node determined by time since last event: active (green, <2s), idle (amber, 2–10s), stale (red, >10s), never_fired (grey)

## Requirements

### Requirement 1: Package Installation & Store Infrastructure

**User Story:** As a developer, I want all required packages installed and store infrastructure created, so that the simulation and runtime features have the necessary dependencies and state management foundation.

#### Acceptance Criteria

1. THE build system SHALL include zustand, recharts, react-use-websocket, and reactflow as production dependencies in package.json
2. WHEN the application starts, THE Simulation_Store SHALL initialize with default signal values of 0.5 for stress, cognitive_load, engagement, openness, and recovery
3. THE Simulation_Store SHALL expose actions for updating individual signal values, applying a Scenario_Preset, and resetting to defaults
4. THE Simulation_Store SHALL maintain a history array of up to 30 emotional state snapshots ordered chronologically

### Requirement 2: Top Navigation Bar

**User Story:** As a user, I want a horizontal top navigation bar, so that I can navigate between Dashboard, Voice, Simulation, and Runtime pages.

#### Acceptance Criteria

1. THE Top_Navigation SHALL render as a fixed horizontal bar at the top of the viewport on all pages
2. THE Top_Navigation SHALL contain navigation links to Dashboard (/), Voice (/interaction), Simulation (/simulation), and Runtime (/runtime)
3. WHEN the current route matches a navigation link, THE Top_Navigation SHALL visually indicate the active link with distinct styling
4. THE Top_Navigation SHALL replace or supplement the existing vertical NavigationRail as the primary navigation mechanism
5. THE Top_Navigation SHALL remain accessible with a minimum touch target of 44x44 pixels for each navigation link

### Requirement 3: Simulation Playground Page

**User Story:** As a user, I want a simulation playground page, so that I can inject emotional states and observe how the system adapts its response policy in real-time.

#### Acceptance Criteria

1. WHEN the user navigates to /simulation, THE Simulation_Playground SHALL render the scenario preset selector, signal sliders, and Response_Preview panel
2. THE Simulation_Playground SHALL provide Signal_Sliders for stress, cognitive_load, engagement, openness, and recovery, each with a range of 0.0 to 1.0 and step of 0.01
3. WHEN the user adjusts a Signal_Slider, THE Simulation_Playground SHALL update the Simulation_Store and recompute the Response_Preview within the same render cycle
4. THE Simulation_Playground SHALL display the current numeric value of each Signal_Slider adjacent to the slider control

### Requirement 4: Scenario Presets

**User Story:** As a user, I want predefined scenario presets, so that I can quickly load common emotional state configurations without manually adjusting each slider.

#### Acceptance Criteria

1. THE Simulation_Playground SHALL provide selectable Scenario_Presets: HIGH_STRESS, OVERLOAD, RECOVERY, LATE_NIGHT, FOCUS, and Custom
2. WHEN the user selects HIGH_STRESS, THE Simulation_Playground SHALL set signal values to stress=0.80, cognitive_load=0.70, engagement=0.30, openness=0.20, recovery=0.20
3. WHEN the user selects OVERLOAD, THE Simulation_Playground SHALL set signal values to stress=0.90, cognitive_load=0.85, engagement=0.20, openness=0.10, recovery=0.10
4. WHEN the user selects RECOVERY, THE Simulation_Playground SHALL set signal values to stress=0.30, cognitive_load=0.30, engagement=0.60, openness=0.75, recovery=0.75
5. WHEN the user selects LATE_NIGHT, THE Simulation_Playground SHALL set signal values to stress=0.50, cognitive_load=0.65, engagement=0.25, openness=0.40, recovery=0.40
6. WHEN the user selects FOCUS, THE Simulation_Playground SHALL set signal values to stress=0.20, cognitive_load=0.40, engagement=0.85, openness=0.70, recovery=0.70
7. WHEN the user manually adjusts any Signal_Slider after selecting a preset, THE Simulation_Playground SHALL switch the active preset indicator to Custom

### Requirement 5: Local Policy Engine

**User Story:** As a user, I want the simulation preview to derive response parameters locally, so that I can see immediate feedback without waiting for backend responses.

#### Acceptance Criteria

1. THE Policy_Engine SHALL derive response parameters (mode, sentences, questions, pacing, silence) from the current signal values using the same rules as the backend ResponsePolicyEngine
2. WHEN signal values change, THE Policy_Engine SHALL recompute derived parameters synchronously without making any network request
3. THE Policy_Engine SHALL derive the response mode based on signal thresholds: minimal (stress > 0.75), grounding (cognitive_load > 0.70 AND stress > 0.60), supportive (stress > 0.50 AND engagement < 0.40), reflective (engagement > 0.60 AND stress < 0.40), practical (cognitive_load > 0.50 AND engagement > 0.50), neutral (fallback)
4. THE Policy_Engine SHALL derive sentence count: 1 sentence for minimal mode, 2 sentences for grounding mode, 2–3 sentences for supportive mode, 3–4 sentences for reflective mode, 2–3 sentences for practical mode, 2 sentences for neutral mode
5. THE Policy_Engine SHALL derive question allowance: 0 questions for minimal and grounding modes, 1 question for supportive and practical modes, 1–2 questions for reflective mode, 1 question for neutral mode
6. THE Policy_Engine SHALL derive pacing value: slow (stress > 0.60 OR cognitive_load > 0.70), moderate (engagement > 0.50), normal (fallback)
7. THE Policy_Engine SHALL derive silence allowance: true when stress > 0.70 OR recovery > 0.60, false otherwise

### Requirement 6: Response Preview Panel

**User Story:** As a user, I want to see the derived response parameters displayed clearly, so that I can understand how signal changes affect the system behavior.

#### Acceptance Criteria

1. THE Response_Preview SHALL display the derived mode, sentence count, question allowance, pacing, and silence allowance
2. WHEN signal values change, THE Response_Preview SHALL update all displayed parameters within the same render cycle
3. THE Response_Preview SHALL visually distinguish each parameter with a label and value pair
4. WHEN the derived mode changes, THE Response_Preview SHALL apply a visual transition to indicate the mode change

### Requirement 7: Inject Signal Action

**User Story:** As a user, I want to inject the current signal state to the backend, so that I can observe the system's actual response to the simulated emotional state.

#### Acceptance Criteria

1. THE Simulation_Playground SHALL provide an "Inject Signal" button
2. WHEN the user activates the "Inject Signal" button, THE Simulation_Playground SHALL send the current signal values to the backend via WebSocket as an emotional_state message
3. WHILE the WebSocket connection is disconnected, THE "Inject Signal" button SHALL be visually disabled and non-interactive
4. WHEN the signal injection succeeds, THE Simulation_Playground SHALL append the current signal values as a new snapshot to the State_Timeline history

### Requirement 8: State Timeline Chart

**User Story:** As a user, I want a timeline chart showing recent emotional state history, so that I can observe signal trends over time.

#### Acceptance Criteria

1. THE State_Timeline SHALL render as a recharts LineChart displaying the last 30 emotional state snapshots
2. THE State_Timeline SHALL display 5 lines: stress (red), cognitive_load (amber), engagement (blue), recovery (green), and signal_stability (grey)
3. THE State_Timeline SHALL use relative time in seconds ago as the X-axis and a range of 0.0 to 1.0 as the Y-axis
4. WHEN a new snapshot is added, THE State_Timeline SHALL update the chart with smooth animation
5. WHEN the history exceeds 30 snapshots, THE State_Timeline SHALL remove the oldest snapshot to maintain a maximum of 30 data points
6. THE State_Timeline SHALL compute signal_stability as 1.0 minus the standard deviation of the five signal values in each snapshot, clamped to [0.0, 1.0]

### Requirement 9: Runtime Graph Page

**User Story:** As a user, I want a runtime graph page showing the live voice pipeline, so that I can monitor the status of each processing stage in real-time.

#### Acceptance Criteria

1. WHEN the user navigates to /runtime, THE Runtime_Graph SHALL render a ReactFlow node graph displaying pipeline stages from left to right
2. THE Runtime_Graph SHALL display exactly 10 Pipeline_Nodes in fixed order: VAD, Transcription, Prosody, Fusion, Policy, Prompt, LLM, Enforcer, TTS, Output
3. THE Runtime_Graph SHALL connect Pipeline_Nodes with directed edges in sequential order from VAD to Output
4. THE Runtime_Graph SHALL use a fixed horizontal layout with nodes positioned left to right without user drag capability
5. WHEN a pipeline stage event is received via WebSocket, THE Runtime_Graph SHALL update the corresponding Pipeline_Node status based on time since last event

### Requirement 10: Pipeline Node Status Colors

**User Story:** As a user, I want pipeline nodes to show their status through color, so that I can quickly identify active, idle, and stale stages.

#### Acceptance Criteria

1. WHEN a Pipeline_Node last received an event less than 2 seconds ago, THE Runtime_Graph SHALL render the node with a green background indicating active status
2. WHEN a Pipeline_Node last received an event between 2 and 10 seconds ago, THE Runtime_Graph SHALL render the node with an amber background indicating idle status
3. WHEN a Pipeline_Node last received an event more than 10 seconds ago, THE Runtime_Graph SHALL render the node with a red background indicating stale status
4. WHILE a Pipeline_Node has never received an event, THE Runtime_Graph SHALL render the node with a grey background indicating never_fired status
5. THE Runtime_Graph SHALL re-evaluate node status colors at a minimum interval of 1 second

### Requirement 11: Edge Lineage Display

**User Story:** As a user, I want to see lineage IDs on pipeline edges, so that I can trace individual utterances through the processing pipeline.

#### Acceptance Criteria

1. WHEN a pipeline stage event contains a lineage_id, THE Runtime_Graph SHALL display the first 8 characters of the lineage_id on the corresponding edge
2. WHEN data flows through an edge, THE Runtime_Graph SHALL animate the edge to indicate active data transfer
3. WHILE no lineage_id is available for an edge, THE Runtime_Graph SHALL display the edge without a label

### Requirement 12: Mock WebSocket Server

**User Story:** As a developer, I want a mock WebSocket server that emits fake pipeline events, so that I can develop and test the Runtime_Graph independently of the backend.

#### Acceptance Criteria

1. THE Mock_WebSocket_Server SHALL be implemented as a standalone Node.js script in the project repository
2. WHEN started, THE Mock_WebSocket_Server SHALL emit pipeline stage events at configurable intervals with randomized lineage IDs
3. THE Mock_WebSocket_Server SHALL emit events for all 10 pipeline stages (VAD, Transcription, Prosody, Fusion, Policy, Prompt, LLM, Enforcer, TTS, Output) in sequential order per lineage
4. THE Mock_WebSocket_Server SHALL generate a new lineage_id (UUID format) for each simulated utterance passing through the pipeline
5. WHEN a client connects, THE Mock_WebSocket_Server SHALL begin emitting events within 1 second of connection establishment

### Requirement 13: Route Configuration

**User Story:** As a user, I want the simulation and runtime pages accessible via URL routes, so that I can navigate directly to each feature.

#### Acceptance Criteria

1. WHEN the user navigates to /simulation, THE application SHALL render the Simulation_Playground page
2. WHEN the user navigates to /runtime, THE application SHALL render the Runtime_Graph page
3. THE application SHALL include /simulation and /runtime routes within the Next.js App Router file structure
