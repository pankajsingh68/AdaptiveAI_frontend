# Design Document: Chat-First Frontend with Sidebar Navigation

## Overview

PulseCompanion's frontend is being restructured from a dashboard-centric layout to a chat-first interface inspired by Claude/ChatGPT. The primary interaction surface becomes a full-screen conversational interface supporting both text and voice input, while all secondary features (emotional state, simulation, runtime graph, wearable, notifications, intelligence) move into a collapsible sidebar navigation.

The architecture shifts from a NavigationRail + multi-panel dashboard to a single-page chat experience with a slide-out sidebar for navigation and conversation history. This aligns with modern AI companion UX patterns where the conversation is the product, and everything else is contextual support. The design maintains the existing Samsung OneUI-inspired dark aesthetic, glassmorphism effects, and Framer Motion animations while completely rethinking the navigation paradigm.

The implementation preserves the existing HumanStateContext, WebSocket connections (state + voice), and component library while introducing new layout primitives, a chat context for conversation management, and a responsive sidebar system.

## Architecture

```mermaid
graph TD
    subgraph Layout["App Shell (RootLayout)"]
        HumanStateProvider["HumanStateProvider"]
        ChatProvider["ChatProvider"]
        SidebarProvider["SidebarProvider"]
    end

    subgraph MainLayout["ChatLayout (Client Component)"]
        Sidebar["CollapsibleSidebar"]
        MainContent["Main Content Area"]
    end

    subgraph Sidebar_Content["Sidebar Contents"]
        NavMenu["Navigation Menu"]
        ConvoHistory["Conversation History"]
        UserProfile["User Profile / Settings"]
    end

    subgraph MainContent_Routes["Route Content"]
        ChatPage["/ → ChatInterface"]
        EmotionalState["/emotional-state"]
        Intelligence["/intelligence"]
        Notifications["/notifications"]
        Wearable["/wearable"]
        Simulation["/simulation"]
    end

    subgraph ChatInterface["ChatInterface Components"]
        MessageList["MessageList"]
        InputBar["ChatInputBar (text + voice)"]
        StateIndicator["AmbientStateIndicator"]
    end

    Layout --> MainLayout
    MainLayout --> Sidebar
    MainLayout --> MainContent
    Sidebar --> Sidebar_Content
    MainContent --> MainContent_Routes
    ChatPage --> ChatInterface

    ChatInterface -.->|WebSocket| BackendChat["ws://localhost:8000/ws/{session_id}"]
    ChatInterface -.->|WebSocket| BackendVoice["ws://localhost:8000/voice/{session_id}"]
```

## Sequence Diagrams

### Chat Message Flow

```mermaid
sequenceDiagram
    participant User
    participant ChatInput as ChatInputBar
    participant ChatCtx as ChatContext
    participant WS as WebSocket
    participant Backend as Backend API
    participant UI as MessageList

    User->>ChatInput: Types message + Enter
    ChatInput->>ChatCtx: sendMessage(text)
    ChatCtx->>ChatCtx: Add user message to state
    ChatCtx->>UI: Re-render with new message
    ChatCtx->>WS: Send message payload
    WS->>Backend: { type: "chat", content: text, session_id }
    Backend-->>WS: { type: "response", content: reply, metadata }
    WS->>ChatCtx: onMessage(response)
    ChatCtx->>ChatCtx: Add AI message to state
    ChatCtx->>UI: Re-render with AI response
```

### Voice Input Flow

```mermaid
sequenceDiagram
    participant User
    participant VoiceBtn as VoiceButton
    participant MediaAPI as MediaRecorder API
    participant VoiceWS as Voice WebSocket
    participant Backend as Backend Voice API
    participant ChatCtx as ChatContext

    User->>VoiceBtn: Press & hold (or toggle)
    VoiceBtn->>MediaAPI: Start recording
    MediaAPI-->>VoiceWS: Stream audio chunks
    VoiceWS->>Backend: Binary audio data
    User->>VoiceBtn: Release (or toggle off)
    VoiceBtn->>MediaAPI: Stop recording
    Backend-->>VoiceWS: { transcript, response }
    VoiceWS->>ChatCtx: addMessage(transcript, "user")
    VoiceWS->>ChatCtx: addMessage(response, "ai")
```

### Sidebar Navigation Flow

```mermaid
sequenceDiagram
    participant User
    participant Sidebar as CollapsibleSidebar
    participant SidebarCtx as SidebarContext
    participant Router as Next.js Router
    participant Page as Target Page

    User->>Sidebar: Click menu icon (hamburger)
    Sidebar->>SidebarCtx: toggle()
    SidebarCtx-->>Sidebar: isOpen = true
    Sidebar->>Sidebar: Animate open (slide from left)
    User->>Sidebar: Click nav item (e.g., "Wearable")
    Sidebar->>Router: router.push("/wearable")
    Router->>Page: Render WearablePage
    Sidebar->>SidebarCtx: close() (on mobile)
```

## Components and Interfaces

### Component 1: ChatLayout

**Purpose**: Root client layout that wraps all pages with the sidebar + main content structure. Replaces the current per-page layout approach.

**Interface**:
```typescript
interface ChatLayoutProps {
  children: React.ReactNode;
}
```

**Responsibilities**:
- Renders the collapsible sidebar alongside the main content area
- Manages the overall page structure (sidebar + content)
- Handles responsive breakpoints (sidebar overlay on mobile, push on desktop)
- Provides keyboard shortcut for sidebar toggle (Cmd/Ctrl + B)

### Component 2: CollapsibleSidebar

**Purpose**: Left-side navigation panel with conversation history and feature navigation. Collapsible with smooth animation.

**Interface**:
```typescript
interface CollapsibleSidebarProps {
  className?: string;
}

interface SidebarContextType {
  isOpen: boolean;
  toggle: () => void;
  open: () => void;
  close: () => void;
}
```

**Responsibilities**:
- Displays navigation links to all secondary pages
- Shows conversation history list (recent chats)
- Provides "New Chat" button
- Collapses/expands with Framer Motion animation
- On mobile: overlay with backdrop blur
- On desktop: pushes content (width transition)

### Component 3: ChatInterface

**Purpose**: The full-screen chat experience that serves as the home page. Combines message display, input, and ambient state awareness.

**Interface**:
```typescript
interface ChatInterfaceProps {
  className?: string;
}
```

**Responsibilities**:
- Renders the full message history with auto-scroll
- Provides text input with send button
- Provides voice input toggle
- Shows ambient AI state indicator (subtle, non-intrusive)
- Adapts message styling based on HumanState mode
- Manages WebSocket connection for real-time chat

### Component 4: ChatInputBar

**Purpose**: The input area at the bottom of the chat, supporting text entry, voice recording, and file attachment.

**Interface**:
```typescript
interface ChatInputBarProps {
  onSendMessage: (content: string) => void;
  onStartVoice: () => void;
  onStopVoice: () => void;
  isRecording: boolean;
  isLoading: boolean;
  className?: string;
}
```

**Responsibilities**:
- Text input with auto-resize textarea
- Send button (enabled when input is non-empty or recording)
- Voice toggle button with recording state indicator
- Keyboard shortcut: Enter to send, Shift+Enter for newline
- Attachment button (future extensibility)

### Component 5: MessageList

**Purpose**: Scrollable container for chat messages with virtualization-ready structure.

**Interface**:
```typescript
interface MessageListProps {
  messages: ChatMessage[];
  isTyping: boolean;
  className?: string;
}
```

**Responsibilities**:
- Renders messages in chronological order
- Differentiates user vs AI messages visually
- Shows typing indicator when AI is responding
- Auto-scrolls to latest message
- Displays message metadata (timestamp, state context)

### Component 6: ConversationHistoryList

**Purpose**: Sidebar section showing past conversations, grouped by date.

**Interface**:
```typescript
interface ConversationHistoryListProps {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNewChat: () => void;
}
```

**Responsibilities**:
- Lists conversations grouped by "Today", "Yesterday", "Previous 7 days"
- Highlights active conversation
- Provides delete/rename actions on hover
- "New Chat" button at the top

## Data Models

### ChatMessage

```typescript
interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  metadata?: MessageMetadata;
}

interface MessageMetadata {
  stateContext?: string;       // e.g., "Adapted for focus state"
  memoryAnchor?: string;       // e.g., "Context from previous session"
  humanStateSnapshot?: {
    mode: AdaptiveMode;
    stress: number;
    focus: number;
  };
  voiceTranscript?: boolean;   // true if message originated from voice
}
```

**Validation Rules**:
- `id` must be a non-empty unique string (UUID or timestamp-based)
- `role` must be either 'user' or 'assistant'
- `content` must be a non-empty string
- `timestamp` must be a valid Date object

### Conversation

```typescript
interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
  preview: string;            // First ~50 chars of last message
}
```

**Validation Rules**:
- `id` must be unique across all conversations
- `title` auto-generated from first user message if not set
- `messages` array can be empty (new conversation)
- `updatedAt` >= `createdAt`

### VoiceState

```typescript
interface VoiceState {
  isRecording: boolean;
  isProcessing: boolean;
  audioLevel: number;          // 0-1 normalized amplitude
  duration: number;            // seconds elapsed
  error: string | null;
}
```

### SidebarState

```typescript
interface SidebarState {
  isOpen: boolean;
  width: number;               // px, for desktop resize
  activeSection: 'navigation' | 'history';
}
```

## Algorithmic Pseudocode

### Chat Message Send Algorithm

```typescript
// Algorithm: Send a chat message through WebSocket and update local state
async function sendMessage(
  content: string,
  chatState: ChatState,
  wsConnection: WebSocket,
  humanState: HumanState
): Promise<void> {
  // Precondition: content is non-empty, wsConnection is OPEN
  assert(content.trim().length > 0);
  assert(wsConnection.readyState === WebSocket.OPEN);

  // Step 1: Create user message
  const userMessage: ChatMessage = {
    id: generateId(),
    role: 'user',
    content: content.trim(),
    timestamp: new Date(),
    metadata: {
      humanStateSnapshot: {
        mode: humanState.mode,
        stress: humanState.current.stress,
        focus: humanState.current.focus,
      },
    },
  };

  // Step 2: Optimistically add to local state
  chatState.addMessage(userMessage);
  chatState.setIsTyping(true);

  // Step 3: Send via WebSocket
  const payload = JSON.stringify({
    type: 'chat',
    content: content.trim(),
    session_id: chatState.sessionId,
    context: {
      mode: humanState.mode,
      stress: humanState.current.stress,
    },
  });
  wsConnection.send(payload);

  // Postcondition: message is in local state, typing indicator shown
}
```

**Preconditions:**
- `content.trim().length > 0` (non-empty message)
- `wsConnection.readyState === WebSocket.OPEN`
- `chatState` is initialized with a valid session

**Postconditions:**
- User message appears in message list immediately
- Typing indicator is shown
- WebSocket payload is sent to backend
- No mutation of input parameters

### Voice Recording Algorithm

```typescript
// Algorithm: Manage voice recording lifecycle
async function startVoiceRecording(
  voiceState: VoiceState,
  voiceWs: WebSocket
): Promise<MediaRecorder> {
  // Precondition: not already recording, voice WebSocket is open
  assert(!voiceState.isRecording);
  assert(voiceWs.readyState === WebSocket.OPEN);

  // Step 1: Request microphone access
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

  // Step 2: Create MediaRecorder with appropriate codec
  const mediaRecorder = new MediaRecorder(stream, {
    mimeType: 'audio/webm;codecs=opus',
  });

  // Step 3: Stream audio chunks to WebSocket
  mediaRecorder.ondataavailable = (event: BlobEvent) => {
    if (event.data.size > 0 && voiceWs.readyState === WebSocket.OPEN) {
      voiceWs.send(event.data);
    }
  };

  // Step 4: Start recording with 250ms chunk interval
  mediaRecorder.start(250);
  voiceState.isRecording = true;
  voiceState.duration = 0;

  // Postcondition: recording is active, chunks streaming to WebSocket
  return mediaRecorder;
}

function stopVoiceRecording(
  mediaRecorder: MediaRecorder,
  voiceState: VoiceState
): void {
  // Precondition: mediaRecorder is recording
  assert(mediaRecorder.state === 'recording');

  mediaRecorder.stop();
  mediaRecorder.stream.getTracks().forEach(track => track.stop());
  voiceState.isRecording = false;
  voiceState.isProcessing = true;

  // Postcondition: recording stopped, processing flag set
}
```

**Preconditions:**
- Browser supports MediaRecorder API
- User has granted microphone permission
- Voice WebSocket connection is established

**Postconditions:**
- Audio chunks are streamed in real-time to backend
- Recording state is accurately reflected in UI
- All media tracks are properly cleaned up on stop

### Sidebar Toggle Algorithm

```typescript
// Algorithm: Toggle sidebar with responsive behavior
function toggleSidebar(
  sidebarState: SidebarState,
  viewport: { width: number }
): SidebarState {
  const MOBILE_BREAKPOINT = 768;
  const SIDEBAR_WIDTH_DESKTOP = 280;

  const newIsOpen = !sidebarState.isOpen;

  // On mobile: sidebar overlays content
  // On desktop: sidebar pushes content
  const newWidth = newIsOpen ? SIDEBAR_WIDTH_DESKTOP : 0;

  return {
    ...sidebarState,
    isOpen: newIsOpen,
    width: viewport.width < MOBILE_BREAKPOINT ? SIDEBAR_WIDTH_DESKTOP : newWidth,
  };

  // Postcondition: isOpen is toggled, width reflects new state
}
```

**Preconditions:**
- `sidebarState` is a valid SidebarState object
- `viewport.width` is a positive number

**Postconditions:**
- `isOpen` is the inverse of the previous value
- `width` is set appropriately for the viewport size
- No side effects (pure function)

## Key Functions with Formal Specifications

### Function 1: useChatWebSocket()

```typescript
function useChatWebSocket(sessionId: string): {
  sendMessage: (content: string) => void;
  isConnected: boolean;
  reconnect: () => void;
}
```

**Preconditions:**
- `sessionId` is a non-empty string
- Component is mounted (hook rules)

**Postconditions:**
- Returns stable function references (memoized)
- WebSocket auto-reconnects on disconnect (max 5 retries, exponential backoff)
- `isConnected` accurately reflects WebSocket readyState
- Cleanup: WebSocket closed on unmount

### Function 2: useVoiceRecording()

```typescript
function useVoiceRecording(sessionId: string): {
  isRecording: boolean;
  isProcessing: boolean;
  audioLevel: number;
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  error: string | null;
}
```

**Preconditions:**
- `sessionId` is a non-empty string
- Browser supports MediaRecorder API

**Postconditions:**
- `isRecording` is true only while actively recording
- `isProcessing` is true between stop and transcript receipt
- `audioLevel` updates at ~60fps during recording (via AnalyserNode)
- All media resources cleaned up on stop or unmount
- `error` is set if microphone access denied or WebSocket fails

### Function 3: useSidebar()

```typescript
function useSidebar(): SidebarContextType
```

**Preconditions:**
- Called within a SidebarProvider

**Postconditions:**
- Returns current sidebar state and control functions
- `toggle()`, `open()`, `close()` trigger re-render with updated state
- State persists across route changes (context-level)

### Function 4: useConversations()

```typescript
function useConversations(): {
  conversations: Conversation[];
  activeConversation: Conversation | null;
  createConversation: () => Conversation;
  selectConversation: (id: string) => void;
  deleteConversation: (id: string) => void;
}
```

**Preconditions:**
- Called within ChatProvider

**Postconditions:**
- `conversations` is sorted by `updatedAt` descending
- `activeConversation` is null only when no conversations exist
- `createConversation` returns a new empty conversation and sets it active
- `deleteConversation` removes from list and selects next available
- State persisted to localStorage for session continuity

## Example Usage

```typescript
// Example 1: Home page chat interface
export default function HomePage() {
  const { messages, sendMessage, isTyping } = useChat();
  const { isRecording, startRecording, stopRecording, audioLevel } = useVoiceRecording('session-1');
  const { isOpen, toggle } = useSidebar();

  return (
    <div className="flex h-screen">
      <CollapsibleSidebar />
      <main className="flex-1 flex flex-col">
        <ChatHeader onMenuClick={toggle} />
        <MessageList messages={messages} isTyping={isTyping} />
        <ChatInputBar
          onSendMessage={sendMessage}
          onStartVoice={startRecording}
          onStopVoice={stopRecording}
          isRecording={isRecording}
          isLoading={isTyping}
        />
      </main>
    </div>
  );
}

// Example 2: Sidebar with conversation history
function SidebarContent() {
  const { conversations, activeConversation, selectConversation, createConversation } = useConversations();

  return (
    <nav className="flex flex-col h-full">
      <button onClick={createConversation}>New Chat</button>
      <ConversationHistoryList
        conversations={conversations}
        activeId={activeConversation?.id ?? null}
        onSelect={selectConversation}
        onNewChat={createConversation}
      />
      <NavigationMenu />
    </nav>
  );
}

// Example 3: Voice recording with visual feedback
function VoiceButton() {
  const { isRecording, startRecording, stopRecording, audioLevel } = useVoiceRecording('session-1');

  return (
    <motion.button
      onMouseDown={startRecording}
      onMouseUp={stopRecording}
      animate={{ scale: isRecording ? 1.2 : 1 }}
      className={cn(
        'p-3 rounded-full transition-colors',
        isRecording ? 'bg-red-500/20 text-red-400' : 'hover:bg-white/5 text-muted-foreground'
      )}
    >
      <Mic className="w-5 h-5" />
      {isRecording && (
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-red-400"
          animate={{ scale: 1 + audioLevel * 0.3 }}
        />
      )}
    </motion.button>
  );
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Message Chronological Ordering

*For any* conversation and any sequence of messages added to it, the MessageList SHALL always render messages in strictly ascending order by timestamp — `messages[i].timestamp <= messages[i+1].timestamp` for all valid indices.

**Validates: Requirements 1.2, 7.1**

### Property 2: Optimistic Update Consistency

*For any* non-empty message sent by the user, the message SHALL appear in the MessageList immediately after the send action, before any WebSocket response is received. If the WebSocket send fails, the message SHALL remain in the list with an error state.

**Validates: Requirements 2.3, 7.4**

### Property 3: Whitespace Input Rejection

*For any* string composed entirely of whitespace characters (spaces, tabs, newlines, or empty string), the ChatInputBar SHALL reject the send action and the message list SHALL remain unchanged.

**Validates: Requirement 2.6**

### Property 4: Voice Recording Exclusivity

*For any* sequence of voice recording start attempts, at most one recording session SHALL be active at any time. While `isRecording === true`, any additional start request SHALL be prevented.

**Validates: Requirement 3.6**

### Property 5: Sidebar Toggle Idempotency

*For any* initial sidebar state, toggling the sidebar twice SHALL return it to the original open/closed state.

**Validates: Requirement 4.1**

### Property 6: Responsive Sidebar Mode

*For any* viewport width, the sidebar rendering mode SHALL be determined by the 768px breakpoint: overlay mode for widths < 768px, push mode for widths >= 768px. Resizing across the breakpoint SHALL change the mode without altering the sidebar open/closed state.

**Validates: Requirements 4.2, 4.3, 8.1, 8.2, 8.3**

### Property 7: Sidebar State Persistence

*For any* sequence of route navigations within the same session, the sidebar open/closed state SHALL remain unchanged unless explicitly toggled by the user.

**Validates: Requirements 4.6, 9.2**

### Property 8: Conversation Date Grouping

*For any* set of conversations with varying creation dates, the ConversationHistoryList SHALL correctly categorize each conversation into "Today", "Yesterday", or "Previous 7 days" based on its updatedAt timestamp relative to the current date.

**Validates: Requirement 5.1**

### Property 9: Conversation Integrity

*For any* state of the conversations list, the activeConversation SHALL always be a member of the conversations array, or null when the conversations array is empty. Creating a new conversation SHALL add it to the list and set it active. Deleting a conversation SHALL remove it and select the next available.

**Validates: Requirements 5.2, 5.3, 5.4**

### Property 10: Conversation Persistence Round-Trip

*For any* valid set of conversations, serializing to LocalStorage and then deserializing SHALL produce an equivalent set of conversations with all messages, timestamps, and metadata preserved.

**Validates: Requirement 5.5**

### Property 11: Message Queue Flush on Reconnect

*For any* set of messages sent while the WebSocket is disconnected, all queued messages SHALL be flushed (sent in order) upon successful reconnection, with no messages lost or duplicated.

**Validates: Requirement 6.6**

### Property 12: Message ID Uniqueness

*For any* number of messages created within a session, every ChatMessage id SHALL be unique — no two messages SHALL share the same id.

**Validates: Requirement 7.2**

### Property 13: Message Data Validity

*For any* ChatMessage created through the system, it SHALL contain a non-empty content field, a valid role (user or assistant), a valid timestamp, and for user messages, a humanStateSnapshot with mode, stress, and focus values.

**Validates: Requirements 7.3, 7.5**

### Property 14: Route State Preservation

*For any* active conversation state, navigating from the chat page (/) to any secondary page and back SHALL restore the identical conversation state including all messages and the active conversation selection.

**Validates: Requirements 9.1, 9.3**

## Error Handling

### Error Scenario 1: WebSocket Disconnection

**Condition**: WebSocket connection drops (network issue, server restart)
**Response**: Show subtle "Reconnecting..." indicator in chat header. Queue outgoing messages locally.
**Recovery**: Exponential backoff reconnection (1s, 2s, 4s, 8s, 16s). On reconnect, flush queued messages. After 5 failures, show "Connection lost" with manual retry button.

### Error Scenario 2: Microphone Permission Denied

**Condition**: User denies microphone access or browser blocks it
**Response**: Show toast notification: "Microphone access required for voice input"
**Recovery**: Voice button becomes disabled with tooltip explaining the issue. Text input remains fully functional.

### Error Scenario 3: Voice WebSocket Failure

**Condition**: Voice WebSocket fails to connect or drops during recording
**Response**: Stop recording immediately, show error toast
**Recovery**: Discard partial audio. User can retry. If persistent, voice button shows error state.

### Error Scenario 4: Message Send Failure

**Condition**: WebSocket send throws or connection is not open
**Response**: Mark message with error icon, show "Failed to send" below message
**Recovery**: Provide "Retry" button on failed message. On retry, resend via WebSocket.

### Error Scenario 5: LocalStorage Full

**Condition**: Conversation history exceeds localStorage quota
**Response**: Log warning, continue operating with in-memory state only
**Recovery**: Prune oldest conversations (keep last 50). Show notification suggesting clearing history.

## Testing Strategy

### Unit Testing Approach

- Test ChatContext state management: message addition, conversation CRUD, state transitions
- Test sidebar toggle logic across viewport sizes
- Test message validation and sanitization
- Test WebSocket message serialization/deserialization
- Test conversation grouping by date logic
- Coverage goal: 80%+ for context providers and utility functions

### Property-Based Testing Approach

**Property Test Library**: fast-check

- **Message ordering property**: For any sequence of messages added, the resulting array is always sorted by timestamp
- **Sidebar toggle idempotency**: Toggling sidebar twice returns to original state
- **Conversation list invariant**: Active conversation is always in the conversations array
- **Input sanitization**: For any string input, the sanitized output never contains script tags or HTML

### Integration Testing Approach

- Test full chat flow: type message → appears in list → WebSocket sends → response received → appears in list
- Test voice flow: start recording → audio streams → stop → transcript appears
- Test navigation: sidebar open → click nav item → correct page renders → sidebar closes on mobile
- Test responsive behavior: resize viewport → sidebar behavior changes appropriately

## Performance Considerations

- **Message Virtualization**: For conversations with 100+ messages, use windowed rendering (only render visible messages + buffer). Consider `react-window` or manual IntersectionObserver approach.
- **WebSocket Efficiency**: Use a single WebSocket connection for chat, multiplexed by message type. Avoid opening/closing connections on route changes.
- **Animation Performance**: Use `transform` and `opacity` for sidebar animations (GPU-accelerated). Avoid animating `width` on the main content area; use `translateX` instead.
- **Voice Audio Processing**: Use Web Audio API's AnalyserNode for audio level visualization. Process in requestAnimationFrame loop, not in React state updates (avoid re-renders at 60fps).
- **Lazy Loading**: Secondary pages (emotional-state, intelligence, etc.) should be code-split via Next.js dynamic imports.
- **Image/Asset Optimization**: Use Next.js Image component for any avatars or media in chat.

## Security Considerations

- **Input Sanitization**: All user input displayed in chat must be sanitized to prevent XSS. Use React's built-in escaping (no `dangerouslySetInnerHTML`).
- **WebSocket Authentication**: Include session token in WebSocket connection URL or initial handshake message. Validate on backend.
- **Microphone Privacy**: Only access microphone when user explicitly initiates recording. Show clear visual indicator when recording is active. Stop all tracks on component unmount.
- **LocalStorage**: Do not store sensitive data (tokens, passwords) in localStorage conversation history. Only store message content and metadata.
- **Content Security Policy**: Ensure WebSocket URLs are whitelisted in CSP headers.

## Dependencies

| Dependency | Purpose | Already Installed |
|---|---|---|
| next (^16.2.6) | App framework, routing, SSR | ✅ |
| react (^19.2.6) | UI library | ✅ |
| framer-motion (^12.38.0) | Animations (sidebar, messages) | ✅ |
| lucide-react (^1.14.0) | Icons | ✅ |
| tailwindcss (^4.3.0) | Styling | ✅ |
| class-variance-authority (^0.7.1) | Component variants | ✅ |
| clsx (^2.1.1) | Conditional classes | ✅ |
| tailwind-merge (^3.6.0) | Merge Tailwind classes | ✅ |

No new dependencies required. The implementation uses only the existing package set plus browser-native APIs (WebSocket, MediaRecorder, Web Audio API, localStorage).
