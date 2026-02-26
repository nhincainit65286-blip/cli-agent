// Define ContextData interface locally to avoid import issues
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

export interface UserBehaviorPattern {
  timestamp: number;
  action: string;
  context: string;
  frequency: number;
  confidence: number;
}

export interface PersonalizationProfile {
  preferredTimes: string[]; // Hours when user is most active
  preferredCommands: string[];
  interactionStyle: 'formal' | 'casual' | 'direct';
  responseLength: 'brief' | 'moderate' | 'detailed';
  learningPreferences: {
    [category: string]: number; // Category with preference score (0-1)
  };
  behavioralPatterns: UserBehaviorPattern[];
}

/**
 * LearningSystem handles machine learning and personalization
 * for the virtual assistant to adapt to user behavior
 */
export class LearningSystem {
  private profile: PersonalizationProfile;
  private modelTrained: boolean = false;

  constructor() {
    this.profile = {
      preferredTimes: [],
      preferredCommands: [],
      interactionStyle: 'casual',
      responseLength: 'moderate',
      learningPreferences: {},
      behavioralPatterns: []
    };
  }

  /**
   * Initialize the learning system
   */
  public async initialize(): Promise<void> {
    console.log('Initializing learning system...');
    // Additional initialization logic would go here
  }

  /**
   * Updates the user profile based on interactions
   */
  async updateProfile(context: ContextData, action: string, outcome?: string): Promise<void> {
    // Extract features from the context and action
    const hourOfDay = new Date().getHours();
    const dayOfWeek = new Date().getDay();
    
    // Update preferred times based on when user interacts most
    this.updatePreferredTimes(hourOfDay);
    
    // Track behavioral patterns
    this.trackBehavioralPattern(action, context);
    
    // Update preferred commands
    this.updatePreferredCommands(action);
    
    // Mark that the model needs retraining
    this.modelTrained = false;
  }

  /**
   * Updates the preferred times based on user activity
   */
  private updatePreferredTimes(currentHour: number): void {
    const hourStr = currentHour.toString();
    
    // Add to preferred times if not already there
    if (!this.profile.preferredTimes.includes(hourStr)) {
      this.profile.preferredTimes.push(hourStr);
      
      // Keep only top 5 most frequent hours
      if (this.profile.preferredTimes.length > 5) {
        // In a real implementation, we'd track frequency counts
        this.profile.preferredTimes = this.profile.preferredTimes.slice(-5);
      }
    }
  }

  /**
   * Tracks behavioral patterns to identify user preferences
   */
  private trackBehavioralPattern(action: string, context: ContextData): void {
    const now = Date.now();
    const patternExistsIndex = this.profile.behavioralPatterns.findIndex(
      p => p.action === action && 
           Math.abs(p.timestamp - now) < 24 * 60 * 60 * 1000 // Within 24 hours
    );

    if (patternExistsIndex >= 0) {
      // Update existing pattern
      const pattern = this.profile.behavioralPatterns[patternExistsIndex];
      pattern.frequency++;
      pattern.confidence = Math.min(1.0, pattern.confidence + 0.05); // Increase confidence
      pattern.timestamp = now;
    } else {
      // Create new pattern
      const newPattern: UserBehaviorPattern = {
        timestamp: now,
        action,
        context: this.extractContextSignature(context),
        frequency: 1,
        confidence: 0.1
      };
      this.profile.behavioralPatterns.push(newPattern);
    }

    // Keep only the most significant patterns
    if (this.profile.behavioralPatterns.length > 50) {
      this.profile.behavioralPatterns.sort((a, b) => b.frequency - a.frequency);
      this.profile.behavioralPatterns = this.profile.behavioralPatterns.slice(0, 50);
    }
  }

  /**
   * Extracts a signature from the context for pattern matching
   */
  private extractContextSignature(context: ContextData): string {
    const signature = {
      weekday: new Date().getDay(),
      hour: new Date().getHours(),
      recentActions: context.conversationHistory.slice(-3).map(h => h.content.substring(0, 20)),
      preferences: Object.keys(context.userPreferences).length
    };
    
    return JSON.stringify(signature);
  }

  /**
   * Updates preferred commands based on user usage
   */
  private updatePreferredCommands(command: string): void {
    if (!this.profile.preferredCommands.includes(command)) {
      this.profile.preferredCommands.push(command);
      
      // Keep only top 10 preferred commands
      if (this.profile.preferredCommands.length > 10) {
        this.profile.preferredCommands = this.profile.preferredCommands.slice(-10);
      }
    }
  }

  /**
   * Predicts the next likely action based on learned patterns
   */
  async predictNextAction(context: ContextData): Promise<{ action: string; confidence: number }[]> {
    if (!this.modelTrained) {
      await this.trainModel();
    }

    // Simple prediction algorithm based on patterns
    const currentTime = Date.now();
    const currentHour = new Date().getHours();
    
    // Find patterns that match the current context
    const matchingPatterns = this.profile.behavioralPatterns.filter(pattern => {
      // Check if this pattern typically occurs around this time
      const patternTime = new Date(pattern.timestamp);
      return patternTime.getHours() === currentHour && 
             pattern.frequency > 1 && 
             pattern.confidence > 0.3;
    });

    // Sort by frequency and confidence
    matchingPatterns.sort((a, b) => {
      return (b.frequency * b.confidence) - (a.frequency * a.confidence);
    });

    // Return top 3 predictions with their confidence scores
    return matchingPatterns.slice(0, 3).map(pattern => ({
      action: pattern.action,
      confidence: pattern.confidence
    }));
  }

  /**
   * Trains the internal model based on collected data
   */
  private async trainModel(): Promise<void> {
    // In a real implementation, this would use actual ML techniques
    // For now, we'll just mark the model as trained
    this.modelTrained = true;
    
    // Calculate some aggregate statistics
    if (this.profile.behavioralPatterns.length > 0) {
      // Determine interaction style based on command patterns
      const formalCommands = ['schedule meeting', 'send formal email', 'create report'];
      const casualCommands = ['what\'s up', 'tell me a joke', 'play music'];
      
      const formalCount = this.profile.behavioralPatterns.filter(p => 
        formalCommands.some(fc => p.action.toLowerCase().includes(fc))
      ).length;
      
      const casualCount = this.profile.behavioralPatterns.filter(p => 
        casualCommands.some(cc => p.action.toLowerCase().includes(cc))
      ).length;
      
      if (formalCount > casualCount * 2) {
        this.profile.interactionStyle = 'formal';
      } else if (casualCount > formalCount * 2) {
        this.profile.interactionStyle = 'casual';
      }
      
      // Determine response length preference
      const avgResponseLength = this.profile.behavioralPatterns.reduce((sum, p) => 
        sum + p.action.length, 0) / this.profile.behavioralPatterns.length;
      
      if (avgResponseLength < 10) {
        this.profile.responseLength = 'brief';
      } else if (avgResponseLength > 50) {
        this.profile.responseLength = 'detailed';
      } else {
        this.profile.responseLength = 'moderate';
      }
    }
  }

  /**
   * Provides personalized suggestions based on learned patterns
   */
  async getSuggestions(context: ContextData): Promise<string[]> {
    if (!this.modelTrained) {
      await this.trainModel();
    }

    const suggestions: string[] = [];
    
    // Suggest actions based on preferred commands
    if (this.profile.preferredCommands.length > 0) {
      const randomPreferred = this.profile.preferredCommands[
        Math.floor(Math.random() * this.profile.preferredCommands.length)
      ];
      suggestions.push(`Would you like to ${randomPreferred} again?`);
    }
    
    // Suggest based on time patterns
    const currentHour = new Date().getHours();
    const timeBasedSuggestions = this.profile.behavioralPatterns
      .filter(p => {
        const patternHour = new Date(p.timestamp).getHours();
        return patternHour === currentHour && p.frequency > 2;
      })
      .map(p => p.action);
    
    if (timeBasedSuggestions.length > 0) {
      const uniqueSuggestions = [...new Set(timeBasedSuggestions)];
      uniqueSuggestions.forEach(suggestion => {
        suggestions.push(`It's usually time for: ${suggestion}`);
      });
    }
    
    // Limit to 3 suggestions
    return suggestions.slice(0, 3);
  }

  /**
   * Adapts the assistant's responses based on the learning profile
   */
  adaptResponse(response: string): string {
    if (!this.modelTrained) {
      return response; // Return as-is if no learning data
    }

    let adaptedResponse = response;

    // Adjust formality based on learned preference
    if (this.profile.interactionStyle === 'formal') {
      adaptedResponse = adaptedResponse.charAt(0).toUpperCase() + adaptedResponse.slice(1);
    } else if (this.profile.interactionStyle === 'casual') {
      adaptedResponse = adaptedResponse.toLowerCase();
    }

    // Adjust response length based on preference
    if (this.profile.responseLength === 'brief') {
      // Truncate to first sentence if too long
      const sentences = adaptedResponse.split(/(?<=[.!?])\s+/);
      if (sentences.length > 1) {
        adaptedResponse = sentences[0] + (sentences[0].endsWith('.') ? '' : '.');
      }
    } else if (this.profile.responseLength === 'detailed') {
      // In a real implementation, we might expand the response
      // For now, just return as-is but note the preference
    }

    return adaptedResponse;
  }

  /**
   * Gets the current personalization profile
   */
  getProfile(): PersonalizationProfile {
    return { ...this.profile }; // Return a copy to prevent direct mutation
  }

  /**
   * Resets the learning system
   */
  resetLearning(): void {
    this.profile = {
      preferredTimes: [],
      preferredCommands: [],
      interactionStyle: 'casual',
      responseLength: 'moderate',
      learningPreferences: {},
      behavioralPatterns: []
    };
    this.modelTrained = false;
  }
}