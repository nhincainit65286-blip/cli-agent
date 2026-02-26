// Simple event emitter interface
interface Listener {
  (data?: any): void;
}

class SimpleEventEmitter {
  private listeners: { [event: string]: Listener[] } = {};

  on(event: string, listener: Listener): void {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(listener);
  }

  off(event: string, listener: Listener): void {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter(l => l !== listener);
    }
  }

  emit(event: string, data?: any): void {
    if (this.listeners[event]) {
      this.listeners[event].forEach(listener => listener(data));
    }
  }
}

export interface ContextData {
  conversationHistory: Array<{
    timestamp: number;
    type: 'user_input' | 'assistant_response';
    content: string;
  }>;
  userPreferences: {
    [key: string]: any;
  };
  currentContext: {
    [key: string]: any;
  };
  deviceState: {
    batteryLevel?: number;
    networkStatus?: 'online' | 'offline' | 'limited';
    location?: {
      latitude: number;
      longitude: number;
    };
  };
}

/**
 * ContextManager handles maintaining state across conversations,
 * storing user preferences, and tracking contextual information
 */
export class ContextManager extends SimpleEventEmitter {
  private context: ContextData;

  constructor() {
    super();
    this.context = {
      conversationHistory: [],
      userPreferences: {},
      currentContext: {},
      deviceState: {}
    };
  }

  /**
   * Initialize the context manager
   */
  public async initialize(): Promise<void> {
    console.log('Initializing context manager...');
    // Additional initialization logic would go here
  }

  /**
   * Adds a new entry to the conversation history
   */
  addToHistory(type: 'user_input' | 'assistant_response', content: string): void {
    const entry = {
      timestamp: Date.now(),
      type,
      content
    };

    this.context.conversationHistory.push(entry);

    // Keep only the last 50 entries to prevent memory issues
    if (this.context.conversationHistory.length > 50) {
      this.context.conversationHistory = this.context.conversationHistory.slice(-50);
    }

    this.emit('contextUpdated', { type: 'history', entry });
  }

  /**
   * Updates user preferences
   */
  updateUserPreference(key: string, value: any): void {
    this.context.userPreferences[key] = value;
    this.emit('contextUpdated', { type: 'preference', key, value });
  }

  /**
   * Gets a user preference
   */
  getUserPreference(key: string, defaultValue?: any): any {
    return this.context.userPreferences[key] !== undefined 
      ? this.context.userPreferences[key] 
      : defaultValue;
  }

  /**
   * Updates the current context
   */
  updateCurrentContext(key: string, value: any): void {
    this.context.currentContext[key] = value;
    this.emit('contextUpdated', { type: 'current_context', key, value });
  }

  /**
   * Gets a value from the current context
   */
  getCurrentContext(key: string, defaultValue?: any): any {
    return this.context.currentContext[key] !== undefined 
      ? this.context.currentContext[key] 
      : defaultValue;
  }

  /**
   * Updates device state information
   */
  updateDeviceState(newState: Partial<ContextData['deviceState']>): void {
    this.context.deviceState = { ...this.context.deviceState, ...newState };
    this.emit('contextUpdated', { type: 'device_state', newState });
  }

  /**
   * Gets the current device state
   */
  getDeviceState(): ContextData['deviceState'] {
    return this.context.deviceState;
  }

  /**
   * Gets recent conversation history
   */
  getRecentHistory(count: number = 10): ContextData['conversationHistory'] {
    return this.context.conversationHistory.slice(-count);
  }

  /**
   * Clears the conversation history
   */
  clearHistory(): void {
    this.context.conversationHistory = [];
    this.emit('contextUpdated', { type: 'history_cleared' });
  }

  /**
   * Resets the entire context
   */
  reset(): void {
    this.context = {
      conversationHistory: [],
      userPreferences: {},
      currentContext: {},
      deviceState: {}
    };
    this.emit('contextReset');
  }

  /**
   * Gets the full context data
   */
  getContext(): ContextData {
    return { ...this.context }; // Return a copy to prevent direct mutation
  }
}