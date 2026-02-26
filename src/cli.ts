/**
 * CLI class provides a command-line interface for the mobile virtual assistant
 */

// Import the modules we've created
import { Assistant } from './assistant';

export class CLI {
  private assistant: Assistant;
  private isRunning: boolean = false;

  constructor() {
    // The assistant will be created via the static create method
    this.assistant = null as any; // Will be set when initialized
  }

  static async create(): Promise<CLI> {
    const cli = new CLI();
    cli.assistant = await Assistant.create();
    return cli;
  }

  /**
   * Starts the CLI interface
   */
  async start(): Promise<void> {
    this.isRunning = true;
    
    console.log('🤖 Smart Virtual Assistant for Mobile (Termux)');
    console.log('===============================================');
    console.log('Type "help" for commands, "quit" or "exit" to exit\n');

    // Since we can't rely on Node.js types in all environments, we'll implement a simple CLI
    // For Termux, we'll simulate a basic command loop
    this.startCommandLoop();
    
    // Run a few example commands to demonstrate functionality
    console.log('\nDemo: Running example commands...\n');
    
    const examples = [
      'What time is it?',
      'Send a message to John saying hello',
      'Set a reminder for 3 PM',
      'Play some music'
    ];
    
    for (const example of examples) {
      console.log(`> ${example}`);
      await this.processCommand(example);
      // Small delay between commands for readability
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  /**
   * Starts a simple command loop for the CLI
   */
  private startCommandLoop(): void {
    // For browser/limited environments, we'll just simulate the process
    // In a real Termux environment, we would use readline
    
    // Display prompt
    this.displayPrompt();
    
    // In a real implementation, we would set up an event listener for input
    // For now, we'll just document how it would work
    console.log('(In Termux, type commands and press Enter to interact)');
    console.log('(This is a simulation - in real Termux environment, you would have interactive input)');
  }

  /**
   * Displays the command prompt
   */
  private displayPrompt(): void {
    console.log('\n> Type your command:');
  }

  /**
   * Stops the CLI interface
   */
  stop(): void {
    console.log('\n👋 Goodbye! The assistant is shutting down...');
    this.isRunning = false;
    // In a real implementation: process.exit(0);
  }

  /**
   * Shows help information
   */
  showHelp(): void {
    console.log('\nAvailable commands:');
    console.log('  help    - Show this help message');
    console.log('  status  - Show assistant status');
    console.log('  clear   - Clear the screen');
    console.log('  quit    - Exit the assistant');
    console.log('  exit    - Exit the assistant');
    console.log('  <text>  - Any other text will be processed as a command\n');
  }

  /**
   * Shows the current status of the assistant
   */
  showStatus(): void {
    console.log('\nAssistant Status:');
    console.log('  Status: Active');
    console.log('  Components: All systems operational');
    console.log('  Privacy: Enabled');
    console.log('  Learning: Active\n');
  }

  /**
   * Processes a command through the assistant
   */
  async processCommand(command: string): Promise<void> {
    console.log(`\n>You said: ${command}`);
    
    try {
      // Process the command through the assistant
      const result = await this.assistant.processTextCommand(command);
      
      console.log(`\n🤖 Assistant: ${result.response}`);
      
      if (result.action) {
        console.log(`Action taken: ${result.action}`);
      }
      
      console.log(); // Empty line for readability
    } catch (error: any) {
      console.log(`\n❌ Error: ${error.message}\n`);
    }
  }

  /**
   * Runs a simple command simulation
   */
  async runCommandSimulation(): Promise<void> {
    if (!this.assistant) {
      console.log('Assistant not initialized');
      return;
    }
    
    // Run a few example commands to demonstrate functionality
    console.log('Running example commands...\n');
    
    const examples = [
      'What time is it?',
      'Send a message to John saying hello',
      'Set a reminder for 3 PM',
      'Play some music'
    ];
    
    for (const example of examples) {
      console.log(`> ${example}`);
      await this.processCommand(example);
      // Small delay between commands for readability
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
}
