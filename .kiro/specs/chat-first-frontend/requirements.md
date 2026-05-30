# Requirements Document

## Introduction

PulseCompanion is transitioning from a dashboard-centric layout to a chat-first frontend interface. The primary interaction surface becomes a full-screen conversational interface supporting text and voice input, with secondary features accessible through a collapsible sidebar. This document captures the functional requirements for the chat-first frontend restructuring.

## Glossary

- **ChatLayout**: The root client layout component that wraps all pages with sidebar and main content structure
- **CollapsibleSidebar**: The left-side navigation panel with conversation history and feature navigation links
- **ChatInterface**: The full-screen chat experience component serving as the home page
- **ChatInputBar**: The input area at the bottom of the chat supporting text entry and voice recording
- **MessageList**: The scrollable container rendering chat messages in chronological order
- **ConversationHistoryList**: The sidebar section displaying past conversations grouped by date
- **ChatMessage**: A data object representing a single message with id, role, content, timestamp, and optional metadata
- **Conversation**: A data object representing a chat session with id, title, messages array, and timestamps
- **VoiceState**: A data object tracking voice recording status including isRecording, isProcessing, audioLevel, and duration
- **SidebarState**: A data object tracking sidebar visibility and active section
- **Chat_WebSocket**: The WebSocket connection at ws://localhost:8000/ws/{session_id} for real-time text chat
- **Voice_WebSocket**: The WebSocket connection at ws://localhost:8000/voice/{session_id} for streaming audio
- **HumanStateContext**: The existing React context providing adaptive mode, stress, and focus state
- **MediaRecorder_API**: The browser-native API for capturing audio from the user microphone
- **LocalStorage**: The browser-native key-value store used for persisting conversation history

## Requirements

### Requirement 1: Chat-First Home Page

**User Story:** As a user, I want the home page to be a full-screen chat interface, so that I can immediately start conversing with the AI companion without navigating away from the landing page.

#### Acceptance Criteria

1. WHEN a user navigates to the root path (/), THE ChatInterface SHALL render as a full-screen conversational interface occupying the entire main content area
2. THE ChatInterface SHALL display a MessageList component showing all messages in the active conversation in chronological order
3. THE ChatInterface SHALL display a ChatInputBar component at the bottom of the screen for text and voice input
4. WHEN no active conversation exists, THE ChatInterface SHALL display an empty state with a prompt encouraging the user to start a conversation

### Requirement 2: Text Message Sending

**User Story:** As a user, I want to send text messages through the chat interface, so that I can communicate with the AI companion in real time.

#### Acceptance Criteria

1. WHEN a user types a non-empty message and presses Enter, THE ChatInputBar SHALL send the message content through the Chat_WebSocket
2. WHEN a user presses Shift+Enter, THE ChatInputBar SHALL insert a newline character without sending the message
3. WHEN a message is sent, THE ChatInterface SHALL immediately display the user message in the MessageList (optimistic update) before receiving a server response
4. WHEN the Chat_WebSocket receives a response from the backend, THE ChatInterface SHALL append the assistant message to the MessageList
5. WHILE a response is pending, THE MessageList SHALL display a typing indicator below the last message
6. WHEN a user attempts to send a message containing only whitespace, THE ChatInputBar SHALL prevent the send action and maintain the current input state

### Requirement 3: Voice Input

**User Story:** As a user, I want to send voice messages through the chat interface, so that I can communicate hands-free with the AI companion.

#### Acceptance Criteria

1. WHEN a user activates the voice recording button, THE ChatInputBar SHALL request microphone access via the MediaRecorder_API and begin streaming audio chunks to the Voice_WebSocket
2. WHILE voice recording is active, THE ChatInputBar SHALL display a visual recording indicator with real-time audio level feedback
3. WHEN a user deactivates the voice recording button, THE ChatInputBar SHALL stop the MediaRecorder_API and cease streaming audio
4. WHEN the Voice_WebSocket returns a transcript and response, THE ChatInterface SHALL add both the user transcript and AI response as messages in the MessageList
5. IF microphone permission is denied, THEN THE ChatInputBar SHALL display an error notification and disable the voice recording button
6. WHILE voice recording is active, THE system SHALL prevent any additional voice recording sessions from starting (single active session constraint)

### Requirement 4: Collapsible Sidebar Navigation

**User Story:** As a user, I want a collapsible sidebar for navigating to secondary features, so that I can access other pages without losing my chat context.

#### Acceptance Criteria

1. WHEN a user clicks the menu toggle button or presses Cmd/Ctrl+B, THE CollapsibleSidebar SHALL toggle between open and closed states with a smooth animation
2. WHILE the sidebar is open on a desktop viewport (>= 768px), THE CollapsibleSidebar SHALL push the main content area to the right
3. WHILE the sidebar is open on a mobile viewport (< 768px), THE CollapsibleSidebar SHALL render as an overlay with a backdrop
4. THE CollapsibleSidebar SHALL display navigation links to all secondary pages: /emotional-state, /intelligence, /notifications, /wearable, /simulation
5. WHEN a user clicks a navigation link on a mobile viewport, THE CollapsibleSidebar SHALL close automatically after navigation
6. THE CollapsibleSidebar SHALL preserve its open/closed state across route changes within the same session

### Requirement 5: Conversation History Management

**User Story:** As a user, I want to view and manage my past conversations, so that I can revisit previous chats and organize my interaction history.

#### Acceptance Criteria

1. THE ConversationHistoryList SHALL display past conversations grouped by date categories: "Today", "Yesterday", "Previous 7 days"
2. WHEN a user clicks the "New Chat" button, THE system SHALL create a new empty conversation and set it as the active conversation
3. WHEN a user selects a conversation from the history list, THE ChatInterface SHALL load and display the messages from that conversation
4. WHEN a user deletes a conversation, THE system SHALL remove it from the list and select the next available conversation
5. THE system SHALL persist all conversations to LocalStorage for session continuity
6. IF LocalStorage quota is exceeded, THEN THE system SHALL prune the oldest conversations (keeping the last 50) and continue operating with in-memory state

### Requirement 6: WebSocket Connection Management

**User Story:** As a user, I want reliable real-time communication with the backend, so that my messages are delivered and responses received without manual intervention.

#### Acceptance Criteria

1. WHEN the ChatInterface mounts, THE Chat_WebSocket SHALL establish a connection to ws://localhost:8000/ws/{session_id}
2. WHEN the ChatInterface unmounts, THE Chat_WebSocket SHALL close the connection and release all resources
3. IF the Chat_WebSocket connection drops unexpectedly, THEN THE system SHALL attempt reconnection with exponential backoff (1s, 2s, 4s, 8s, 16s) up to a maximum of 5 retries
4. WHILE the Chat_WebSocket is reconnecting, THE ChatInterface SHALL display a "Reconnecting..." indicator in the chat header
5. IF all reconnection attempts fail, THEN THE ChatInterface SHALL display a "Connection lost" message with a manual retry button
6. WHILE the Chat_WebSocket is disconnected, THE system SHALL queue outgoing messages locally and flush them upon successful reconnection

### Requirement 7: Message Data Integrity

**User Story:** As a developer, I want messages to maintain consistent structure and ordering, so that the chat history is reliable and correctly displayed.

#### Acceptance Criteria

1. THE MessageList SHALL render all messages in strictly chronological order based on their timestamp field
2. THE system SHALL assign each ChatMessage a unique id upon creation
3. THE system SHALL ensure every ChatMessage contains a non-empty content field, a valid role (user or assistant), and a valid timestamp
4. WHEN a message send fails, THE system SHALL mark the message with an error state but retain it in the MessageList with a retry option
5. THE system SHALL attach a humanStateSnapshot (mode, stress, focus) as metadata to each outgoing user message

### Requirement 8: Responsive Layout

**User Story:** As a user, I want the interface to adapt seamlessly to different screen sizes, so that I can use PulseCompanion on both mobile and desktop devices.

#### Acceptance Criteria

1. WHILE the viewport width is less than 768px, THE ChatLayout SHALL render the sidebar as an overlay that does not displace the main content
2. WHILE the viewport width is 768px or greater, THE ChatLayout SHALL render the sidebar as a push panel that displaces the main content to the right
3. WHEN the viewport is resized across the 768px breakpoint, THE ChatLayout SHALL transition between overlay and push modes without losing sidebar state
4. THE ChatInputBar SHALL adapt its layout to remain fully usable on both mobile and desktop viewports

### Requirement 9: Route State Preservation

**User Story:** As a user, I want my chat state preserved when I navigate to secondary pages and back, so that I do not lose my conversation progress.

#### Acceptance Criteria

1. WHEN a user navigates from the chat page (/) to a secondary page and back, THE ChatInterface SHALL restore the previous conversation state including all messages
2. WHEN a user navigates between secondary pages, THE CollapsibleSidebar SHALL maintain its current open/closed state
3. THE system SHALL maintain the active conversation selection across route changes within the same session

### Requirement 10: Dark Mode and Visual Design

**User Story:** As a user, I want a consistent dark-mode aesthetic with Samsung OneUI-inspired styling, so that the interface is visually cohesive and comfortable for extended use.

#### Acceptance Criteria

1. THE ChatLayout SHALL render with a dark color scheme using glassmorphism effects consistent with the existing Samsung OneUI-inspired design system
2. THE MessageList SHALL visually differentiate user messages from assistant messages through distinct styling (alignment, color, shape)
3. THE CollapsibleSidebar SHALL use smooth Framer Motion animations for open/close transitions
4. THE ChatInputBar SHALL provide subtle visual feedback on focus and interaction states without disrupting the calm aesthetic
