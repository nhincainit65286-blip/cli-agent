/**
 * Main Assistant Class
 * Orchestrates all components of the virtual assistant
 */

// Simple EventEmitter polyfill since we can't rely on Node types yet
class SimpleEventEmitter {
  private events: { [key: string]: Function[] } = {};

  on(event: string, listener: Function) {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(listener);
  }

  emit(event: string, ...args: any[]) {
    if (this.events[event]) {
      this.events[event].forEach(listener => listener(...args));
    }
  }

  removeListener(event: string, listener: Function) {
    if (this.events[event]) {
      this.events[event] = this.events[event].filter(l => l !== listener);
    }
  }
}

// Import the modules we've created
import { VoiceInterface } from './voice-interface';
import { NLPProcessor } from './nlp-processor';
import { ContextManager } from './context-manager';
import { PrivacyManager } from './privacy-manager';
import { LearningSystem } from './learning-system';
import { CommandExecutor } from './command-executor';

export interface ProcessedCommand {
  original: string;
  intent: string;
  entities: any;
  confidence: number;
}

export interface CommandResult {
  response: string;
  action?: string;
  success: boolean;
}

export class Assistant extends SimpleEventEmitter {
  private voiceInterface!: VoiceInterface;
  private nlpProcessor!: NLPProcessor;
  private contextManager!: ContextManager;
  private privacyManager!: PrivacyManager;
  private learningSystem!: LearningSystem;
  private commandExecutor!: CommandExecutor;
  private initialized: boolean = false;

  // Private constructor to enforce the use of the static create method
  private constructor() {
    super();
  }

  /**
   * Factory method to create and initialize the assistant
   */
  static async create(): Promise<Assistant> {
    const assistant = new Assistant();
    
    // Initialize all components
    assistant.contextManager = new ContextManager();
    assistant.privacyManager = new PrivacyManager();
    assistant.learningSystem = new LearningSystem();
    assistant.commandExecutor = new CommandExecutor();
    assistant.nlpProcessor = new NLPProcessor();
    assistant.voiceInterface = new VoiceInterface();

    await assistant.initialize();
    return assistant;
  }

  /**
   * Initialize all assistant components
   */
  public async initialize(): Promise<void> {
    console.log('Initializing Mobile Virtual Assistant...');
    
    // Initialize all components
    await this.voiceInterface.initialize();
    await this.nlpProcessor.initialize();
    await this.contextManager.initialize();
    await this.privacyManager.initialize();
    await this.learningSystem.initialize();
    await this.commandExecutor.initialize();
    
    // Setup event listeners
    this.setupEventListeners();
    
    this.initialized = true;
    console.log('Mobile Virtual Assistant initialized successfully');
  }

  /**
   * Setup event listeners between components
   */
  private setupEventListeners(): void {
    // Listen for voice commands
    this.voiceInterface.on('command', async (command: string) => {
      this.handleVoiceCommand(command);
    });
  }

  /**
   * Handle voice commands from the voice interface
   */
  private async handleVoiceCommand(command: string): Promise<void> {
    console.log(`Received voice command: ${command}`);
    
    try {
      // Process the command through NLP
      const processedCommand = await this.nlpProcessor.process(command);
      
      // Update context based on the command
      // In our implementation, we'll update the context manager with history
      this.contextManager.addToHistory('user_input', command);
      
      // Learn from the interaction
      await this.learningSystem.updateProfile(this.contextManager.getContext(), command);
      
      // Execute the command
      const result = await this.executeCommand(processedCommand);
      
      // Provide feedback to the user
      await this.voiceInterface.speak(result.response);
      
      // Update context with the response
      this.contextManager.addToHistory('assistant_response', result.response);
      
      // Emit command processed event
      this.emit('command-processed', {
        original: command,
        processed: processedCommand,
        result: result
      });
    } catch (error) {
      console.error('Error processing voice command:', error);
      await this.voiceInterface.speak('Sorry, I encountered an error processing your request.');
    }
  }

  /**
   * Execute a processed command
   */
  private async executeCommand(processedCommand: ProcessedCommand): Promise<CommandResult> {
    // Based on the intent, execute the appropriate command
    switch (processedCommand.intent) {
      case 'messaging':
        // Execute messaging command
        return {
          response: 'Sending message...',
          action: 'messaging',
          success: true
        };
      case 'calendar':
        // Execute calendar command
        return {
          response: 'Scheduling event...',
          action: 'calendar',
          success: true
        };
      case 'navigation':
        // Execute navigation command
        return {
          response: 'Getting directions...',
          action: 'navigation',
          success: true
        };
      case 'music':
        // Execute music command
        return {
          response: 'Playing music...',
          action: 'music',
          success: true
        };
      case 'timer':
        // Execute timer command
        return {
          response: 'Setting timer...',
          action: 'timer',
          success: true
        };
      default:
        // Unknown command
        return {
          response: `I'm not sure how to handle: ${processedCommand.original}`,
          success: false
        };
    }
  }

  /**
   * Process a text command
   */
  public async processTextCommand(command: string): Promise<CommandResult> {
    if (!this.initialized) {
      throw new Error('Assistant not initialized');
    }

    console.log(`Processing text command: ${command}`);
    
    try {
      // Process the command through NLP
      const processedCommand = await this.nlpProcessor.process(command);
      
      // Update context based on the command
      this.contextManager.addToHistory('user_input', command);
      
      // Learn from the interaction
      await this.learningSystem.updateProfile(this.contextManager.getContext(), command);
      
      // Execute the command
      const result = await this.executeCommand(processedCommand);
      
      // Update context with the response
      this.contextManager.addToHistory('assistant_response', result.response);
      
      // Emit command processed event
      this.emit('command-processed', {
        original: command,
        processed: processedCommand,
        result: result
      });
      
      return result;
    } catch (error) {
      console.error('Error processing text command:', error);
      throw error;
    }
  }

  /**
   * Get current context
   */
  public getContext(): any {
    return this.contextManager.getContext();
  }

  /**
   * Speak a message to the user
   */
  public async speak(message: string): Promise<void> {
    await this.voiceInterface.speak(message);
  }

  /**
   * Start listening for voice commands
   */
  public startListening(): void {
    if (!this.initialized) {
      throw new Error('Assistant not initialized');
    }
    
    this.voiceInterface.startListening();
  }

  /**
   * Stop listening for voice commands
   */
  public stopListening(): void {
    this.voiceInterface.stopListening();
  }

  /**
   * Get learning system predictions
   */
  public async getPredictions(): Promise<any[]> {
    return await this.learningSystem.predictNextAction(this.contextManager.getContext());
  }

  /**
   * Get privacy settings
   */
  public getPrivacySettings(): any {
    return this.privacyManager.getSettings();
  }

  /**
   * Update privacy settings
   */
  public updatePrivacySettings(settings: any): void {
    this.privacyManager.updateSettings(settings);
  }
}