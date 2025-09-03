import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Progress } from './ui/progress';
import { ScrollArea } from './ui/scroll-area';
import { Slider } from './ui/slider';
import { Switch } from './ui/switch';
import { Textarea } from './ui/textarea';
import { 
  Brain, Camera, FileText, Activity, AlertTriangle, Shield,
  TrendingUp, Users, Clock, Settings, Play, Pause, RefreshCw,
  Zap, Eye, Cpu, Database, Network, BarChart3, Search,
  CheckCircle, XCircle, Info, ChevronRight, Download, Upload,
  Layers, Target, Gauge, Filter, Bell, Volume2, Mic,
  Video, Image, MessageSquare, Hash, GitBranch, Workflow,
  Sparkles, Bot, ScanLine, Radar, ShieldAlert, UserCheck,
  Package, Crosshair, MousePointer, Move, ZoomIn, AlertCircle,
  MapPin, Truck
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart as RechartsPieChart, Pie, Cell, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Radar as RechartsRadar,
  Treemap, ComposedChart
} from 'recharts';

interface Anomaly {
  id: string;
  type: 'behavioral' | 'visual' | 'audio' | 'pattern' | 'statistical' | 'network';
  severity: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
  timestamp: string;
  location: string;
  description: string;
  source: string;
  aiModel: string;
  status: 'new' | 'investigating' | 'resolved' | 'false-positive';
  relatedIncidents: string[];
  suggestedActions: string[];
  metadata?: any;
}

interface AIModel {
  id: string;
  name: string;
  type: 'vision' | 'nlp' | 'behavioral' | 'statistical' | 'ensemble';
  status: 'active' | 'training' | 'inactive' | 'error';
  accuracy: number;
  lastUpdated: string;
  processedToday: number;
  anomaliesDetected: number;
  falsePositiveRate: number;
  version: string;
  parameters: ModelParameters;
}

interface ModelParameters {
  threshold: number;
  sensitivity: number;
  windowSize: number;
  features: string[];
}

interface VideoFrame {
  id: string;
  timestamp: string;
  cameraId: string;
  anomalies: VisualAnomaly[];
  objects: DetectedObject[];
  confidence: number;
}

interface VisualAnomaly {
  type: 'motion' | 'object' | 'crowd' | 'posture' | 'interaction' | 'weapon';
  boundingBox: BoundingBox;
  confidence: number;
  description: string;
}

interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface DetectedObject {
  type: string;
  confidence: number;
  boundingBox: BoundingBox;
  trackingId?: string;
}

interface TextAnalysis {
  id: string;
  source: 'incident' | 'communication' | 'log' | 'report';
  text: string;
  sentiment: 'positive' | 'neutral' | 'negative' | 'hostile';
  threats: ThreatIndicator[];
  entities: Entity[];
  topics: string[];
  urgency: number;
  timestamp: string;
}

interface ThreatIndicator {
  type: 'violence' | 'escape' | 'contraband' | 'gang' | 'suicide' | 'riot';
  confidence: number;
  keywords: string[];
  context: string;
}

interface Entity {
  type: 'person' | 'location' | 'organization' | 'weapon' | 'drug';
  text: string;
  relevance: number;
}

interface BehavioralPattern {
  id: string;
  inmateId: string;
  type: 'routine' | 'deviation' | 'escalation' | 'isolation' | 'grouping';
  baseline: any;
  current: any;
  deviation: number;
  riskScore: number;
  timeline: TimelineEvent[];
}

interface TimelineEvent {
  timestamp: string;
  event: string;
  significance: number;
}

export function AdvancedAnomalyDetection() {
  const [selectedTab, setSelectedTab] = useState('dashboard');
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedAnomaly, setSelectedAnomaly] = useState<Anomaly | null>(null);
  const [autoMode, setAutoMode] = useState(true);
  const [sensitivityLevel, setSensitivityLevel] = useState([75]);
  const [selectedCamera, setSelectedCamera] = useState('all');
  const [selectedTimeRange, setSelectedTimeRange] = useState('24h');

  // Mock anomalies
  const anomalies: Anomaly[] = [
    {
      id: 'ANM001',
      type: 'visual',
      severity: 'high',
      confidence: 92,
      timestamp: '2024-01-15 14:23:45',
      location: 'Cell Block D - Corridor 3',
      description: 'Unusual crowd formation detected near restricted area',
      source: 'Camera D-03',
      aiModel: 'CrowdAnalyzer v2.1',
      status: 'investigating',
      relatedIncidents: ['INC-456', 'INC-457'],
      suggestedActions: [
        'Dispatch security to Cell Block D',
        'Review footage from adjacent cameras',
        'Check recent incident reports for context'
      ],
      metadata: {
        peopleCount: 8,
        formationType: 'circular',
        duration: '3 minutes',
        movementPattern: 'stationary'
      }
    },
    {
      id: 'ANM002',
      type: 'behavioral',
      severity: 'medium',
      confidence: 78,
      timestamp: '2024-01-15 13:45:20',
      location: 'Rec Yard',
      description: 'Significant deviation from normal movement patterns detected',
      source: 'Behavioral Analytics',
      aiModel: 'PatternRecognition v3.0',
      status: 'new',
      relatedIncidents: [],
      suggestedActions: [
        'Monitor subject for next 24 hours',
        'Review historical behavior patterns',
        'Check medical records for health issues'
      ],
      metadata: {
        inmateId: 'INM-234',
        deviationScore: 7.8,
        baselineActivity: 'social',
        currentActivity: 'isolated'
      }
    },
    {
      id: 'ANM003',
      type: 'audio',
      severity: 'critical',
      confidence: 95,
      timestamp: '2024-01-15 12:30:15',
      location: 'Cell Block B - Cell 42',
      description: 'Aggressive verbal altercation with threat indicators detected',
      source: 'Audio Sensor B-42',
      aiModel: 'AudioThreat v1.8',
      status: 'investigating',
      relatedIncidents: ['INC-455'],
      suggestedActions: [
        'Immediate response team deployment',
        'Isolate involved parties',
        'Prepare medical team standby'
      ],
      metadata: {
        voiceCount: 3,
        threatLevel: 9,
        keywords: ['fight', 'weapon', 'retaliation'],
        duration: '45 seconds'
      }
    },
    {
      id: 'ANM004',
      type: 'pattern',
      severity: 'low',
      confidence: 65,
      timestamp: '2024-01-15 11:00:00',
      location: 'Multiple Locations',
      description: 'Unusual communication pattern between specific inmates',
      source: 'Network Analysis',
      aiModel: 'CommPattern v2.5',
      status: 'resolved',
      relatedIncidents: [],
      suggestedActions: [
        'Continue monitoring',
        'Update watchlist',
        'Review gang affiliations'
      ],
      metadata: {
        inmates: ['INM-123', 'INM-456', 'INM-789'],
        messageCount: 15,
        timeSpan: '3 days',
        pattern: 'coordinated'
      }
    }
  ];

  // Mock AI models
  const aiModels: AIModel[] = [
    {
      id: 'MDL001',
      name: 'CrowdAnalyzer',
      type: 'vision',
      status: 'active',
      accuracy: 94.5,
      lastUpdated: '2024-01-14',
      processedToday: 15420,
      anomaliesDetected: 23,
      falsePositiveRate: 2.3,
      version: 'v2.1',
      parameters: {
        threshold: 0.85,
        sensitivity: 0.75,
        windowSize: 300,
        features: ['density', 'movement', 'formation', 'speed']
      }
    },
    {
      id: 'MDL002',
      name: 'ThreatNLP',
      type: 'nlp',
      status: 'active',
      accuracy: 91.2,
      lastUpdated: '2024-01-13',
      processedToday: 8934,
      anomaliesDetected: 15,
      falsePositiveRate: 3.8,
      version: 'v3.0',
      parameters: {
        threshold: 0.80,
        sensitivity: 0.70,
        windowSize: 100,
        features: ['sentiment', 'entities', 'keywords', 'context']
      }
    },
    {
      id: 'MDL003',
      name: 'BehaviorNet',
      type: 'behavioral',
      status: 'training',
      accuracy: 88.7,
      lastUpdated: '2024-01-15',
      processedToday: 5621,
      anomaliesDetected: 8,
      falsePositiveRate: 5.2,
      version: 'v1.9-beta',
      parameters: {
        threshold: 0.75,
        sensitivity: 0.80,
        windowSize: 1440,
        features: ['location', 'interaction', 'routine', 'health']
      }
    },
    {
      id: 'MDL004',
      name: 'WeaponDetect',
      type: 'vision',
      status: 'active',
      accuracy: 97.3,
      lastUpdated: '2024-01-15',
      processedToday: 12450,
      anomaliesDetected: 2,
      falsePositiveRate: 0.8,
      version: 'v4.2',
      parameters: {
        threshold: 0.95,
        sensitivity: 0.90,
        windowSize: 60,
        features: ['shape', 'material', 'concealment', 'motion']
      }
    }
  ];

  // Analytics data
  const anomalyTrends = [
    { time: '00:00', visual: 2, behavioral: 1, audio: 0, pattern: 1 },
    { time: '04:00', visual: 1, behavioral: 0, audio: 0, pattern: 0 },
    { time: '08:00', visual: 5, behavioral: 3, audio: 2, pattern: 2 },
    { time: '12:00', visual: 8, behavioral: 4, audio: 3, pattern: 3 },
    { time: '16:00', visual: 6, behavioral: 5, audio: 2, pattern: 4 },
    { time: '20:00', visual: 4, behavioral: 2, audio: 1, pattern: 2 }
  ];

  const modelPerformance = [
    { model: 'Vision', accuracy: 94.5, precision: 92.3, recall: 95.8, f1Score: 94.0 },
    { model: 'NLP', accuracy: 91.2, precision: 89.5, recall: 92.1, f1Score: 90.8 },
    { model: 'Behavioral', accuracy: 88.7, precision: 86.4, recall: 90.2, f1Score: 88.3 },
    { model: 'Statistical', accuracy: 85.3, precision: 83.7, recall: 86.9, f1Score: 85.3 }
  ];

  const severityDistribution = [
    { severity: 'Low', count: 45, percentage: 35 },
    { severity: 'Medium', count: 38, percentage: 30 },
    { severity: 'High', count: 32, percentage: 25 },
    { severity: 'Critical', count: 13, percentage: 10 }
  ];

  const locationHeatmap = [
    { location: 'Cell Block A', anomalies: 12, risk: 3.2 },
    { location: 'Cell Block B', anomalies: 18, risk: 4.5 },
    { location: 'Cell Block C', anomalies: 8, risk: 2.1 },
    { location: 'Cell Block D', anomalies: 25, risk: 6.3 },
    { location: 'Rec Yard', anomalies: 15, risk: 3.8 },
    { location: 'Cafeteria', anomalies: 20, risk: 5.0 },
    { location: 'Medical', anomalies: 5, risk: 1.3 },
    { location: 'Workshop', anomalies: 10, risk: 2.5 }
  ];

  const threatMatrix = {
    violence: { current: 6.5, baseline: 4.0, trend: 'increasing' },
    escape: { current: 2.3, baseline: 2.0, trend: 'stable' },
    contraband: { current: 4.8, baseline: 3.5, trend: 'increasing' },
    gang: { current: 5.2, baseline: 5.0, trend: 'stable' },
    medical: { current: 1.8, baseline: 2.0, trend: 'decreasing' },
    riot: { current: 3.1, baseline: 2.5, trend: 'increasing' }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'critical': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'training': return 'text-blue-600 bg-blue-100';
      case 'inactive': return 'text-gray-600 bg-gray-100';
      case 'error': return 'text-red-600 bg-red-100';
      case 'new': return 'text-purple-600 bg-purple-100';
      case 'investigating': return 'text-yellow-600 bg-yellow-100';
      case 'resolved': return 'text-green-600 bg-green-100';
      case 'false-positive': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  const handleProcessFrame = () => {
    setIsProcessing(true);
    setTimeout(() => setIsProcessing(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium mb-2">Advanced Anomaly Detection</h1>
          <p className="text-muted-foreground">AI-powered security monitoring with computer vision and NLP</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1">
            <Activity className="h-3 w-3" />
            {isProcessing ? 'Processing...' : 'Live Analysis'}
          </Badge>
          <div className="flex items-center gap-2 px-3 py-1 border rounded-lg">
            <Label htmlFor="auto-mode" className="text-sm">Auto Mode</Label>
            <Switch
              id="auto-mode"
              checked={autoMode}
              onCheckedChange={setAutoMode}
            />
          </div>
          <Button variant="outline" size="sm" onClick={handleProcessFrame}>
            <RefreshCw className="h-4 w-4 mr-1" />
            Refresh
          </Button>
          <Button size="sm">
            <Settings className="h-4 w-4 mr-1" />
            Configure
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Brain className="h-5 w-5 text-purple-600" />
              <Badge variant="outline" className="text-xs">AI Models</Badge>
            </div>
            <p className="text-2xl font-bold">4/5</p>
            <p className="text-xs text-muted-foreground">Models Active</p>
            <Progress value={80} className="mt-2 h-1" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <Badge variant="outline" className="text-xs">24h</Badge>
            </div>
            <p className="text-2xl font-bold">128</p>
            <p className="text-xs text-muted-foreground">Anomalies Detected</p>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="h-3 w-3 text-red-600" />
              <span className="text-xs text-red-600">+23% from yesterday</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Eye className="h-5 w-5 text-blue-600" />
              <Badge variant="outline" className="text-xs">Vision</Badge>
            </div>
            <p className="text-2xl font-bold">42.3K</p>
            <p className="text-xs text-muted-foreground">Frames Analyzed</p>
            <div className="flex items-center gap-1 mt-2">
              <Zap className="h-3 w-3 text-green-600" />
              <span className="text-xs text-green-600">60 FPS</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <MessageSquare className="h-5 w-5 text-green-600" />
              <Badge variant="outline" className="text-xs">NLP</Badge>
            </div>
            <p className="text-2xl font-bold">8.9K</p>
            <p className="text-xs text-muted-foreground">Texts Processed</p>
            <div className="flex items-center gap-1 mt-2">
              <Hash className="h-3 w-3 text-blue-600" />
              <span className="text-xs text-blue-600">15 threats</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Target className="h-5 w-5 text-orange-600" />
              <Badge variant="outline" className="text-xs">Accuracy</Badge>
            </div>
            <p className="text-2xl font-bold">92.4%</p>
            <p className="text-xs text-muted-foreground">Detection Rate</p>
            <div className="flex items-center gap-1 mt-2">
              <CheckCircle className="h-3 w-3 text-green-600" />
              <span className="text-xs text-green-600">2.8% false +ve</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <ShieldAlert className="h-5 w-5 text-red-600" />
              <Badge variant="outline" className="text-xs">Critical</Badge>
            </div>
            <p className="text-2xl font-bold">3</p>
            <p className="text-xs text-muted-foreground">Active Threats</p>
            <div className="flex items-center gap-1 mt-2">
              <Bell className="h-3 w-3 text-red-600 animate-pulse" />
              <span className="text-xs text-red-600">Immediate action</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="vision">Computer Vision</TabsTrigger>
          <TabsTrigger value="nlp">Text Analysis</TabsTrigger>
          <TabsTrigger value="behavioral">Behavioral</TabsTrigger>
          <TabsTrigger value="anomalies">Anomalies</TabsTrigger>
          <TabsTrigger value="models">AI Models</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          {/* Threat Matrix */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Real-Time Threat Assessment</CardTitle>
                <Badge variant="outline" className="gap-1">
                  <Activity className="h-3 w-3" />
                  Live
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {Object.entries(threatMatrix).map(([threat, data]) => (
                  <div key={threat} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium capitalize">{threat}</span>
                      {data.trend === 'increasing' && <TrendingUp className="h-3 w-3 text-red-600" />}
                      {data.trend === 'decreasing' && <TrendingUp className="h-3 w-3 text-green-600 rotate-180" />}
                    </div>
                    <div className="relative">
                      <Progress 
                        value={(data.current / 10) * 100} 
                        className={`h-2 ${data.current > data.baseline ? 'bg-red-100' : ''}`}
                      />
                      <div 
                        className="absolute top-0 h-2 w-0.5 bg-gray-400"
                        style={{ left: `${(data.baseline / 10) * 100}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{data.current.toFixed(1)}</span>
                      <span>/{data.baseline.toFixed(1)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Live Anomaly Feed */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Live Anomaly Detection</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96">
                  <div className="space-y-3">
                    {anomalies.map((anomaly) => (
                      <div 
                        key={anomaly.id} 
                        className="p-3 border rounded-lg cursor-pointer hover:bg-muted transition-colors"
                        onClick={() => setSelectedAnomaly(anomaly)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Badge className={getSeverityColor(anomaly.severity)}>
                                {anomaly.severity}
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                {anomaly.confidence}% confidence
                              </Badge>
                              <Badge className={getStatusColor(anomaly.status)}>
                                {anomaly.status}
                              </Badge>
                            </div>
                            <p className="text-sm font-medium">{anomaly.description}</p>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {anomaly.timestamp}
                              </span>
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {anomaly.location}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-xs">
                              <Brain className="h-3 w-3" />
                              <span>{anomaly.aiModel}</span>
                            </div>
                          </div>
                          {anomaly.type === 'visual' && <Camera className="h-4 w-4 text-blue-600" />}
                          {anomaly.type === 'audio' && <Volume2 className="h-4 w-4 text-green-600" />}
                          {anomaly.type === 'behavioral' && <Users className="h-4 w-4 text-purple-600" />}
                          {anomaly.type === 'pattern' && <GitBranch className="h-4 w-4 text-orange-600" />}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Location Heatmap */}
            <Card>
              <CardHeader>
                <CardTitle>Anomaly Heatmap</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                  <Treemap
                    data={locationHeatmap.map(loc => ({
                      name: loc.location,
                      size: loc.anomalies,
                      risk: loc.risk
                    }))}
                    dataKey="size"
                    aspectRatio={4/3}
                    stroke="#fff"
                    fill="#8884d8"
                    content={({ x, y, width, height, name, size, risk }: any) => (
                      <g>
                        <rect
                          x={x}
                          y={y}
                          width={width}
                          height={height}
                          style={{
                            fill: risk > 5 ? '#ef4444' : risk > 3 ? '#f59e0b' : '#10b981',
                            stroke: '#fff',
                            strokeWidth: 2,
                            strokeOpacity: 1,
                          }}
                        />
                        {width > 50 && height > 30 && (
                          <>
                            <text
                              x={x + width / 2}
                              y={y + height / 2 - 7}
                              textAnchor="middle"
                              fill="#fff"
                              fontSize={12}
                            >
                              {name}
                            </text>
                            <text
                              x={x + width / 2}
                              y={y + height / 2 + 7}
                              textAnchor="middle"
                              fill="#fff"
                              fontSize={10}
                            >
                              {size} anomalies
                            </text>
                          </>
                        )}
                      </g>
                    )}
                  />
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Anomaly Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>24-Hour Anomaly Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={anomalyTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Area type="monotone" dataKey="visual" stackId="1" stroke="#3b82f6" fill="#3b82f6" />
                  <Area type="monotone" dataKey="behavioral" stackId="1" stroke="#8b5cf6" fill="#8b5cf6" />
                  <Area type="monotone" dataKey="audio" stackId="1" stroke="#10b981" fill="#10b981" />
                  <Area type="monotone" dataKey="pattern" stackId="1" stroke="#f59e0b" fill="#f59e0b" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="vision" className="space-y-6">
          {/* Computer Vision Analysis */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Live Video Analysis</CardTitle>
                <div className="flex items-center gap-2">
                  <Select value={selectedCamera} onValueChange={setSelectedCamera}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Cameras</SelectItem>
                      <SelectItem value="cellblock-a">Cell Block A</SelectItem>
                      <SelectItem value="cellblock-b">Cell Block B</SelectItem>
                      <SelectItem value="yard">Recreation Yard</SelectItem>
                      <SelectItem value="cafeteria">Cafeteria</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button size="sm" variant={isProcessing ? "secondary" : "default"}>
                    {isProcessing ? (
                      <>
                        <Pause className="h-4 w-4 mr-1" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-1" />
                        Start
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Video Feed */}
                <div className="space-y-4">
                  <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
                    <div className="absolute inset-0 flex items-center justify-center text-white">
                      <Video className="h-12 w-12 opacity-50" />
                    </div>
                    
                    {/* Mock bounding boxes */}
                    <div className="absolute top-20 left-32 w-24 h-32 border-2 border-red-500">
                      <span className="absolute -top-6 left-0 text-xs text-red-500 bg-black px-1">
                        Person - 94%
                      </span>
                    </div>
                    <div className="absolute bottom-20 right-20 w-20 h-20 border-2 border-yellow-500">
                      <span className="absolute -top-6 left-0 text-xs text-yellow-500 bg-black px-1">
                        Object - 78%
                      </span>
                    </div>
                    
                    {/* Processing indicator */}
                    {isProcessing && (
                      <div className="absolute top-2 right-2 flex items-center gap-2 bg-black/50 px-2 py-1 rounded">
                        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                        <span className="text-xs text-white">Processing</span>
                      </div>
                    )}
                    
                    {/* Camera info */}
                    <div className="absolute bottom-2 left-2 bg-black/50 px-2 py-1 rounded">
                      <p className="text-xs text-white">Camera: Cell Block D-03</p>
                      <p className="text-xs text-white">FPS: 60 | Res: 1920x1080</p>
                    </div>
                  </div>
                  
                  {/* Detection Controls */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Detection Sensitivity</Label>
                      <span className="text-sm text-muted-foreground">{sensitivityLevel[0]}%</span>
                    </div>
                    <Slider
                      value={sensitivityLevel}
                      onValueChange={setSensitivityLevel}
                      min={0}
                      max={100}
                      step={5}
                    />
                    
                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex items-center gap-2">
                        <Switch id="motion" defaultChecked />
                        <Label htmlFor="motion" className="text-sm">Motion Detection</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch id="face" defaultChecked />
                        <Label htmlFor="face" className="text-sm">Face Recognition</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch id="weapon" defaultChecked />
                        <Label htmlFor="weapon" className="text-sm">Weapon Detection</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch id="crowd" defaultChecked />
                        <Label htmlFor="crowd" className="text-sm">Crowd Analysis</Label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Detection Results */}
                <div className="space-y-4">
                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium mb-3">Current Detections</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-2 bg-muted rounded">
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          <span className="text-sm">8 People Detected</span>
                        </div>
                        <Badge variant="outline">Normal</Badge>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-red-50 rounded">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-red-600" />
                          <span className="text-sm">Crowd Formation</span>
                        </div>
                        <Badge className="bg-red-100 text-red-600">Alert</Badge>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-muted rounded">
                        <div className="flex items-center gap-2">
                          <Move className="h-4 w-4" />
                          <span className="text-sm">Normal Movement</span>
                        </div>
                        <Badge variant="outline">OK</Badge>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-yellow-50 rounded">
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4 text-yellow-600" />
                          <span className="text-sm">Unidentified Object</span>
                        </div>
                        <Badge className="bg-yellow-100 text-yellow-600">Check</Badge>
                      </div>
                    </div>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium mb-3">Frame Analysis</h4>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Processing Speed</span>
                          <span>60 FPS</span>
                        </div>
                        <Progress value={100} className="h-2" />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>GPU Utilization</span>
                          <span>78%</span>
                        </div>
                        <Progress value={78} className="h-2" />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Model Confidence</span>
                          <span>92%</span>
                        </div>
                        <Progress value={92} className="h-2" />
                      </div>
                    </div>
                  </div>

                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertTitle>AI Insight</AlertTitle>
                    <AlertDescription>
                      Unusual crowd density detected in corridor. Pattern matches pre-incident 
                      behavior with 87% confidence. Recommend increased monitoring.
                    </AlertDescription>
                  </Alert>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Object Tracking */}
          <Card>
            <CardHeader>
              <CardTitle>Object Tracking & Classification</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="border rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">People</span>
                    <Users className="h-4 w-4 text-blue-600" />
                  </div>
                  <p className="text-2xl font-bold">142</p>
                  <p className="text-xs text-muted-foreground">Currently tracked</p>
                </div>
                <div className="border rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Vehicles</span>
                    <Truck className="h-4 w-4 text-green-600" />
                  </div>
                  <p className="text-2xl font-bold">8</p>
                  <p className="text-xs text-muted-foreground">In compound</p>
                </div>
                <div className="border rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Objects</span>
                    <Package className="h-4 w-4 text-orange-600" />
                  </div>
                  <p className="text-2xl font-bold">23</p>
                  <p className="text-xs text-muted-foreground">Unidentified</p>
                </div>
                <div className="border rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Alerts</span>
                    <AlertCircle className="h-4 w-4 text-red-600" />
                  </div>
                  <p className="text-2xl font-bold">3</p>
                  <p className="text-xs text-muted-foreground">Active warnings</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="nlp" className="space-y-6">
          {/* Text Analysis Dashboard */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Natural Language Processing</CardTitle>
                <Button size="sm">
                  <Upload className="h-4 w-4 mr-1" />
                  Import Text
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Text Input */}
                <div className="space-y-4">
                  <div>
                    <Label>Text Analysis Input</Label>
                    <Textarea
                      placeholder="Enter or paste text for analysis..."
                      className="mt-2 h-32"
                    />
                  </div>
                  
                  <div className="flex gap-2">
                    <Select defaultValue="incident">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="incident">Incident Report</SelectItem>
                        <SelectItem value="communication">Communication</SelectItem>
                        <SelectItem value="log">Activity Log</SelectItem>
                        <SelectItem value="social">Social Media</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button className="flex-1">
                      <Search className="h-4 w-4 mr-1" />
                      Analyze
                    </Button>
                  </div>

                  {/* Recent Analyses */}
                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium mb-3">Recent Text Analyses</h4>
                    <div className="space-y-2">
                      <div className="p-2 bg-red-50 rounded">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium">Incident Report #456</span>
                          <Badge className="bg-red-100 text-red-600">Hostile</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Threat indicators: violence (92%), retaliation (78%)
                        </p>
                      </div>
                      <div className="p-2 bg-yellow-50 rounded">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium">Phone Call Transcript</span>
                          <Badge className="bg-yellow-100 text-yellow-600">Suspicious</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Keywords: contraband, delivery, tomorrow
                        </p>
                      </div>
                      <div className="p-2 bg-muted rounded">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium">Email Communication</span>
                          <Badge variant="outline">Neutral</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          No threats detected
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Analysis Results */}
                <div className="space-y-4">
                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium mb-3">Sentiment Analysis</h4>
                    <ResponsiveContainer width="100%" height={150}>
                      <RechartsPieChart>
                        <Pie
                          data={[
                            { name: 'Positive', value: 15 },
                            { name: 'Neutral', value: 45 },
                            { name: 'Negative', value: 30 },
                            { name: 'Hostile', value: 10 }
                          ]}
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={60}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {[0, 1, 2, 3].map((index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium mb-3">Threat Indicators</h4>
                    <div className="space-y-2">
                      {['Violence', 'Escape', 'Contraband', 'Gang Activity', 'Self-Harm'].map((threat) => (
                        <div key={threat} className="flex items-center justify-between">
                          <span className="text-sm">{threat}</span>
                          <div className="flex items-center gap-2">
                            <Progress value={Math.random() * 100} className="w-20 h-2" />
                            <span className="text-xs text-muted-foreground">
                              {Math.floor(Math.random() * 100)}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium mb-3">Entity Recognition</h4>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline">John Smith (Person)</Badge>
                      <Badge variant="outline">Cell Block D (Location)</Badge>
                      <Badge variant="outline">Kitchen Knife (Weapon)</Badge>
                      <Badge variant="outline">Gang X (Organization)</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Keyword Monitoring */}
          <Card>
            <CardHeader>
              <CardTitle>Keyword & Pattern Monitoring</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="border rounded-lg p-3">
                  <h4 className="text-sm font-medium mb-2">Trending Keywords (24h)</h4>
                  <div className="space-y-1">
                    {['fight', 'yard', 'guard', 'food', 'visit'].map((word, i) => (
                      <div key={word} className="flex items-center justify-between">
                        <span className="text-sm">{word}</span>
                        <Badge variant="outline" className="text-xs">
                          {230 - i * 40}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="border rounded-lg p-3">
                  <h4 className="text-sm font-medium mb-2">Threat Keywords</h4>
                  <div className="space-y-1">
                    {['weapon', 'escape', 'kill', 'drug', 'riot'].map((word) => (
                      <div key={word} className="flex items-center gap-2">
                        <AlertTriangle className="h-3 w-3 text-red-600" />
                        <span className="text-sm">{word}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="border rounded-lg p-3">
                  <h4 className="text-sm font-medium mb-2">Communication Patterns</h4>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Coded Messages</span>
                      <Badge className="bg-yellow-100 text-yellow-600">12</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Unusual Frequency</span>
                      <Badge className="bg-orange-100 text-orange-600">5</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">New Contacts</span>
                      <Badge variant="outline">8</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="behavioral" className="space-y-6">
          {/* Behavioral Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>Behavioral Pattern Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Pattern Detection */}
                <div className="space-y-4">
                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium mb-3">Deviation Detection</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <RadarChart data={[
                        { subject: 'Movement', baseline: 80, current: 65 },
                        { subject: 'Social', baseline: 70, current: 45 },
                        { subject: 'Eating', baseline: 85, current: 82 },
                        { subject: 'Sleep', baseline: 90, current: 70 },
                        { subject: 'Activity', baseline: 75, current: 55 },
                        { subject: 'Communication', baseline: 60, current: 85 }
                      ]}>
                        <PolarGrid />
                        <PolarAngleAxis dataKey="subject" />
                        <PolarRadiusAxis angle={90} domain={[0, 100]} />
                        <RechartsRadar name="Baseline" dataKey="baseline" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
                        <RechartsRadar name="Current" dataKey="current" stroke="#82ca9d" fill="#82ca9d" fillOpacity={0.3} />
                        <Legend />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium mb-3">Risk Indicators</h4>
                    <div className="space-y-3">
                      <Alert className="border-red-200 bg-red-50">
                        <AlertTriangle className="h-4 w-4 text-red-600" />
                        <AlertTitle className="text-red-900">High Risk</AlertTitle>
                        <AlertDescription className="text-red-700">
                          Subject showing signs of isolation and aggression. 
                          Pattern matches pre-incident behavior.
                        </AlertDescription>
                      </Alert>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="p-2 border rounded">
                          <p className="text-xs text-muted-foreground">Isolation Score</p>
                          <p className="text-lg font-bold">8.5/10</p>
                        </div>
                        <div className="p-2 border rounded">
                          <p className="text-xs text-muted-foreground">Aggression Level</p>
                          <p className="text-lg font-bold">7.2/10</p>
                        </div>
                        <div className="p-2 border rounded">
                          <p className="text-xs text-muted-foreground">Routine Change</p>
                          <p className="text-lg font-bold">65%</p>
                        </div>
                        <div className="p-2 border rounded">
                          <p className="text-xs text-muted-foreground">Group Dynamic</p>
                          <p className="text-lg font-bold">Unstable</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Individual Profiles */}
                <div className="space-y-4">
                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium mb-3">High-Risk Individuals</h4>
                    <div className="space-y-2">
                      {[
                        { id: 'INM-234', name: 'John Doe', risk: 8.5, status: 'Escalating' },
                        { id: 'INM-567', name: 'Jane Smith', risk: 7.2, status: 'Isolated' },
                        { id: 'INM-890', name: 'Bob Johnson', risk: 6.8, status: 'Agitated' },
                        { id: 'INM-123', name: 'Alice Brown', risk: 6.3, status: 'Volatile' }
                      ].map((inmate) => (
                        <div key={inmate.id} className="flex items-center justify-between p-2 bg-muted rounded">
                          <div>
                            <p className="text-sm font-medium">{inmate.name}</p>
                            <p className="text-xs text-muted-foreground">{inmate.id}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={inmate.risk > 7 ? "destructive" : "secondary"}>
                              Risk: {inmate.risk}
                            </Badge>
                            <Badge variant="outline">{inmate.status}</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium mb-3">Group Dynamics</h4>
                    <ResponsiveContainer width="100%" height={150}>
                      <BarChart data={[
                        { group: 'A', cohesion: 85, tension: 15 },
                        { group: 'B', cohesion: 60, tension: 40 },
                        { group: 'C', cohesion: 45, tension: 55 },
                        { group: 'D', cohesion: 70, tension: 30 }
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="group" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="cohesion" fill="#10b981" />
                        <Bar dataKey="tension" fill="#ef4444" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Predictive Insights */}
          <Card>
            <CardHeader>
              <CardTitle>Predictive Behavioral Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="border rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Target className="h-5 w-5 text-red-600" />
                    <h4 className="font-medium">Violence Prediction</h4>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Next 24h</span>
                      <span className="text-sm font-medium">32%</span>
                    </div>
                    <Progress value={32} className="h-2" />
                    <p className="text-xs text-muted-foreground">
                      Based on 145 behavioral indicators
                    </p>
                  </div>
                </div>

                <div className="border rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Users className="h-5 w-5 text-orange-600" />
                    <h4 className="font-medium">Gang Activity</h4>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Probability</span>
                      <span className="text-sm font-medium">58%</span>
                    </div>
                    <Progress value={58} className="h-2" />
                    <p className="text-xs text-muted-foreground">
                      Unusual grouping patterns detected
                    </p>
                  </div>
                </div>

                <div className="border rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <ShieldAlert className="h-5 w-5 text-yellow-600" />
                    <h4 className="font-medium">Escape Risk</h4>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Risk Level</span>
                      <span className="text-sm font-medium">12%</span>
                    </div>
                    <Progress value={12} className="h-2" />
                    <p className="text-xs text-muted-foreground">
                      Low risk - continue monitoring
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="anomalies" className="space-y-6">
          {/* Anomaly Management */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Anomaly Queue</CardTitle>
                <div className="flex items-center gap-2">
                  <Select defaultValue="all">
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="visual">Visual</SelectItem>
                      <SelectItem value="audio">Audio</SelectItem>
                      <SelectItem value="behavioral">Behavioral</SelectItem>
                      <SelectItem value="pattern">Pattern</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button size="sm" variant="outline">
                    <Filter className="h-4 w-4 mr-1" />
                    Filter
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {anomalies.map((anomaly) => (
                  <div key={anomaly.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{anomaly.id}</Badge>
                          <Badge className={getSeverityColor(anomaly.severity)}>
                            {anomaly.severity}
                          </Badge>
                          <Badge className={getStatusColor(anomaly.status)}>
                            {anomaly.status}
                          </Badge>
                          <Badge variant="outline">
                            {anomaly.confidence}% confidence
                          </Badge>
                        </div>

                        <p className="font-medium">{anomaly.description}</p>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Type</p>
                            <p className="font-medium capitalize">{anomaly.type}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Location</p>
                            <p className="font-medium">{anomaly.location}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Time</p>
                            <p className="font-medium">{anomaly.timestamp}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">AI Model</p>
                            <p className="font-medium">{anomaly.aiModel}</p>
                          </div>
                        </div>

                        {anomaly.suggestedActions.length > 0 && (
                          <div className="border-t pt-3">
                            <p className="text-sm font-medium mb-2">Suggested Actions:</p>
                            <div className="space-y-1">
                              {anomaly.suggestedActions.map((action, i) => (
                                <div key={i} className="flex items-center gap-2">
                                  <ChevronRight className="h-3 w-3 text-muted-foreground" />
                                  <span className="text-sm">{action}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {anomaly.relatedIncidents.length > 0 && (
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Related:</span>
                            {anomaly.relatedIncidents.map((incident) => (
                              <Badge key={incident} variant="outline" className="text-xs">
                                {incident}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-2 ml-4">
                        <Button size="sm" variant="outline">
                          <Eye className="h-4 w-4 mr-1" />
                          Review
                        </Button>
                        <Button size="sm" variant="outline">
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Resolve
                        </Button>
                        <Button size="sm" variant="outline">
                          <XCircle className="h-4 w-4 mr-1" />
                          Dismiss
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="models" className="space-y-6">
          {/* AI Model Management */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>AI Model Performance</CardTitle>
                <Button size="sm">
                  <Upload className="h-4 w-4 mr-1" />
                  Deploy Model
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {aiModels.map((model) => (
                  <div key={model.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className="font-medium">{model.name}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline">{model.version}</Badge>
                          <Badge className={getStatusColor(model.status)}>
                            {model.status}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {model.type === 'vision' && <Eye className="h-4 w-4" />}
                        {model.type === 'nlp' && <MessageSquare className="h-4 w-4" />}
                        {model.type === 'behavioral' && <Users className="h-4 w-4" />}
                        {model.type === 'statistical' && <BarChart3 className="h-4 w-4" />}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Accuracy</p>
                          <p className="font-medium">{model.accuracy}%</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">False Positive</p>
                          <p className="font-medium">{model.falsePositiveRate}%</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Processed Today</p>
                          <p className="font-medium">{model.processedToday.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Anomalies</p>
                          <p className="font-medium">{model.anomaliesDetected}</p>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Performance</span>
                          <span>{model.accuracy}%</span>
                        </div>
                        <Progress value={model.accuracy} className="h-2" />
                      </div>

                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" className="flex-1">
                          <Settings className="h-4 w-4 mr-1" />
                          Configure
                        </Button>
                        <Button size="sm" variant="outline" className="flex-1">
                          <Activity className="h-4 w-4 mr-1" />
                          Metrics
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Model Comparison */}
          <Card>
            <CardHeader>
              <CardTitle>Model Performance Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <ComposedChart data={modelPerformance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="model" />
                  <YAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar dataKey="accuracy" fill="#3b82f6" />
                  <Bar dataKey="precision" fill="#10b981" />
                  <Bar dataKey="recall" fill="#f59e0b" />
                  <Line type="monotone" dataKey="f1Score" stroke="#ef4444" strokeWidth={2} />
                </ComposedChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {/* Analytics Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Anomaly Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <RechartsPieChart>
                    <Pie
                      data={severityDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => `${entry.severity}: ${entry.percentage}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {severityDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Detection Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={anomalyTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Line type="monotone" dataKey="visual" stroke="#3b82f6" strokeWidth={2} />
                    <Line type="monotone" dataKey="behavioral" stroke="#8b5cf6" strokeWidth={2} />
                    <Line type="monotone" dataKey="audio" stroke="#10b981" strokeWidth={2} />
                    <Line type="monotone" dataKey="pattern" stroke="#f59e0b" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* System Metrics */}
          <Card>
            <CardHeader>
              <CardTitle>System Performance Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Processing Rate</span>
                    <Cpu className="h-4 w-4 text-blue-600" />
                  </div>
                  <p className="text-2xl font-bold">1.2M</p>
                  <p className="text-xs text-muted-foreground">Events/hour</p>
                  <Progress value={78} className="mt-2 h-1" />
                </div>

                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Response Time</span>
                    <Zap className="h-4 w-4 text-yellow-600" />
                  </div>
                  <p className="text-2xl font-bold">45ms</p>
                  <p className="text-xs text-muted-foreground">Avg latency</p>
                  <Progress value={95} className="mt-2 h-1" />
                </div>

                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Uptime</span>
                    <Activity className="h-4 w-4 text-green-600" />
                  </div>
                  <p className="text-2xl font-bold">99.98%</p>
                  <p className="text-xs text-muted-foreground">Last 30 days</p>
                  <Progress value={99.98} className="mt-2 h-1" />
                </div>

                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Storage Used</span>
                    <Database className="h-4 w-4 text-purple-600" />
                  </div>
                  <p className="text-2xl font-bold">2.4TB</p>
                  <p className="text-xs text-muted-foreground">Of 5TB</p>
                  <Progress value={48} className="mt-2 h-1" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
