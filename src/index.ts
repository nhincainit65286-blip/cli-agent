#!/usr/bin/env node

import { Assistant } from './assistant';
import { CLI } from './cli';

/**
 * Main entry point for the Mobile Virtual Assistant
 * This file initializes the assistant and starts the CLI interface
 */
async function main() {
  try {
    const assistant = await Assistant.create();
    
    const cli = await CLI.create();
    await cli.start();
  } catch (error) {
    console.error('Error starting Mobile Virtual Assistant:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down Mobile Virtual Assistant...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('Terminating Mobile Virtual Assistant...');
  process.exit(0);
});

if (require.main === module) {
  main();
}

export { main };