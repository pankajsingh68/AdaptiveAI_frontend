# Requirements Document

## Introduction

Voice Pipeline Integration (Phase 2) adds a dedicated `/voice` route to the PulseCompanion frontend that enables real-time bidirectional voice communication with the backend. The page captures microphone audio via AudioWorklet, streams 16kHz mono 16-bit PCM data over a voice-specific WebSocket, receives synthesized speech (WAV) and modulation metadata, and displays live waveform visualizations, transcription, and emotional voice indicators. The voice UI integrates within the existing navigation rail and sidebar layout, with the EmotionalVoiceIndicator and modulation panel in the sidebar.

## Glossary

- **Voice_Pipeline**: The end-to-end system managing audio capture, WebSocket streaming, audio playback, and voice UI rendering on the `/voice` page.
- **Voice_WebSocket**: The WebSocket connection at `ws://localhost:8000/voice/{session_id}` used exclusively for voice data exchange.
- **AudioWorklet_Processor**: A Web Audio API AudioWorklet running in a separate thread from `public/worklets/pcm-processor.js` that converts raw microphone input to 16kHz mono 16-bit PCM.
- **VoiceOutputEvent**: A JSON message received from the Voice_WebSocket containing event type, lineage/session identifiers, chunk metadata, and modulation data.
- **Transcription_Event**: A JSON message received from the Voice_WebSocket with type `voice.transcription` containing partial or final transcription text.
- **Waveform_Visualizer**: A component that renders real-time audio amplitude data from a Web Audio AnalyserNode as a visual waveform.
- **Modulation_Data**: The nested object within VoiceOutputEvent containing `speaking_rate`, `softness_level`, `response_timing_mode`, and `max_response_sentences`.
- **PCM_Data**: Pulse-code modulation audio data encoded as 16-bit signed integers at 16kHz sample rate, mono channel.
- **TTS_Playback**: Text-to-speech audio playback of WAV bytes received from the backend through the AudioContext.
- **Interruption**: The act of stopping TTS_Playback immediately when the user begins speaking.
- **Session_ID**: A unique identifier for a voice session, used in the WebSocket URL path.
- **Navigation_Rail**: The fixed left-side vertical navigation bar used across all pages in the application.
- **Compact_Sidebar**: The right-side panel displaying contextual information, reused from the existing layout pattern.

## Requirements

### Requirement 1: Voice WebSocket Connection

**User Story:** As a user, I want the voice page to establish a dedicated WebSocket connection so that audio data can be streamed bidirectionally in real time.

#### Acceptance Criteria

1. WHEN the `/voice` page mounts, THE Voice_Pipeline SHALL establish a WebSocket connection to `ws://localhost:8000/voice/{session_id}` where `{session_id}` is the current Session_ID.
2. THE Voice_Pipeline SHALL generate a unique Session_ID using a UUID v4 format when no existing session is available.
3. WHEN the Voice_WebSocket connection is established, THE Voice_Pipeline SHALL set the connection status to "connected".
4. IF the Voice_WebSocket connection fails, THEN THE Voice_Pipeline SHALL retry the connection at 3-second intervals for a maximum of 5 attempts.
5. IF all 5 retry attempts are exhausted, THEN THE Voice_Pipeline SHALL set the connection status to "disconnected" and display a persistent error indicator.
6. WHEN the Voice_WebSocket connection drops unexpectedly, THE Voice_Pipeline SHALL set the connection status to "reconnecting" and begin the retry sequence.
7. WHEN the `/voice` page unmounts, THE Voice_Pipeline SHALL close the Voice_WebSocket connection cleanly.

### Requirement 2: Audio Capture via AudioWorklet

**User Story:** As a user, I want my microphone audio to be captured and streamed to the backend so that the system can process my speech in real time.

#### Acceptance Criteria

1. WHEN the user activates voice capture, THE Voice_Pipeline SHALL request microphone access via `navigator.mediaDevices.getUserMedia` with audio constraints.
2. WHEN microphone access is granted, THE Voice_Pipeline SHALL create an AudioContext and load the AudioWorklet_Processor from `public/worklets/pcm-processor.js`.
3. THE AudioWorklet_Processor SHALL downsample the microphone input to 16kHz mono 16-bit PCM format.
4. WHILE voice capture is active, THE Voice_Pipeline SHALL send PCM_Data as raw binary bytes over the Voice_WebSocket every 100 milliseconds.
5. IF microphone access is denied, THEN THE Voice_Pipeline SHALL display an error message indicating microphone permission is required.
6. WHEN the user deactivates voice capture, THE Voice_Pipeline SHALL stop the microphone stream and disconnect the AudioWorklet_Processor from the audio graph.
7. THE Voice_Pipeline SHALL NOT use ScriptProcessorNode as a fallback for audio processing.

### Requirement 3: Audio Playback and Interruption

**User Story:** As a user, I want to hear the system's voice responses and be able to interrupt them by speaking so that the conversation feels natural.

#### Acceptance Criteria

1. WHEN the Voice_WebSocket receives a VoiceOutputEvent with event_type `voice.chunk_ready`, THE Voice_Pipeline SHALL decode the associated WAV bytes using `AudioContext.decodeAudioData`.
2. WHEN WAV bytes are decoded, THE Voice_Pipeline SHALL play the audio through the system speakers using an AudioBufferSourceNode.
3. WHEN the user begins speaking while TTS_Playback is active, THE Voice_Pipeline SHALL immediately stop TTS_Playback by disconnecting the active AudioBufferSourceNode.
4. WHEN a VoiceOutputEvent with event_type `voice.interrupted` is received, THE Voice_Pipeline SHALL stop any active TTS_Playback.
5. WHEN a VoiceOutputEvent with event_type `voice.complete` is received, THE Voice_Pipeline SHALL mark the current playback sequence as finished.
6. WHILE TTS_Playback is active, THE Voice_Pipeline SHALL queue incoming audio chunks in order by `chunk_index` for sequential playback.

### Requirement 4: Waveform Visualization

**User Story:** As a user, I want to see real-time waveform visualizations of both my voice and the system's voice so that I have visual feedback of the audio activity.

#### Acceptance Criteria

1. THE Waveform_Visualizer SHALL render the user input waveform using real frequency/time-domain data from a Web Audio AnalyserNode connected to the microphone stream.
2. THE Waveform_Visualizer SHALL render the system output waveform using real frequency/time-domain data from a Web Audio AnalyserNode connected to the playback audio.
3. THE Waveform_Visualizer SHALL display the user input waveform in grey color.
4. THE Waveform_Visualizer SHALL display the system output waveform in indigo/purple color.
5. THE Waveform_Visualizer SHALL NOT use randomly generated values for waveform rendering.
6. WHILE no audio is active on a channel, THE Waveform_Visualizer SHALL display a flat line for that channel.
7. THE Waveform_Visualizer SHALL update at a minimum rate of 30 frames per second during active audio.

### Requirement 5: Live Transcription Display

**User Story:** As a user, I want to see a live transcription of the conversation so that I can follow along with what is being said.

#### Acceptance Criteria

1. WHEN the Voice_WebSocket receives a Transcription_Event with a partial transcription, THE Voice_Pipeline SHALL display the partial text in grey italic styling.
2. WHEN the Voice_WebSocket receives a Transcription_Event with a final transcription, THE Voice_Pipeline SHALL replace the partial text with the final text displayed in white non-italic styling.
3. THE Voice_Pipeline SHALL display transcription text in a scrollable container that auto-scrolls to the most recent entry.
4. WHEN a new final transcription is received, THE Voice_Pipeline SHALL append the text to the transcription history.
5. THE Voice_Pipeline SHALL distinguish between user speech transcription and system speech transcription visually.

### Requirement 6: Emotional Voice Indicator

**User Story:** As a user, I want to see how the system is modulating its voice response so that I understand the adaptive behavior.

#### Acceptance Criteria

1. WHEN a VoiceOutputEvent is received with Modulation_Data, THE Voice_Pipeline SHALL update the EmotionalVoiceIndicator with the current `speaking_rate`, `softness_level`, `response_timing_mode`, and `max_response_sentences` values.
2. THE EmotionalVoiceIndicator SHALL display the `speaking_rate` value with a visual indicator showing relative speed.
3. THE EmotionalVoiceIndicator SHALL display the `softness_level` value with a visual indicator showing relative softness.
4. THE EmotionalVoiceIndicator SHALL display the current `response_timing_mode` as a labeled badge.
5. THE EmotionalVoiceIndicator SHALL display the `max_response_sentences` as a numeric value.
6. WHILE `response_timing_mode` is "grounding", THE EmotionalVoiceIndicator SHALL visually indicate a slower speaking rate through reduced animation speed or a calming visual treatment.
7. THE EmotionalVoiceIndicator SHALL be rendered in the Compact_Sidebar area of the `/voice` page layout.

### Requirement 7: Voice Controls

**User Story:** As a user, I want start, stop, and mute controls so that I can manage my voice session.

#### Acceptance Criteria

1. THE Voice_Pipeline SHALL provide a start button that initiates microphone capture and Voice_WebSocket streaming.
2. THE Voice_Pipeline SHALL provide a stop button that terminates microphone capture, stops TTS_Playback, and closes the Voice_WebSocket connection.
3. THE Voice_Pipeline SHALL provide a mute button that temporarily pauses sending PCM_Data over the Voice_WebSocket without stopping the microphone stream.
4. WHILE the microphone is muted, THE Voice_Pipeline SHALL continue receiving and playing audio from the Voice_WebSocket.
5. WHILE the Voice_WebSocket is disconnected, THE Voice_Pipeline SHALL disable the start button and display the connection status.
6. WHEN voice capture is active, THE Voice_Pipeline SHALL visually indicate the active recording state on the start button.

### Requirement 8: Page Layout Integration

**User Story:** As a user, I want the voice page to feel consistent with the rest of the application so that the experience is cohesive.

#### Acceptance Criteria

1. THE Voice_Pipeline SHALL render the `/voice` page within the existing application layout including the Navigation_Rail on the left side.
2. THE Voice_Pipeline SHALL render the voice UI components (waveforms, controls, transcription) in the main content area.
3. THE Voice_Pipeline SHALL render the EmotionalVoiceIndicator and modulation panel in the Compact_Sidebar area on the right side.
4. THE Voice_Pipeline SHALL add a voice navigation item to the Navigation_Rail linking to the `/voice` route.
5. THE Voice_Pipeline SHALL apply the same dark theme styling (slate backgrounds, glass morphism borders) used by other pages in the application.
6. THE Voice_Pipeline SHALL be responsive, collapsing the sidebar below the main content on viewports narrower than 768px.

### Requirement 9: VoiceOutputEvent Processing

**User Story:** As a developer, I want the system to correctly parse and route VoiceOutputEvent messages so that all voice features receive accurate data.

#### Acceptance Criteria

1. WHEN the Voice_WebSocket receives a JSON message, THE Voice_Pipeline SHALL parse the message and validate the `event_type` field against known types: `voice.chunk_ready`, `voice.complete`, `voice.interrupted`, and `voice.transcription`.
2. IF the Voice_WebSocket receives a message with an unknown `event_type`, THEN THE Voice_Pipeline SHALL log a warning and discard the message without affecting application state.
3. IF the Voice_WebSocket receives invalid JSON, THEN THE Voice_Pipeline SHALL log the error and discard the message without affecting application state.
4. WHEN a valid VoiceOutputEvent is received, THE Voice_Pipeline SHALL extract the `modulation` object and update the EmotionalVoiceIndicator.
5. THE Voice_Pipeline SHALL associate each VoiceOutputEvent with its `lineage_id` and `session_id` for tracking purposes.

### Requirement 10: Integration with Existing Emotional Dashboard

**User Story:** As a user, I want the voice modulation data to integrate with the existing emotional state system so that the voice experience is contextually aware.

#### Acceptance Criteria

1. THE Voice_Pipeline SHALL make Modulation_Data available to the existing emotional state display components through a shared data interface.
2. WHEN Modulation_Data updates, THE Voice_Pipeline SHALL reflect the changes in both the EmotionalVoiceIndicator and any connected emotional dashboard components.
3. THE Voice_Pipeline SHALL NOT establish a separate WebSocket connection for emotional dashboard data on the `/voice` page.
4. THE Voice_Pipeline SHALL derive all modulation and emotional context exclusively from VoiceOutputEvent messages received on the Voice_WebSocket.
