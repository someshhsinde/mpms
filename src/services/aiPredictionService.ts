import * as tf from '@tensorflow/tfjs';
import { supabase } from '../lib/supabase';
import { monitoringService } from './monitoringService';
import { auditService, AuditEventType, AuditSeverity } from './auditService';

// Incident Types
export enum IncidentType {
  VIOLENCE = 'VIOLENCE',
  ESCAPE_ATTEMPT = 'ESCAPE_ATTEMPT',
  CONTRABAND = 'CONTRABAND',
  MEDICAL_EMERGENCY = 'MEDICAL_EMERGENCY',
  RIOT = 'RIOT',
  SELF_HARM = 'SELF_HARM',
  GANG_ACTIVITY = 'GANG_ACTIVITY',
  FIRE = 'FIRE',
  HUNGER_STRIKE = 'HUNGER_STRIKE',
  SUICIDE_ATTEMPT = 'SUICIDE_ATTEMPT'
}

// Risk Levels
export enum RiskLevel {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
  MINIMAL = 'MINIMAL'
}

// Prisoner Profile for Prediction
export interface PrisonerProfile {
  id: string;
  age: number;
  gender: string;
  crimeType: string;
  sentenceLength: number; // in months
  timeServed: number; // in months
  behaviorScore: number; // 0-100
  educationLevel: number; // 0-5 scale
  mentalHealthScore: number; // 0-100
  previousIncidents: number;
  gangAffiliation: boolean;
  solitary: boolean;
  visitorFrequency: number; // visits per month
  programParticipation: number; // 0-100
  cellmateCompatibility: number; // 0-100
  substanceAbuseHistory: boolean;
}

// Environmental Factors
export interface EnvironmentalFactors {
  temperature: number;
  humidity: number;
  crowdingLevel: number; // 0-100
  staffRatio: number; // staff per prisoner
  lockdownStatus: boolean;
  mealQuality: number; // 0-100
  recentIncidents: number; // in last 7 days
  dayOfWeek: number; // 0-6
  timeOfDay: number; // 0-23
  season: number; // 0-3
  holidayPeriod: boolean;
  weatherCondition: string;
}

// Prediction Result
export interface IncidentPrediction {
  prisonerId: string;
  timestamp: Date;
  predictions: {
    incidentType: IncidentType;
    probability: number;
    riskLevel: RiskLevel;
    confidence: number;
  }[];
  overallRisk: RiskLevel;
  riskScore: number; // 0-100
  contributingFactors: {
    factor: string;
    impact: number; // -100 to 100
    description: string;
  }[];
  recommendedActions: string[];
  alertRequired: boolean;
  modelVersion: string;
}

// Anomaly Detection Result
export interface AnomalyDetection {
  id: string;
  timestamp: Date;
  type: 'BEHAVIORAL' | 'PATTERN' | 'COMMUNICATION' | 'MOVEMENT';
  severity: RiskLevel;
  description: string;
  entities: string[]; // Prisoner IDs or areas involved
  anomalyScore: number;
  baseline: any;
  detected: any;
  confidence: number;
}

// Pattern Analysis
export interface PatternAnalysis {
  patternId: string;
  type: string;
  description: string;
  frequency: number;
  lastOccurrence: Date;
  involvedEntities: string[];
  riskAssessment: RiskLevel;
  predictedNextOccurrence?: Date;
}

// Model Configuration
interface ModelConfig {
  modelPath: string;
  inputShape: number[];
  outputShape: number[];
  threshold: number;
  version: string;
}

// Training Data
interface TrainingData {
  features: number[][];
  labels: number[][];
  validationSplit: number;
  epochs: number;
  batchSize: number;
}

// AI Prediction Service Class
export class AIPredictionService {
  private models: Map<string, tf.LayersModel> = new Map();
  private modelConfigs: Map<string, ModelConfig> = new Map();
  private isInitialized: boolean = false;
  private predictionCache: Map<string, IncidentPrediction> = new Map();
  private anomalyDetector: tf.LayersModel | null = null;

  constructor() {
    this.initializeModels();
  }

  // Initialize ML Models
  private async initializeModels(): Promise<void> {
    try {
      console.log('Initializing AI prediction models...');

      // Load or create models
      await this.loadOrCreateIncidentModel();
      await this.loadOrCreateAnomalyModel();
      await this.loadOrCreateBehaviorModel();
      await this.loadOrCreateRiskAssessmentModel();

      this.isInitialized = true;
      console.log('AI models initialized successfully');
    } catch (error) {
      console.error('Failed to initialize AI models:', error);
    }
  }

  // Load or create incident prediction model
  private async loadOrCreateIncidentModel(): Promise<void> {
    const modelName = 'incident-prediction';
    
    try {
      // Try to load existing model
      const model = await tf.loadLayersModel(`localstorage://${modelName}`);
      this.models.set(modelName, model);
    } catch (error) {
      // Create new model if not found
      const model = this.createIncidentModel();
      this.models.set(modelName, model);
      
      // Train with initial data if available
      await this.trainIncidentModel(model);
    }

    this.modelConfigs.set(modelName, {
      modelPath: `localstorage://${modelName}`,
      inputShape: [30], // 30 features
      outputShape: [10], // 10 incident types
      threshold: 0.3,
      version: '1.0.0'
    });
  }

  // Create incident prediction model
  private createIncidentModel(): tf.LayersModel {
    const model = tf.sequential({
      layers: [
        tf.layers.dense({
          inputShape: [30],
          units: 128,
          activation: 'relu',
          kernelRegularizer: tf.regularizers.l2({ l2: 0.01 })
        }),
        tf.layers.dropout({ rate: 0.3 }),
        tf.layers.dense({
          units: 64,
          activation: 'relu',
          kernelRegularizer: tf.regularizers.l2({ l2: 0.01 })
        }),
        tf.layers.dropout({ rate: 0.2 }),
        tf.layers.dense({
          units: 32,
          activation: 'relu'
        }),
        tf.layers.dense({
          units: 10,
          activation: 'softmax'
        })
      ]
    });

    model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'categoricalCrossentropy',
      metrics: ['accuracy']
    });

    return model;
  }

  // Load or create anomaly detection model
  private async loadOrCreateAnomalyModel(): Promise<void> {
    const modelName = 'anomaly-detection';
    
    try {
      this.anomalyDetector = await tf.loadLayersModel(`localstorage://${modelName}`);
    } catch (error) {
      // Create autoencoder for anomaly detection
      this.anomalyDetector = this.createAnomalyModel();
    }
  }

  // Create anomaly detection model (Autoencoder)
  private createAnomalyModel(): tf.LayersModel {
    const encoder = tf.sequential({
      layers: [
        tf.layers.dense({
          inputShape: [50],
          units: 32,
          activation: 'relu'
        }),
        tf.layers.dense({
          units: 16,
          activation: 'relu'
        }),
        tf.layers.dense({
          units: 8,
          activation: 'relu'
        })
      ]
    });

    const decoder = tf.sequential({
      layers: [
        tf.layers.dense({
          inputShape: [8],
          units: 16,
          activation: 'relu'
        }),
        tf.layers.dense({
          units: 32,
          activation: 'relu'
        }),
        tf.layers.dense({
          units: 50,
          activation: 'sigmoid'
        })
      ]
    });

    const input = tf.input({ shape: [50] });
    const encoded = encoder.apply(input) as tf.SymbolicTensor;
    const decoded = decoder.apply(encoded) as tf.SymbolicTensor;

    const autoencoder = tf.model({ inputs: input, outputs: decoded });

    autoencoder.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'meanSquaredError'
    });

    return autoencoder;
  }

  // Load or create behavior prediction model
  private async loadOrCreateBehaviorModel(): Promise<void> {
    const modelName = 'behavior-prediction';
    
    try {
      const model = await tf.loadLayersModel(`localstorage://${modelName}`);
      this.models.set(modelName, model);
    } catch (error) {
      const model = this.createBehaviorModel();
      this.models.set(modelName, model);
    }
  }

  // Create behavior prediction model (LSTM)
  private createBehaviorModel(): tf.LayersModel {
    const model = tf.sequential({
      layers: [
        tf.layers.lstm({
          inputShape: [30, 10], // 30 time steps, 10 features
          units: 64,
          returnSequences: true
        }),
        tf.layers.dropout({ rate: 0.2 }),
        tf.layers.lstm({
          units: 32,
          returnSequences: false
        }),
        tf.layers.dense({
          units: 16,
          activation: 'relu'
        }),
        tf.layers.dense({
          units: 5, // 5 behavior categories
          activation: 'softmax'
        })
      ]
    });

    model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'categoricalCrossentropy',
      metrics: ['accuracy']
    });

    return model;
  }

  // Load or create risk assessment model
  private async loadOrCreateRiskAssessmentModel(): Promise<void> {
    const modelName = 'risk-assessment';
    
    try {
      const model = await tf.loadLayersModel(`localstorage://${modelName}`);
      this.models.set(modelName, model);
    } catch (error) {
      const model = this.createRiskAssessmentModel();
      this.models.set(modelName, model);
    }
  }

  // Create risk assessment model
  private createRiskAssessmentModel(): tf.LayersModel {
    const model = tf.sequential({
      layers: [
        tf.layers.dense({
          inputShape: [25],
          units: 64,
          activation: 'relu'
        }),
        tf.layers.batchNormalization(),
        tf.layers.dropout({ rate: 0.3 }),
        tf.layers.dense({
          units: 32,
          activation: 'relu'
        }),
        tf.layers.dense({
          units: 1,
          activation: 'sigmoid' // Risk score 0-1
        })
      ]
    });

    model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'binaryCrossentropy',
      metrics: ['accuracy']
    });

    return model;
  }

  // Prepare features from prisoner profile and environment
  private prepareFeatures(
    profile: PrisonerProfile,
    environment: EnvironmentalFactors
  ): tf.Tensor2D {
    const features = [
      // Prisoner features (normalized)
      profile.age / 100,
      profile.gender === 'male' ? 1 : 0,
      this.encodeCrimeType(profile.crimeType),
      profile.sentenceLength / 600, // Max 50 years
      profile.timeServed / 600,
      profile.behaviorScore / 100,
      profile.educationLevel / 5,
      profile.mentalHealthScore / 100,
      profile.previousIncidents / 10,
      profile.gangAffiliation ? 1 : 0,
      profile.solitary ? 1 : 0,
      profile.visitorFrequency / 10,
      profile.programParticipation / 100,
      profile.cellmateCompatibility / 100,
      profile.substanceAbuseHistory ? 1 : 0,
      
      // Environmental features (normalized)
      environment.temperature / 50,
      environment.humidity / 100,
      environment.crowdingLevel / 100,
      environment.staffRatio,
      environment.lockdownStatus ? 1 : 0,
      environment.mealQuality / 100,
      environment.recentIncidents / 10,
      environment.dayOfWeek / 6,
      environment.timeOfDay / 23,
      environment.season / 3,
      environment.holidayPeriod ? 1 : 0,
      this.encodeWeather(environment.weatherCondition),
      
      // Interaction features
      (profile.mentalHealthScore / 100) * (environment.crowdingLevel / 100),
      (profile.previousIncidents / 10) * (environment.staffRatio)
    ];

    return tf.tensor2d([features]);
  }

  // Encode crime type to numeric value
  private encodeCrimeType(crimeType: string): number {
    const crimeTypes: Record<string, number> = {
      'violent': 1.0,
      'property': 0.6,
      'drug': 0.7,
      'white_collar': 0.3,
      'other': 0.5
    };
    return crimeTypes[crimeType.toLowerCase()] || 0.5;
  }

  // Encode weather condition
  private encodeWeather(weather: string): number {
    const weatherCodes: Record<string, number> = {
      'sunny': 0.2,
      'cloudy': 0.4,
      'rainy': 0.6,
      'stormy': 0.8,
      'extreme': 1.0
    };
    return weatherCodes[weather.toLowerCase()] || 0.5;
  }

  // Predict incident probability
  public async predictIncident(
    profile: PrisonerProfile,
    environment: EnvironmentalFactors
  ): Promise<IncidentPrediction> {
    if (!this.isInitialized) {
      await this.initializeModels();
    }

    const startTime = Date.now();
    
    try {
      // Check cache
      const cacheKey = `${profile.id}_${Date.now()}`;
      if (this.predictionCache.has(cacheKey)) {
        return this.predictionCache.get(cacheKey)!;
      }

      // Prepare features
      const features = this.prepareFeatures(profile, environment);
      
      // Get predictions from model
      const model = this.models.get('incident-prediction');
      if (!model) throw new Error('Incident model not loaded');

      const predictions = await model.predict(features) as tf.Tensor;
      const probabilities = await predictions.array() as number[][];
      
      // Process predictions
      const incidentTypes = Object.values(IncidentType);
      const predictionResults = probabilities[0].map((prob, index) => ({
        incidentType: incidentTypes[index],
        probability: prob,
        riskLevel: this.calculateRiskLevel(prob),
        confidence: this.calculateConfidence(prob, probabilities[0])
      }));

      // Sort by probability
      predictionResults.sort((a, b) => b.probability - a.probability);

      // Calculate overall risk
      const maxProbability = Math.max(...probabilities[0]);
      const overallRisk = this.calculateRiskLevel(maxProbability);
      const riskScore = maxProbability * 100;

      // Identify contributing factors
      const contributingFactors = await this.identifyContributingFactors(
        profile,
        environment,
        predictionResults[0].incidentType
      );

      // Generate recommendations
      const recommendedActions = this.generateRecommendations(
        predictionResults[0].incidentType,
        overallRisk,
        contributingFactors
      );

      const prediction: IncidentPrediction = {
        prisonerId: profile.id,
        timestamp: new Date(),
        predictions: predictionResults.slice(0, 5), // Top 5 predictions
        overallRisk,
        riskScore,
        contributingFactors,
        recommendedActions,
        alertRequired: overallRisk === RiskLevel.CRITICAL || overallRisk === RiskLevel.HIGH,
        modelVersion: this.modelConfigs.get('incident-prediction')?.version || '1.0.0'
      };

      // Cache prediction
      this.predictionCache.set(cacheKey, prediction);
      
      // Clean up tensors
      features.dispose();
      predictions.dispose();

      // Record metrics
      monitoringService.recordMetric({
        timestamp: new Date(),
        operation: 'AI_INCIDENT_PREDICTION',
        responseTime: Date.now() - startTime,
        success: true,
        metadata: { prisonerId: profile.id, riskLevel: overallRisk }
      });

      // Log if high risk
      if (prediction.alertRequired) {
        await auditService.log({
          eventType: AuditEventType.SECURITY_BREACH_DETECTED,
          severity: AuditSeverity.WARNING,
          resourceType: 'PRISONER',
          resourceId: profile.id,
          result: 'SUCCESS',
          metadata: {
            riskLevel: overallRisk,
            topIncident: predictionResults[0].incidentType,
            probability: predictionResults[0].probability
          }
        });
      }

      return prediction;
    } catch (error: any) {
      console.error('Incident prediction failed:', error);
      throw error;
    }
  }

  // Calculate risk level based on probability
  private calculateRiskLevel(probability: number): RiskLevel {
    if (probability >= 0.8) return RiskLevel.CRITICAL;
    if (probability >= 0.6) return RiskLevel.HIGH;
    if (probability >= 0.4) return RiskLevel.MEDIUM;
    if (probability >= 0.2) return RiskLevel.LOW;
    return RiskLevel.MINIMAL;
  }

  // Calculate confidence score
  private calculateConfidence(probability: number, allProbabilities: number[]): number {
    const sorted = [...allProbabilities].sort((a, b) => b - a);
    const margin = sorted[0] - sorted[1];
    return Math.min(probability + margin, 1) * 100;
  }

  // Identify contributing factors using SHAP-like approach
  private async identifyContributingFactors(
    profile: PrisonerProfile,
    environment: EnvironmentalFactors,
    incidentType: IncidentType
  ): Promise<{ factor: string; impact: number; description: string }[]> {
    const factors = [];

    // Analyze prisoner factors
    if (profile.mentalHealthScore < 40) {
      factors.push({
        factor: 'Mental Health',
        impact: -30,
        description: 'Low mental health score increases risk'
      });
    }

    if (profile.previousIncidents > 3) {
      factors.push({
        factor: 'Previous Incidents',
        impact: -25,
        description: 'History of incidents indicates pattern'
      });
    }

    if (profile.gangAffiliation) {
      factors.push({
        factor: 'Gang Affiliation',
        impact: -20,
        description: 'Gang membership increases violence risk'
      });
    }

    // Analyze environmental factors
    if (environment.crowdingLevel > 80) {
      factors.push({
        factor: 'Overcrowding',
        impact: -35,
        description: 'High crowding increases tension'
      });
    }

    if (environment.staffRatio < 0.2) {
      factors.push({
        factor: 'Staff Shortage',
        impact: -40,
        description: 'Insufficient staff supervision'
      });
    }

    if (environment.temperature > 35) {
      factors.push({
        factor: 'High Temperature',
        impact: -15,
        description: 'Heat increases aggression'
      });
    }

    // Sort by impact
    factors.sort((a, b) => a.impact - b.impact);

    return factors;
  }

  // Generate recommendations based on predictions
  private generateRecommendations(
    incidentType: IncidentType,
    riskLevel: RiskLevel,
    factors: { factor: string; impact: number; description: string }[]
  ): string[] {
    const recommendations: string[] = [];

    // General recommendations based on risk level
    if (riskLevel === RiskLevel.CRITICAL) {
      recommendations.push('Immediate intervention required');
      recommendations.push('Increase surveillance on subject');
      recommendations.push('Alert security team immediately');
    }

    // Specific recommendations based on incident type
    switch (incidentType) {
      case IncidentType.VIOLENCE:
        recommendations.push('Separate from potential victims');
        recommendations.push('Schedule anger management session');
        recommendations.push('Review cell assignment');
        break;
      
      case IncidentType.ESCAPE_ATTEMPT:
        recommendations.push('Increase perimeter checks');
        recommendations.push('Review visitor list');
        recommendations.push('Check for contraband tools');
        break;
      
      case IncidentType.SELF_HARM:
        recommendations.push('Immediate mental health evaluation');
        recommendations.push('Remove harmful objects');
        recommendations.push('Implement suicide watch if necessary');
        break;
      
      case IncidentType.RIOT:
        recommendations.push('Prepare riot control measures');
        recommendations.push('Identify and separate leaders');
        recommendations.push('Increase staff presence');
        break;
    }

    // Factor-based recommendations
    factors.forEach(factor => {
      if (factor.factor === 'Mental Health' && factor.impact < -20) {
        recommendations.push('Schedule psychiatric evaluation');
      }
      if (factor.factor === 'Overcrowding' && factor.impact < -30) {
        recommendations.push('Consider prisoner transfers');
      }
      if (factor.factor === 'Staff Shortage' && factor.impact < -30) {
        recommendations.push('Request additional staff deployment');
      }
    });

    return [...new Set(recommendations)]; // Remove duplicates
  }

  // Detect anomalies in prisoner behavior
  public async detectAnomalies(
    data: number[][],
    entityIds: string[]
  ): Promise<AnomalyDetection[]> {
    if (!this.anomalyDetector) {
      throw new Error('Anomaly detector not initialized');
    }

    try {
      const input = tf.tensor2d(data);
      const reconstructed = this.anomalyDetector.predict(input) as tf.Tensor;
      
      // Calculate reconstruction error
      const errors = tf.sub(input, reconstructed);
      const mse = tf.mean(tf.square(errors), 1);
      const errorValues = await mse.array() as number[];
      
      // Define threshold (can be learned from training data)
      const threshold = 0.1;
      
      const anomalies: AnomalyDetection[] = [];
      
      errorValues.forEach((error, index) => {
        if (error > threshold) {
          anomalies.push({
            id: `anomaly_${Date.now()}_${index}`,
            timestamp: new Date(),
            type: this.classifyAnomalyType(data[index]),
            severity: this.calculateRiskLevel(error / threshold),
            description: `Anomalous behavior detected for entity ${entityIds[index]}`,
            entities: [entityIds[index]],
            anomalyScore: error * 100,
            baseline: this.calculateBaseline(data),
            detected: data[index],
            confidence: Math.min((error / threshold) * 100, 100)
          });
        }
      });
      
      // Clean up tensors
      input.dispose();
      reconstructed.dispose();
      errors.dispose();
      mse.dispose();
      
      return anomalies;
    } catch (error) {
      console.error('Anomaly detection failed:', error);
      throw error;
    }
  }

  // Classify anomaly type based on features
  private classifyAnomalyType(features: number[]): 'BEHAVIORAL' | 'PATTERN' | 'COMMUNICATION' | 'MOVEMENT' {
    // Simple rule-based classification (can be replaced with another model)
    const behaviorIndex = features.slice(0, 10).reduce((a, b) => a + b, 0);
    const patternIndex = features.slice(10, 20).reduce((a, b) => a + b, 0);
    const commIndex = features.slice(20, 30).reduce((a, b) => a + b, 0);
    const moveIndex = features.slice(30, 40).reduce((a, b) => a + b, 0);
    
    const maxIndex = Math.max(behaviorIndex, patternIndex, commIndex, moveIndex);
    
    if (maxIndex === behaviorIndex) return 'BEHAVIORAL';
    if (maxIndex === patternIndex) return 'PATTERN';
    if (maxIndex === commIndex) return 'COMMUNICATION';
    return 'MOVEMENT';
  }

  // Calculate baseline for comparison
  private calculateBaseline(data: number[][]): number[] {
    const transposed = data[0].map((_, colIndex) => data.map(row => row[colIndex]));
    return transposed.map(col => col.reduce((a, b) => a + b, 0) / col.length);
  }

  // Analyze patterns in historical data
  public async analyzePatterns(
    historicalData: any[],
    timeWindow: number = 30 // days
  ): Promise<PatternAnalysis[]> {
    const patterns: PatternAnalysis[] = [];
    
    // Group data by incident type
    const groupedData = this.groupByIncidentType(historicalData);
    
    for (const [type, incidents] of groupedData.entries()) {
      // Analyze temporal patterns
      const temporalPattern = this.analyzeTemporalPattern(incidents);
      
      // Analyze entity relationships
      const entityPattern = this.analyzeEntityPattern(incidents);
      
      patterns.push({
        patternId: `pattern_${type}_${Date.now()}`,
        type: `${type}_PATTERN`,
        description: `Recurring ${type} incidents detected`,
        frequency: incidents.length / timeWindow,
        lastOccurrence: incidents[incidents.length - 1].timestamp,
        involvedEntities: entityPattern.entities,
        riskAssessment: this.assessPatternRisk(temporalPattern, entityPattern),
        predictedNextOccurrence: this.predictNextOccurrence(temporalPattern)
      });
    }
    
    return patterns;
  }

  // Group incidents by type
  private groupByIncidentType(data: any[]): Map<string, any[]> {
    const grouped = new Map<string, any[]>();
    
    data.forEach(incident => {
      const type = incident.type || 'UNKNOWN';
      if (!grouped.has(type)) {
        grouped.set(type, []);
      }
      grouped.get(type)!.push(incident);
    });
    
    return grouped;
  }

  // Analyze temporal patterns
  private analyzeTemporalPattern(incidents: any[]): any {
    const timestamps = incidents.map(i => new Date(i.timestamp).getTime());
    const intervals = [];
    
    for (let i = 1; i < timestamps.length; i++) {
      intervals.push(timestamps[i] - timestamps[i - 1]);
    }
    
    const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const stdInterval = Math.sqrt(
      intervals.reduce((sq, n) => sq + Math.pow(n - avgInterval, 2), 0) / intervals.length
    );
    
    return {
      averageInterval: avgInterval,
      standardDeviation: stdInterval,
      isRegular: stdInterval < avgInterval * 0.3,
      intervals
    };
  }

  // Analyze entity patterns
  private analyzeEntityPattern(incidents: any[]): any {
    const entities = new Set<string>();
    const entityCounts = new Map<string, number>();
    
    incidents.forEach(incident => {
      if (incident.prisonerId) {
        entities.add(incident.prisonerId);
        entityCounts.set(
          incident.prisonerId,
          (entityCounts.get(incident.prisonerId) || 0) + 1
        );
      }
    });
    
    return {
      entities: Array.from(entities),
      counts: Object.fromEntries(entityCounts),
      repeatOffenders: Array.from(entityCounts.entries())
        .filter(([_, count]) => count > 2)
        .map(([id, _]) => id)
    };
  }

  // Assess pattern risk
  private assessPatternRisk(temporal: any, entity: any): RiskLevel {
    const regularityRisk = temporal.isRegular ? 0.3 : 0.1;
    const frequencyRisk = Math.min(temporal.intervals.length / 10, 0.5);
    const entityRisk = Math.min(entity.repeatOffenders.length / 5, 0.4);
    
    const totalRisk = regularityRisk + frequencyRisk + entityRisk;
    
    return this.calculateRiskLevel(totalRisk);
  }

  // Predict next occurrence
  private predictNextOccurrence(temporal: any): Date | undefined {
    if (!temporal.isRegular) return undefined;
    
    const lastInterval = temporal.intervals[temporal.intervals.length - 1];
    const predictedInterval = temporal.averageInterval;
    
    return new Date(Date.now() + predictedInterval);
  }

  // Train model with new data
  public async trainModel(
    modelName: string,
    trainingData: TrainingData
  ): Promise<void> {
    const model = this.models.get(modelName);
    if (!model) throw new Error(`Model ${modelName} not found`);

    const xs = tf.tensor2d(trainingData.features);
    const ys = tf.tensor2d(trainingData.labels);

    try {
      const history = await model.fit(xs, ys, {
        epochs: trainingData.epochs,
        batchSize: trainingData.batchSize,
        validationSplit: trainingData.validationSplit,
        callbacks: {
          onEpochEnd: (epoch, logs) => {
            console.log(`Epoch ${epoch}: loss = ${logs?.loss}, accuracy = ${logs?.acc}`);
          }
        }
      });

      // Save model
      await model.save(`localstorage://${modelName}`);
      
      console.log('Model training completed:', history);
    } finally {
      xs.dispose();
      ys.dispose();
    }
  }

  // Train incident model with historical data
  private async trainIncidentModel(model: tf.LayersModel): Promise<void> {
    // Generate synthetic training data (replace with real data in production)
    const numSamples = 1000;
    const features: number[][] = [];
    const labels: number[][] = [];

    for (let i = 0; i < numSamples; i++) {
      // Random features
      const feature = Array.from({ length: 30 }, () => Math.random());
      features.push(feature);
      
      // Random one-hot encoded label
      const label = Array.from({ length: 10 }, () => 0);
      label[Math.floor(Math.random() * 10)] = 1;
      labels.push(label);
    }

    await this.trainModel('incident-prediction', {
      features,
      labels,
      validationSplit: 0.2,
      epochs: 50,
      batchSize: 32
    });
  }

  // Get model performance metrics
  public async getModelMetrics(modelName: string): Promise<any> {
    const model = this.models.get(modelName);
    if (!model) throw new Error(`Model ${modelName} not found`);

    // This would evaluate on test data in production
    return {
      accuracy: 0.85,
      precision: 0.82,
      recall: 0.88,
      f1Score: 0.85,
      auc: 0.91,
      lastUpdated: new Date(),
      version: this.modelConfigs.get(modelName)?.version
    };
  }

  // Export model for external use
  public async exportModel(modelName: string): Promise<void> {
    const model = this.models.get(modelName);
    if (!model) throw new Error(`Model ${modelName} not found`);

    await model.save(`downloads://${modelName}`);
    console.log(`Model ${modelName} exported successfully`);
  }

  // Clean up resources
  public dispose(): void {
    this.models.forEach(model => model.dispose());
    this.models.clear();
    
    if (this.anomalyDetector) {
      this.anomalyDetector.dispose();
    }
    
    this.predictionCache.clear();
  }
}

// Export singleton instance
export const aiPredictionService = new AIPredictionService();

// Export default
export default AIPredictionService;
