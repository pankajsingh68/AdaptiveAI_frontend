# Requirements Document

## Introduction

PulseCompanion Frontend is an adaptive emotional operating system interface built with Next.js, TypeScript, and Tailwind CSS. Unlike traditional chatbot UIs, the interface itself adapts its visual presentation, layout, and interaction patterns based on real-time emotional state data streamed from a backend via WebSocket. The system derives a UX mode (NORMAL, CALM, FOCUSED, OVERLOAD, RECOVERY) from emotional metrics and smoothly transitions the entire UI to match the user's current cognitive and emotional state.

## Glossary

- **Dashboard**: The main adaptive interface at /dashboard containing conversation, emotional state, and runtime panels
- **Adaptive_Shell**: The root layout wrapper that applies UX mode-specific CSS classes and transitions to the entire dashboard
- **Emotional_State_Panel**: The component displaying animated bars for stress, cognitive_load, engagement, emotional_openness, and recovery_state metrics
- **Runtime_Status_Bar**: A compact top bar showing WebSocket connection status, current response mode, LLM backend, active sessions, and version
- **Conversation_Panel**: The message display area that renders chat messages with mode-appropriate styling
- **Message_Bubble**: An individual message component that adapts its visual styling based on the active response_mode
- **Input_Bar**: The text input component at the bottom of the dashboard for sending messages
- **State_Timeline**: A component displaying the last 20 emotional state snapshots as a historical view
- **Mode_Indicator**: A badge component showing the current response_mode value
- **Emotional_Store**: A Zustand store managing emotional state values and history
- **Runtime_Store**: A Zustand store managing system health, response mode, and connection status
- **Conversation_Store**: A Zustand store managing message history
- **WebSocket_Provider**: A React context provider managing WebSocket connection lifecycle and message distribution
- **UX_Mode**: One of NORMAL, CALM, FOCUSED, OVERLOAD, or RECOVERY, derived from emotional state values
- **Response_Mode**: The backend-determined communication style: minimal, grounding, supportive, reflective, practical, neutral, or silence
- **Session_ID**: A UUID identifying the current user session, persisted in sessionStorage

## Requirements

### Requirement 1: WebSocket Connection Management

**User Story:** As a user, I want the dashboard to automatically connect to the backend WebSocket on load, so that I receive real-time emotional state and conversation updates without manual intervention.

#### Acceptance Criteria

1. WHEN the Dashboard mounts, THE WebSocket_Provider SHALL establish a connection to ws://localhost:8000/ws/{session_id} using the stored Session_ID and set the connection status to "connecting" until the connection is confirmed open
2. WHEN no Session_ID exists in sessionStorage, THE WebSocket_Provider SHALL generate a new UUID via crypto.randomUUID() and persist it in sessionStorage before initiating the connection
3. WHEN a Session_ID exists in sessionStorage, THE WebSocket_Provider SHALL reuse the existing Session_ID for the connection
4. WHEN the WebSocket connection is lost due to a network error or server-initiated close, THE WebSocket_Provider SHALL attempt reconnection using a fixed 3-second interval between attempts, up to a maximum of 5 attempts
5. IF all 5 reconnection attempts fail, THEN THE WebSocket_Provider SHALL set the connection status to "disconnected" and display a visible indicator that communicates the loss of real-time updates to the user
6. WHEN a WebSocket message is received with valid JSON, THE WebSocket_Provider SHALL parse the message and distribute updates to the Emotional_Store, Runtime_Store, and Conversation_Store
7. IF a WebSocket message is received that is not valid JSON or does not match the expected message schema, THEN THE WebSocket_Provider SHALL discard the message without updating any store and log the error to the browser console

### Requirement 2: Emotional State Display

**User Story:** As a user, I want to see my current emotional metrics displayed as animated bars, so that I have real-time awareness of my detected emotional state.

#### Acceptance Criteria

1. THE Emotional_State_Panel SHALL display five animated progress bars for stress, cognitive_load, engagement, emotional_openness, and recovery_state, each representing a value in the range 0.0 to 1.0
2. WHEN the Emotional_Store receives updated values, THE Emotional_State_Panel SHALL animate bar width transitions using a 300-millisecond ease duration from the previous value to the new value
3. WHEN the stress value exceeds 0.6, THE Emotional_State_Panel SHALL render the stress bar in red
4. WHEN the cognitive_load value exceeds 0.5, THE Emotional_State_Panel SHALL render the cognitive_load bar in amber
5. WHEN the stress value is 0.6 or below, THE Emotional_State_Panel SHALL render the stress bar in its default color; WHEN the cognitive_load value is 0.5 or below, THE Emotional_State_Panel SHALL render the cognitive_load bar in its default color
6. THE Emotional_State_Panel SHALL render the engagement bar in blue, the emotional_openness bar in purple, and the recovery_state bar in green
7. THE Emotional_State_Panel SHALL display a badge indicating the dominant_source value as a text label identifying which input source currently has the highest influence on the emotional state
8. IF the Emotional_Store provides a value outside the range 0.0 to 1.0 for any metric, THEN THE Emotional_State_Panel SHALL clamp the displayed bar to the nearest bound (0.0 or 1.0)

### Requirement 3: Adaptive UX Mode Derivation

**User Story:** As a user, I want the interface to automatically adapt its visual presentation based on my emotional state, so that the UI supports my current cognitive capacity without requiring manual adjustment.

#### Acceptance Criteria

1. WHEN overload_detected is true, THE Adaptive_Shell SHALL set UX_Mode to OVERLOAD, taking priority over all other mode conditions
2. WHEN recovery_mode_active is true and overload_detected is false, THE Adaptive_Shell SHALL set UX_Mode to RECOVERY
3. WHEN stress is below 0.4 and cognitive_load is below 0.4 and neither overload nor recovery is active, THE Adaptive_Shell SHALL set UX_Mode to NORMAL
4. WHEN engagement exceeds 0.6 and stress is below 0.5 and neither overload nor recovery is active and the NORMAL condition is not met, THE Adaptive_Shell SHALL set UX_Mode to FOCUSED
5. WHEN none of the conditions for OVERLOAD, RECOVERY, NORMAL, or FOCUSED are met, THE Adaptive_Shell SHALL set UX_Mode to CALM as the default fallback
6. WHEN UX_Mode changes, THE Adaptive_Shell SHALL animate the transition of opacity, layout density, and color palette between the previous mode style and the new mode style over 800 milliseconds using Framer Motion
7. THE Adaptive_Shell SHALL evaluate mode conditions in strict priority order: OVERLOAD first, then RECOVERY, then NORMAL, then FOCUSED, then CALM, selecting the first mode whose condition is satisfied
8. IF stress, cognitive_load, or engagement values are unavailable or outside the valid range of 0.0 to 1.0, THEN THE Adaptive_Shell SHALL retain the current UX_Mode unchanged until valid values are received

### Requirement 4: UX Mode Visual Styling

**User Story:** As a user, I want each UX mode to have a distinct visual treatment, so that the interface clearly communicates its adaptive state through visual cues.

#### Acceptance Criteria

1. WHILE UX_Mode is NORMAL, THE Adaptive_Shell SHALL apply bg-slate-950 background, enable all animations at their configured durations, and render all UI elements at 100% opacity
2. WHILE UX_Mode is CALM, THE Adaptive_Shell SHALL apply bg-slate-900 background, disable all non-essential animations (only persistent status indicators remain animated), and reduce the saturation of accent colors by 30% relative to NORMAL mode
3. WHILE UX_Mode is FOCUSED, THE Adaptive_Shell SHALL apply bg-slate-950 background, increase text-to-background contrast ratio to at least 7:1 for all body text, and hide all elements not related to the user's current primary task
4. WHILE UX_Mode is OVERLOAD, THE Adaptive_Shell SHALL apply bg-slate-950 background, display only one content card at a time, increase base font size by 25% relative to NORMAL mode, and hide all panels except the primary content panel
5. WHILE UX_Mode is RECOVERY, THE Adaptive_Shell SHALL apply bg-slate-900 background, play a cyclic opacity animation (fading between 70% and 100% opacity over a 4-second period), reduce accent color saturation by 50% relative to NORMAL mode, and increase spacing between content sections by 50% relative to NORMAL mode
6. WHEN UX_Mode changes from one mode to another, THE Adaptive_Shell SHALL animate the transition between visual states over 800 milliseconds using an ease-in-out timing function
7. IF UX_Mode is set to an unrecognized value, THEN THE Adaptive_Shell SHALL fall back to the NORMAL mode visual styling and retain all UI elements in their default state

### Requirement 5: Dashboard Layout

**User Story:** As a user, I want a structured dashboard layout with conversation, emotional state, and runtime information clearly organized, so that I can access all relevant information efficiently.

#### Acceptance Criteria

1. WHILE UX_Mode is NORMAL, CALM, or FOCUSED, THE Dashboard SHALL render a three-zone layout with the Runtime_Status_Bar at the top, the Conversation_Panel occupying 60% width on the left, and the Emotional_State_Panel, Mode_Indicator, and State_Timeline occupying 40% width on the right
2. THE Dashboard SHALL render the Input_Bar fixed at the bottom of the viewport, remaining visible regardless of scroll position within any panel
3. THE Runtime_Status_Bar SHALL remain fixed at the top of the viewport across all UX_Mode values
4. WHILE UX_Mode is OVERLOAD, THE Dashboard SHALL hide the right panel and expand the Conversation_Panel to 100% width
5. WHILE UX_Mode is OVERLOAD, THE Conversation_Panel SHALL display only the single most recent message and hide all previous messages
6. WHILE UX_Mode is RECOVERY, THE Dashboard SHALL reduce the right panel width from 40% to 25% and increase the base font size from 14px to 18px across all dashboard text elements
7. WHEN UX_Mode transitions from OVERLOAD to any other mode, THE Dashboard SHALL restore the right panel to its designated width within 300 milliseconds

### Requirement 6: Runtime Status Display

**User Story:** As a user, I want to see the system's operational status at a glance, so that I know whether the backend services are healthy and which mode the system is operating in.

#### Acceptance Criteria

1. THE Runtime_Status_Bar SHALL display a colored dot indicating WebSocket connection status: green for connected, amber for reconnecting, red for disconnected
2. THE Runtime_Status_Bar SHALL display a badge showing the current response_mode value as text matching one of: minimal, grounding, supportive, reflective, practical, neutral, or silence
3. THE Runtime_Status_Bar SHALL display the LLM backend name (truncated to 32 characters with ellipsis if longer), active session count as a numeric value, and system version string
4. WHEN the Runtime_Store degraded flag changes to true, THE Runtime_Status_Bar SHALL display a visible warning icon alongside a "Degraded" text label that remains visible until the degraded flag returns to false
5. IF runtime data (LLM backend name, active session count, or system version) is not yet available from the Runtime_Store, THEN THE Runtime_Status_Bar SHALL display placeholder indicators for each unavailable field until data is received

### Requirement 7: Mode-Aware Message Rendering

**User Story:** As a user, I want chat messages to be styled according to the active response mode, so that the visual presentation of messages reinforces the communication intent.

#### Acceptance Criteria

1. WHILE response_mode is "grounding", THE Message_Bubble SHALL render with a font size at least 2px larger than the base message font size and a fade-in animation with a duration between 800ms and 1200ms
2. WHILE response_mode is "minimal", THE Message_Bubble SHALL render with reduced padding (no more than 8px vertical, 12px horizontal), no border glow, no animated elements, and no metadata row beneath the message content
3. WHILE response_mode is "supportive", THE Message_Bubble SHALL render with a warm-tone background tint (hue range 20–45 on the HSL scale at 10–20% opacity) and a pulse animation on the left border indicator cycling every 2 to 3 seconds
4. WHILE response_mode is "reflective", THE Message_Bubble SHALL render message text in italic style with an indigo-hued background tint (hue range 220–260 on the HSL scale at 10–20% opacity)
5. WHILE response_mode is "silence", THE Message_Bubble SHALL render an animated ellipsis indicator that cycles opacity between 0.3 and 1.0 over a period of 1.5 to 2.5 seconds, and SHALL NOT display any text content
6. WHEN a new message is received, THE Conversation_Panel SHALL append the message to the end of the message list and scroll the viewport so the latest message is fully visible within 300ms
7. WHEN response_mode changes, THE Conversation_Panel SHALL apply the new mode styling only to messages received after the mode change and SHALL preserve the existing styling of previously rendered messages
8. IF response_mode is undefined or not one of "grounding", "minimal", "supportive", "reflective", or "silence", THEN THE Message_Bubble SHALL render using the default base styling with no mode-specific modifications

### Requirement 8: State Timeline History

**User Story:** As a user, I want to see a timeline of recent emotional state snapshots, so that I can observe trends and patterns in my emotional state over time.

#### Acceptance Criteria

1. THE State_Timeline SHALL display up to 20 emotional state snapshots in chronological order with the most recent snapshot appearing last
2. WHEN a new emotional state update is received, THE Emotional_Store SHALL append the snapshot to the history and remove the oldest entry if the history exceeds 20 entries
3. THE State_Timeline SHALL render each snapshot with a timestamp formatted as local time (HH:MM:SS) and visual indicators for the primary metric values (stress, cognitive_load, engagement, emotional_openness, recovery_state)
4. IF the history contains fewer than 20 snapshots, THEN THE State_Timeline SHALL display all available snapshots without placeholder entries
5. THE State_Timeline SHALL represent each metric value with a visual indicator that maps the 0.0–1.0 numeric range to a proportional filled length or size within the snapshot entry

### Requirement 9: Message Input and Sending

**User Story:** As a user, I want to type and send messages through the input bar, so that I can communicate with the system.

#### Acceptance Criteria

1. THE Input_Bar SHALL provide a text input field with a maximum length of 2000 characters and a send button that is visually enabled only when the input contains at least one non-whitespace character
2. WHEN the user submits a message via the send button or Enter key and the input contains at least one non-whitespace character, THE Input_Bar SHALL send the message through the WebSocket connection and clear the input field
3. IF the user attempts to send a message while the WebSocket connection status is "disconnected" or "reconnecting", THEN THE Input_Bar SHALL disable submission and display an indicator that messaging is unavailable
4. WHEN a message is sent, THE Conversation_Store SHALL append the message to the local message history with role "user", a generated id, the message content, and a timestamp
5. WHILE UX_Mode is OVERLOAD, THE Input_Bar SHALL render with only the text input field and send button visible, hiding all supplementary controls and decorative elements

### Requirement 10: Zustand Store Management

**User Story:** As a developer, I want centralized state management via Zustand stores, so that all components reactively update from a single source of truth.

#### Acceptance Criteria

1. WHEN a WebSocket message containing emotional state data is received, THE Emotional_Store SHALL update stress, cognitive_load, engagement, emotional_openness, and recovery_state values, each clamped to the range 0.0 to 1.0
2. WHEN a WebSocket message containing runtime data is received, THE Runtime_Store SHALL update response_mode, overload_detected, recovery_mode_active, conversational_pressure (range 0.0 to 1.0), and degraded values
3. WHEN a WebSocket message containing a conversation message is received, THE Conversation_Store SHALL append the message with id, role, content, timestamp, mode, and emotional_state_at_time, retaining a maximum of 200 messages and discarding the oldest when the limit is exceeded
4. WHEN the Emotional_Store receives an updated emotional state, THE Emotional_Store SHALL append the new state as a snapshot to the history array and remove the oldest entry if the history exceeds 20 entries
5. IF a WebSocket message is received with missing or invalid fields for a store, THEN THE respective store SHALL discard the malformed message and retain its current state unchanged
6. THE Emotional_Store SHALL initialize with all metric values set to 0 and an empty history array, THE Runtime_Store SHALL initialize with response_mode set to "neutral" and all flags set to false, and THE Conversation_Store SHALL initialize with an empty message array

### Requirement 11: Mobile Responsive Layout

**User Story:** As a mobile user, I want the dashboard to collapse into a single-column layout on smaller screens, so that the interface remains usable on mobile devices.

#### Acceptance Criteria

1. WHEN the viewport width is below 768 pixels, THE Dashboard SHALL collapse into a single-column layout with panels stacked vertically in the following order from top to bottom: Runtime_Status_Bar, Conversation_Panel, Emotional_State_Panel, Mode_Indicator, and State_Timeline
2. WHEN the viewport width is below 768 pixels, THE Dashboard SHALL keep the Input_Bar fixed at the bottom of the viewport so that it remains visible without scrolling
3. WHEN the viewport width is below 768 pixels, THE Dashboard SHALL display the Conversation_Panel above the fold occupying at least 70% of the visible viewport height, with the Emotional_State_Panel, Mode_Indicator, and State_Timeline accessible by scrolling below the Conversation_Panel
4. WHEN the viewport width changes from below 768 pixels to 768 pixels or above, THE Dashboard SHALL restore the multi-column layout as defined in Requirement 5
5. WHEN the viewport width is below 768 pixels, THE Dashboard SHALL render all interactive elements with a minimum touch target size of 44 by 44 pixels

### Requirement 12: Application Routing

**User Story:** As a user, I want the root URL to redirect to the dashboard, so that I immediately see the adaptive interface on load.

#### Acceptance Criteria

1. WHEN a user navigates to the root path (/), THE application SHALL perform a client-side redirect to /dashboard such that the browser URL updates to /dashboard within 2 seconds
2. WHEN a user navigates to /dashboard, THE application SHALL render the adaptive Dashboard page displaying the conversation panel, emotional state panel, and runtime status components
3. WHEN a user navigates to /simulation, THE application SHALL render a placeholder page displaying a visible indication that the simulation playground feature is planned for Phase 3
4. IF a user navigates to an undefined route, THEN THE application SHALL display a not-found page indicating the requested path does not exist

### Requirement 13: Design System Constraints

**User Story:** As a user, I want a clean, minimal, Samsung OneUI-inspired interface, so that the visual design feels purposeful and non-distracting.

#### Acceptance Criteria

1. THE Dashboard SHALL use a dark-mode-only color scheme with slate-based backgrounds and foreground text at a minimum contrast ratio of 4.5:1 against background surfaces
2. THE Dashboard SHALL use the system font stack for all typography
3. THE Dashboard SHALL limit glassmorphism effects (backdrop-blur with semi-transparent backgrounds) to a maximum of one panel per visible viewport at any time
4. THE Dashboard SHALL use animations with easing curves (ease-in-out or cubic-bezier) that complete within defined durations, with no animation exceeding 8 seconds for continuous ambient loops
5. THE Dashboard SHALL avoid neon, cyberpunk, or high-contrast decorative styling, defined as: no saturated glow effects exceeding 0.3 opacity, no border or text colors with saturation values above 80% at full opacity on interactive elements, and no flashing or strobing effects
6. WHILE any animation is playing, THE Dashboard SHALL maintain a frame rate of at least 30 frames per second with no visible frame drops or layout shifts
