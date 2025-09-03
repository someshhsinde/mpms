import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { Switch } from './ui/switch';
import { 
  Brain, TrendingUp, AlertTriangle, Shield, Users, Activity,
  BarChart3, LineChart, Target, Clock, Calendar, ChevronRight,
  AlertCircle, CheckCircle, XCircle, Info, Zap, Eye, RefreshCw,
  ArrowUp, ArrowDown, Minus, UserX, ShieldAlert, Heart, Scale,
  Building, DollarSign, BookOpen, Briefcase, Home, UserCheck
} from 'lucide-react';
import {
  LineChart as RechartsLineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
  ReferenceLine
} from 'recharts';

interface RiskFactor {
  id: string;
  category: string;
  name: string;
  score: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  impact: 'low' | 'medium' | 'high' | 'critical';
  probability: number;
  mitigation?: string;
}

interface Prediction {
  id: string;
  type: string;
  prediction: string;
  confidence: number;
  timeframe: string;
  factors: string[];
  recommendations: string[];
}

interface InmateRisk {
  id: string;
  name: string;
  riskScore: number;
  category: 'low' | 'medium' | 'high' | 'critical';
  factors: {
    violence: number;
    escape: number;
    selfHarm: number;
    gangAffiliation: number;
    substanceAbuse: number;
    mentalHealth: number;
  };
  predictedIncidents: number;
  lastAssessment: string;
}

interface Alert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  timestamp: string;
  actionRequired: boolean;
  department: string;
}

export function PredictiveAnalytics() {
  const [selectedTimeframe, setSelectedTimeframe] = useState('30days');
  const [selectedModel, setSelectedModel] = useState('all');
  const [autoUpdate, setAutoUpdate] = useState(true);
  const [confidenceThreshold, setConfidenceThreshold] = useState([75]);
  const [activeTab, setActiveTab] = useState('overview');

  // Mock data for predictions
  const incidentPrediction = [
    { day: 'Mon', predicted: 3.2, actual: 3, confidence: 92 },
    { day: 'Tue', predicted: 2.8, actual: 2, confidence: 88 },
    { day: 'Wed', predicted: 4.1, actual: 4, confidence: 95 },
    { day: 'Thu', predicted: 3.5, actual: 3, confidence: 90 },
    { day: 'Fri', predicted: 4.8, actual: null, confidence: 87 },
    { day: 'Sat', predicted: 5.2, actual: null, confidence: 85 },
    { day: 'Sun', predicted: 4.5, actual: null, confidence: 89 }
  ];

  const populationForecast = [
    { month: 'Jan', current: 1847, predicted: 1855, lower: 1840, upper: 1870 },
    { month: 'Feb', current: null, predicted: 1862, lower: 1845, upper: 1879 },
    { month: 'Mar', current: null, predicted: 1868, lower: 1850, upper: 1886 },
    { month: 'Apr', current: null, predicted: 1871, lower: 1852, upper: 1890 },
    { month: 'May', current: null, predicted: 1875, lower: 1855, upper: 1895 },
    { month: 'Jun', current: null, predicted: 1878, lower: 1858, upper: 1898 }
  ];

  const riskFactors: RiskFactor[] = [
    {
      id: '1',
      category: 'Security',
      name: 'Gang Activity',
      score: 78,
      trend: 'increasing',
      impact: 'high',
      probability: 0.65,
      mitigation: 'Increase surveillance in common areas, implement gang intervention programs'
    },
    {
      id: '2',
      category: 'Staffing',
      name: 'Staff Shortage',
      score: 72,
      trend: 'stable',
      impact: 'high',
      probability: 0.70,
      mitigation: 'Expedite hiring process, implement overtime incentives'
    },
    {
      id: '3',
      category: 'Infrastructure',
      name: 'Overcrowding',
      score: 85,
      trend: 'increasing',
      impact: 'critical',
      probability: 0.92,
      mitigation: 'Transfer eligible inmates, expedite parole reviews'
    },
    {
      id: '4',
      category: 'Health',
      name: 'Disease Outbreak',
      score: 45,
      trend: 'decreasing',
      impact: 'medium',
      probability: 0.30,
      mitigation: 'Maintain health protocols, increase medical screenings'
    },
    {
      id: '5',
      category: 'Operations',
      name: 'Contraband Flow',
      score: 68,
      trend: 'increasing',
      impact: 'high',
      probability: 0.58,
      mitigation: 'Enhanced searches, visitor screening upgrades'
    },
    {
      id: '6',
      category: 'Mental Health',
      name: 'Self-Harm Risk',
      score: 61,
      trend: 'stable',
      impact: 'high',
      probability: 0.45,
      mitigation: 'Increase mental health checks, suicide watch protocols'
    }
  ];

  const predictions: Prediction[] = [
    {
      id: '1',
      type: 'Incident',
      prediction: 'Increased violence risk in Cell Block D',
      confidence: 87,
      timeframe: 'Next 48 hours',
      factors: ['Gang tensions', 'Recent contraband seizure', 'Staff shortage'],
      recommendations: ['Increase patrols', 'Separate rival gang members', 'Deploy crisis team']
    },
    {
      id: '2',
      type: 'Staffing',
      prediction: 'Critical understaffing expected next weekend',
      confidence: 92,
      timeframe: '5 days',
      factors: ['Scheduled leave', 'Training requirements', 'Historical patterns'],
      recommendations: ['Approve overtime', 'Call reserve staff', 'Reschedule non-critical activities']
    },
    {
      id: '3',
      type: 'Capacity',
      prediction: 'Facility will reach maximum capacity',
      confidence: 95,
      timeframe: '2 weeks',
      factors: ['Court transfers', 'Slow release rate', 'New intake schedule'],
      recommendations: ['Expedite transfers', 'Review early release candidates', 'Prepare overflow protocols']
    },
    {
      id: '4',
      type: 'Medical',
      prediction: 'Flu outbreak likely in general population',
      confidence: 73,
      timeframe: '1 week',
      factors: ['Seasonal patterns', 'Recent cases', 'Vaccination rates'],
      recommendations: ['Increase medical screenings', 'Isolate symptomatic inmates', 'Stock medical supplies']
    }
  ];

  const highRiskInmates: InmateRisk[] = [
    {
      id: 'INM001',
      name: 'John Smith',
      riskScore: 89,
      category: 'critical',
      factors: {
        violence: 85,
        escape: 45,
        selfHarm: 30,
        gangAffiliation: 92,
        substanceAbuse: 65,
        mentalHealth: 40
      },
      predictedIncidents: 3,
      lastAssessment: '2 days ago'
    },
    {
      id: 'INM002',
      name: 'Michael Johnson',
      riskScore: 76,
      category: 'high',
      factors: {
        violence: 70,
        escape: 65,
        selfHarm: 55,
        gangAffiliation: 40,
        substanceAbuse: 80,
        mentalHealth: 75
      },
      predictedIncidents: 2,
      lastAssessment: '1 week ago'
    },
    {
      id: 'INM003',
      name: 'Robert Davis',
      riskScore: 72,
      category: 'high',
      factors: {
        violence: 60,
        escape: 80,
        selfHarm: 20,
        gangAffiliation: 55,
        substanceAbuse: 45,
        mentalHealth: 35
      },
      predictedIncidents: 2,
      lastAssessment: '3 days ago'
    }
  ];

  const aiAlerts: Alert[] = [
    {
      id: '1',
      type: 'critical',
      title: 'Potential Mass Disturbance Detected',
      description: 'AI analysis indicates 78% probability of coordinated disturbance in recreation area within 24 hours',
      timestamp: '10 minutes ago',
      actionRequired: true,
      department: 'Security'
    },
    {
      id: '2',
      type: 'warning',
      title: 'Unusual Movement Patterns Detected',
      description: 'CCTV analysis shows abnormal congregation patterns in Cell Block B',
      timestamp: '1 hour ago',
      actionRequired: true,
      department: 'Security'
    },
    {
      id: '3',
      type: 'warning',
      title: 'Medical Supply Shortage Predicted',
      description: 'Current consumption rate will deplete critical medications in 5 days',
      timestamp: '2 hours ago',
      actionRequired: true,
      department: 'Medical'
    },
    {
      id: '4',
      type: 'info',
      title: 'Staff Performance Optimization',
      description: 'AI suggests schedule adjustments could improve efficiency by 12%',
      timestamp: '3 hours ago',
      actionRequired: false,
      department: 'Operations'
    }
  ];

  // Behavioral pattern analysis
  const behaviorPatterns = [
    { attribute: 'Aggression', inmate: 75, average: 50 },
    { attribute: 'Compliance', inmate: 30, average: 70 },
    { attribute: 'Social', inmate: 45, average: 60 },
    { attribute: 'Activity', inmate: 80, average: 55 },
    { attribute: 'Stability', inmate: 25, average: 65 },
    { attribute: 'Program', inmate: 40, average: 45 }
  ];

  // Resource optimization data
  const resourceOptimization = [
    { resource: 'Staff', current: 85, optimal: 95, potential: 92 },
    { resource: 'Energy', current: 78, optimal: 65, potential: 70 },
    { resource: 'Food', current: 82, optimal: 75, potential: 77 },
    { resource: 'Medical', current: 90, optimal: 85, potential: 86 },
    { resource: 'Security', current: 75, optimal: 90, potential: 85 }
  ];

  // Recidivism prediction
  const recidivismData = [
    { risk: 'Very Low', count: 120, percentage: 15 },
    { risk: 'Low', count: 280, percentage: 35 },
    { risk: 'Medium', count: 240, percentage: 30 },
    { risk: 'High', count: 120, percentage: 15 },
    { risk: 'Very High', count: 40, percentage: 5 }
  ];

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

  const getRiskColor = (score: number) => {
    if (score >= 80) return 'text-red-600';
    if (score >= 60) return 'text-orange-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getRiskBadgeVariant = (category: string) => {
    switch (category) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'default';
    }
  };

  useEffect(() => {
    if (autoUpdate) {
      const interval = setInterval(() => {
        console.log('Updating predictions...');
        // Update predictions logic here
      }, 60000); // Update every minute
      return () => clearInterval(interval);
    }
  }, [autoUpdate]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium mb-2 flex items-center gap-2">
            <Brain className="h-6 w-6" />
            Predictive Analytics & Risk Assessment
          </h1>
          <p className="text-muted-foreground">AI-powered insights and predictive modeling</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="24hours">24 Hours</SelectItem>
              <SelectItem value="7days">7 Days</SelectItem>
              <SelectItem value="30days">30 Days</SelectItem>
              <SelectItem value="90days">90 Days</SelectItem>
              <SelectItem value="1year">1 Year</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center gap-2 px-3 py-1 border rounded-lg">
            <Switch
              checked={autoUpdate}
              onCheckedChange={setAutoUpdate}
              id="auto-update"
            />
            <Label htmlFor="auto-update" className="text-sm">Auto Update</Label>
          </div>
          <Button variant="outline" size="icon">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* AI Alerts */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {aiAlerts.map((alert) => (
          <Alert key={alert.id} className={alert.type === 'critical' ? 'border-red-600' : ''}>
            <div className="flex items-start gap-2">
              {alert.type === 'critical' ? (
                <AlertCircle className="h-4 w-4 text-red-600" />
              ) : alert.type === 'warning' ? (
                <AlertTriangle className="h-4 w-4 text-orange-600" />
              ) : (
                <Info className="h-4 w-4" />
              )}
              <div className="flex-1">
                <AlertTitle className="text-sm">{alert.title}</AlertTitle>
                <AlertDescription className="text-xs mt-1">
                  {alert.description}
                </AlertDescription>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-muted-foreground">{alert.timestamp}</span>
                  {alert.actionRequired && (
                    <Badge variant="outline" className="text-xs">Action Required</Badge>
                  )}
                </div>
              </div>
            </div>
          </Alert>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="risk">Risk Analysis</TabsTrigger>
          <TabsTrigger value="predictions">Predictions</TabsTrigger>
          <TabsTrigger value="inmates">Inmate Risk</TabsTrigger>
          <TabsTrigger value="optimization">Optimization</TabsTrigger>
          <TabsTrigger value="models">AI Models</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Prediction Accuracy Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Target className="h-5 w-5 text-blue-600" />
                  <Badge variant="outline">AI Model</Badge>
                </div>
                <p className="text-2xl font-bold">94.2%</p>
                <p className="text-xs text-muted-foreground">Prediction Accuracy</p>
                <Progress value={94.2} className="mt-2" />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Brain className="h-5 w-5 text-purple-600" />
                  <Badge variant="outline">Active</Badge>
                </div>
                <p className="text-2xl font-bold">12</p>
                <p className="text-xs text-muted-foreground">AI Models Running</p>
                <div className="flex items-center gap-1 mt-2">
                  <Zap className="h-3 w-3 text-green-600" />
                  <span className="text-xs text-green-600">All systems optimal</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <AlertTriangle className="h-5 w-5 text-orange-600" />
                  <Badge variant="secondary">High</Badge>
                </div>
                <p className="text-2xl font-bold">8</p>
                <p className="text-xs text-muted-foreground">High Risk Alerts</p>
                <div className="flex items-center gap-1 mt-2">
                  <TrendingUp className="h-3 w-3 text-orange-600" />
                  <span className="text-xs text-orange-600">+3 from yesterday</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Shield className="h-5 w-5 text-green-600" />
                  <Badge variant="outline">24/7</Badge>
                </div>
                <p className="text-2xl font-bold">156</p>
                <p className="text-xs text-muted-foreground">Incidents Prevented</p>
                <div className="flex items-center gap-1 mt-2">
                  <CheckCircle className="h-3 w-3 text-green-600" />
                  <span className="text-xs text-green-600">This month</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Incident Prediction Chart */}
          <Card>
            <CardHeader>
              <CardTitle>7-Day Incident Forecast</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={incidentPrediction}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="predicted" 
                    stroke="#8884d8" 
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name="Predicted"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="actual" 
                    stroke="#82ca9d" 
                    strokeWidth={2}
                    name="Actual"
                  />
                  <ReferenceLine y={4} stroke="red" strokeDasharray="3 3" label="Alert Threshold" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Population Forecast */}
            <Card>
              <CardHeader>
                <CardTitle>Population Forecast</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={populationForecast}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Area 
                      type="monotone" 
                      dataKey="upper" 
                      stackId="1"
                      stroke="#8884d8" 
                      fill="#8884d8"
                      fillOpacity={0.3}
                      name="Upper Bound"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="predicted" 
                      stackId="2"
                      stroke="#82ca9d" 
                      fill="#82ca9d"
                      fillOpacity={0.6}
                      name="Predicted"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="lower" 
                      stackId="1"
                      stroke="#8884d8" 
                      fill="#8884d8"
                      fillOpacity={0.3}
                      name="Lower Bound"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Recidivism Prediction */}
            <Card>
              <CardHeader>
                <CardTitle>Recidivism Risk Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={recidivismData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="risk" />
                    <YAxis />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="count" fill="#8884d8">
                      {recidivismData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={
                            entry.risk === 'Very High' ? '#ef4444' :
                            entry.risk === 'High' ? '#f97316' :
                            entry.risk === 'Medium' ? '#eab308' :
                            entry.risk === 'Low' ? '#84cc16' :
                            '#22c55e'
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="risk" className="space-y-6">
          {/* Risk Matrix */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Risk Assessment Matrix</CardTitle>
                <div className="flex items-center gap-2">
                  <Label className="text-sm">Confidence Threshold</Label>
                  <div className="w-32">
                    <Slider 
                      value={confidenceThreshold} 
                      onValueChange={setConfidenceThreshold}
                      max={100}
                      step={5}
                    />
                  </div>
                  <span className="text-sm font-medium">{confidenceThreshold}%</span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {riskFactors.map((factor) => (
                  <div key={factor.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className={`text-2xl font-bold ${getRiskColor(factor.score)}`}>
                          {factor.score}
                        </div>
                        <div>
                          <p className="font-medium">{factor.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline">{factor.category}</Badge>
                            <Badge variant={factor.impact === 'critical' ? 'destructive' : 
                                          factor.impact === 'high' ? 'destructive' : 
                                          factor.impact === 'medium' ? 'secondary' : 
                                          'outline'}>
                              {factor.impact} impact
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                              {(factor.probability * 100).toFixed(0)}% probability
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {factor.trend === 'increasing' ? (
                          <ArrowUp className="h-4 w-4 text-red-600" />
                        ) : factor.trend === 'decreasing' ? (
                          <ArrowDown className="h-4 w-4 text-green-600" />
                        ) : (
                          <Minus className="h-4 w-4 text-gray-600" />
                        )}
                        <span className="text-sm">{factor.trend}</span>
                      </div>
                    </div>
                    <Progress value={factor.score} className="h-2 mt-3" />
                    {factor.mitigation && (
                      <div className="mt-3 p-3 bg-muted rounded">
                        <p className="text-sm font-medium mb-1">Recommended Mitigation:</p>
                        <p className="text-sm text-muted-foreground">{factor.mitigation}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="predictions" className="space-y-6">
          {/* Active Predictions */}
          <Card>
            <CardHeader>
              <CardTitle>Active Predictions & Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {predictions.map((prediction) => (
                  <div key={prediction.id} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Badge>{prediction.type}</Badge>
                          <span className="text-sm text-muted-foreground">
                            {prediction.timeframe}
                          </span>
                        </div>
                        <p className="font-medium">{prediction.prediction}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold">{prediction.confidence}%</p>
                        <p className="text-xs text-muted-foreground">Confidence</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      <div>
                        <p className="text-sm font-medium mb-2">Contributing Factors:</p>
                        <ul className="space-y-1">
                          {prediction.factors.map((factor, idx) => (
                            <li key={idx} className="text-sm text-muted-foreground flex items-center gap-1">
                              <ChevronRight className="h-3 w-3" />
                              {factor}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-sm font-medium mb-2">Recommendations:</p>
                        <ul className="space-y-1">
                          {prediction.recommendations.map((rec, idx) => (
                            <li key={idx} className="text-sm text-muted-foreground flex items-center gap-1">
                              <CheckCircle className="h-3 w-3 text-green-600" />
                              {rec}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 mt-4">
                      <Button size="sm">Take Action</Button>
                      <Button size="sm" variant="outline">Dismiss</Button>
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4 mr-1" />
                        View Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inmates" className="space-y-6">
          {/* High Risk Inmates */}
          <Card>
            <CardHeader>
              <CardTitle>High Risk Inmate Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {highRiskInmates.map((inmate) => (
                  <div key={inmate.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-medium">{inmate.name}</p>
                        <p className="text-sm text-muted-foreground">ID: {inmate.id}</p>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-2">
                          <Badge variant={getRiskBadgeVariant(inmate.category)}>
                            {inmate.category.toUpperCase()}
                          </Badge>
                          <span className="text-2xl font-bold">{inmate.riskScore}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">Risk Score</p>
                      </div>
                    </div>
                    
                    {/* Risk Factor Breakdown */}
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mt-4">
                      {Object.entries(inmate.factors).map(([factor, score]) => (
                        <div key={factor} className="text-center">
                          <div className={`text-lg font-bold ${getRiskColor(score)}`}>
                            {score}
                          </div>
                          <p className="text-xs text-muted-foreground capitalize">
                            {factor.replace(/([A-Z])/g, ' $1').trim()}
                          </p>
                        </div>
                      ))}
                    </div>
                    
                    <div className="flex items-center justify-between mt-4 pt-3 border-t">
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-muted-foreground">
                          Predicted Incidents: <strong className="text-foreground">{inmate.predictedIncidents}</strong>
                        </span>
                        <span className="text-muted-foreground">
                          Last Assessment: <strong className="text-foreground">{inmate.lastAssessment}</strong>
                        </span>
                      </div>
                      <Button size="sm" variant="outline">
                        View Profile
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Behavioral Pattern Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>Behavioral Pattern Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={behaviorPatterns}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="attribute" />
                  <PolarRadiusAxis />
                  <Radar name="Selected Inmate" dataKey="inmate" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                  <Radar name="Population Average" dataKey="average" stroke="#82ca9d" fill="#82ca9d" fillOpacity={0.6} />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="optimization" className="space-y-6">
          {/* Resource Optimization */}
          <Card>
            <CardHeader>
              <CardTitle>Resource Optimization Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={resourceOptimization}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="resource" />
                  <YAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar dataKey="current" fill="#ef4444" name="Current Usage" />
                  <Bar dataKey="optimal" fill="#22c55e" name="Optimal Level" />
                  <Bar dataKey="potential" fill="#3b82f6" name="AI Optimized" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Optimization Recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Staff Scheduling Optimization</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Current Efficiency</span>
                    <span className="font-medium">78%</span>
                  </div>
                  <Progress value={78} />
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Optimized Efficiency</span>
                    <span className="font-medium text-green-600">92%</span>
                  </div>
                  <Progress value={92} className="bg-green-100" />
                  <Alert>
                    <Zap className="h-4 w-4" />
                    <AlertDescription className="text-sm">
                      AI optimization could save 14 hours of overtime per week
                    </AlertDescription>
                  </Alert>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Energy Usage Optimization</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Current Usage</span>
                    <span className="font-medium">$45,000/month</span>
                  </div>
                  <Progress value={100} />
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Optimized Usage</span>
                    <span className="font-medium text-green-600">$38,500/month</span>
                  </div>
                  <Progress value={85} className="bg-green-100" />
                  <Alert>
                    <DollarSign className="h-4 w-4" />
                    <AlertDescription className="text-sm">
                      Potential savings of $6,500/month with AI-optimized schedules
                    </AlertDescription>
                  </Alert>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="models" className="space-y-6">
          {/* AI Model Performance */}
          <Card>
            <CardHeader>
              <CardTitle>AI Model Performance Dashboard</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium">Incident Prediction Model</p>
                    <Badge variant="outline" className="text-green-600">Active</Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Accuracy</span>
                      <span>94.2%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Precision</span>
                      <span>92.8%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Recall</span>
                      <span>91.5%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Last Training</span>
                      <span>2 days ago</span>
                    </div>
                  </div>
                  <Button size="sm" className="w-full mt-3">Retrain Model</Button>
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium">Behavior Analysis Model</p>
                    <Badge variant="outline" className="text-green-600">Active</Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Accuracy</span>
                      <span>88.6%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Precision</span>
                      <span>87.2%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Recall</span>
                      <span>89.1%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Last Training</span>
                      <span>1 week ago</span>
                    </div>
                  </div>
                  <Button size="sm" className="w-full mt-3">Retrain Model</Button>
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium">Resource Optimization Model</p>
                    <Badge variant="outline" className="text-green-600">Active</Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Accuracy</span>
                      <span>91.3%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Precision</span>
                      <span>90.5%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Recall</span>
                      <span>92.0%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Last Training</span>
                      <span>3 days ago</span>
                    </div>
                  </div>
                  <Button size="sm" className="w-full mt-3">Retrain Model</Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Model Configuration */}
          <Card>
            <CardHeader>
              <CardTitle>Model Configuration</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label>Active Models</Label>
                  <Select value={selectedModel} onValueChange={setSelectedModel}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Models</SelectItem>
                      <SelectItem value="incident">Incident Prediction</SelectItem>
                      <SelectItem value="behavior">Behavior Analysis</SelectItem>
                      <SelectItem value="resource">Resource Optimization</SelectItem>
                      <SelectItem value="recidivism">Recidivism Prediction</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center justify-between p-3 border rounded">
                    <Label htmlFor="real-time">Real-time Processing</Label>
                    <Switch id="real-time" defaultChecked />
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded">
                    <Label htmlFor="auto-train">Auto-training</Label>
                    <Switch id="auto-train" defaultChecked />
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded">
                    <Label htmlFor="anomaly">Anomaly Detection</Label>
                    <Switch id="anomaly" defaultChecked />
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded">
                    <Label htmlFor="pattern">Pattern Recognition</Label>
                    <Switch id="pattern" defaultChecked />
                  </div>
                </div>

                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertTitle>Model Status</AlertTitle>
                  <AlertDescription>
                    All AI models are functioning optimally. Next scheduled maintenance: Sunday 2:00 AM
                  </AlertDescription>
                </Alert>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
