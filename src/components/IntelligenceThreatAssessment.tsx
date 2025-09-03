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
import { Textarea } from './ui/textarea';
import { Switch } from './ui/switch';
import { 
  Shield, AlertTriangle, Brain, Search, FileText, Users,
  TrendingUp, Clock, Settings, Activity, Target, Eye,
  Database, Network, BarChart3, PieChart, Map, Globe,
  Link, GitBranch, Share2, Layers, Package, Zap,
  AlertCircle, Info, ChevronRight, Download, Upload,
  Filter, Bell, Lock, Unlock, UserCheck, UserX,
  Flag, Crosshair, Radio, Wifi, Cloud, Server,
  ShieldAlert, ShieldCheck, ShieldOff, Fingerprint,
  MessageSquare, Phone, Mail, Calendar, Timer,
  BookOpen, FileSearch, Archive, Folder, Hash, MapPin
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart as RechartsPieChart, Pie, Cell, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Radar as RechartsRadar,
  Sankey, Treemap, ScatterChart, Scatter
} from 'recharts';

interface ThreatIntelligence {
  id: string;
  type: 'gang' | 'contraband' | 'escape' | 'violence' | 'external' | 'cyber';
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'monitoring' | 'mitigated' | 'resolved';
  source: string;
  dateIdentified: string;
  lastUpdated: string;
  confidence: number;
  description: string;
  affectedEntities: string[];
  indicators: string[];
  recommendations: string[];
  relatedIntel: string[];
}

interface InmateProfile {
  id: string;
  name: string;
  riskLevel: 'minimal' | 'low' | 'medium' | 'high' | 'maximum';
  gangAffiliation?: string;
  threatIndicators: ThreatIndicator[];
  associations: Association[];
  incidentHistory: number;
  communicationPatterns: CommunicationPattern[];
  behavioralFlags: string[];
  lastAssessment: string;
}

interface ThreatIndicator {
  type: string;
  severity: number;
  dateIdentified: string;
  source: string;
  status: 'active' | 'resolved';
}

interface Association {
  inmateId: string;
  name: string;
  type: 'known' | 'suspected' | 'confirmed';
  strength: 'weak' | 'moderate' | 'strong';
  nature: 'gang' | 'criminal' | 'personal' | 'business';
}

interface CommunicationPattern {
  type: 'phone' | 'visit' | 'mail' | 'digital';
  frequency: number;
  anomalies: number;
  lastAnalyzed: string;
  riskScore: number;
}

interface GangNetwork {
  id: string;
  name: string;
  members: number;
  threatLevel: 'low' | 'medium' | 'high' | 'critical';
  activities: string[];
  territories: string[];
  rivalries: string[];
  leadership: LeadershipNode[];
  recentActivity: Activity[];
}

interface LeadershipNode {
  inmateId: string;
  name: string;
  rank: string;
  influence: number;
  status: 'active' | 'isolated' | 'transferred';
}

interface Activity {
  id: string;
  type: string;
  date: string;
  location: string;
  participants: string[];
  outcome: string;
}

interface ExternalThreat {
  id: string;
  type: 'organized_crime' | 'terrorism' | 'cyber' | 'corruption' | 'other';
  source: string;
  targetEntities: string[];
  methodology: string[];
  probability: number;
  impact: number;
  mitigationStatus: 'unaddressed' | 'in_progress' | 'mitigated';
  intelligenceSource: string[];
}

export function IntelligenceThreatAssessment() {
  const [selectedTab, setSelectedTab] = useState('overview');
  const [selectedThreat, setSelectedThreat] = useState<ThreatIntelligence | null>(null);
  const [selectedTimeRange, setSelectedTimeRange] = useState('7d');
  const [analysisInProgress, setAnalysisInProgress] = useState(false);

  // Mock threat intelligence data
  const threats: ThreatIntelligence[] = [
    {
      id: 'THR001',
      type: 'gang',
      severity: 'high',
      status: 'active',
      source: 'Intelligence Analysis',
      dateIdentified: '2024-01-10',
      lastUpdated: '2024-01-15 14:00',
      confidence: 85,
      description: 'Increased gang coordination detected between Block C and Block D groups',
      affectedEntities: ['Cell Block C', 'Cell Block D', 'Recreation Yard'],
      indicators: [
        'Unusual communication patterns',
        'Synchronized movements during yard time',
        'Code words in phone calls'
      ],
      recommendations: [
        'Increase surveillance in affected areas',
        'Separate key members during activities',
        'Monitor communications closely'
      ],
      relatedIntel: ['THR003', 'THR007']
    },
    {
      id: 'THR002',
      type: 'contraband',
      severity: 'medium',
      status: 'monitoring',
      source: 'Staff Report + AI Analysis',
      dateIdentified: '2024-01-12',
      lastUpdated: '2024-01-15 10:30',
      confidence: 72,
      description: 'Suspected contraband smuggling operation via kitchen deliveries',
      affectedEntities: ['Kitchen', 'Loading Dock', 'Storage Area'],
      indicators: [
        'Irregular delivery schedules',
        'Unexplained inventory discrepancies',
        'Suspicious staff behavior patterns'
      ],
      recommendations: [
        'Enhanced search procedures for deliveries',
        'Rotate kitchen staff assignments',
        'Install additional cameras in loading area'
      ],
      relatedIntel: ['THR005']
    },
    {
      id: 'THR003',
      type: 'escape',
      severity: 'critical',
      status: 'active',
      source: 'Intercepted Communications',
      dateIdentified: '2024-01-14',
      lastUpdated: '2024-01-15 16:45',
      confidence: 78,
      description: 'Potential escape plan involving maintenance access tunnels',
      affectedEntities: ['Maintenance Area', 'Cell Block B', 'Perimeter'],
      indicators: [
        'Unauthorized access attempts to restricted areas',
        'Tool inventory discrepancies',
        'Suspicious inquiries about shift schedules'
      ],
      recommendations: [
        'Immediate security audit of maintenance areas',
        '24/7 monitoring of identified individuals',
        'Restrict maintenance access privileges'
      ],
      relatedIntel: ['THR001']
    },
    {
      id: 'THR004',
      type: 'cyber',
      severity: 'medium',
      status: 'mitigated',
      source: 'IT Security Team',
      dateIdentified: '2024-01-08',
      lastUpdated: '2024-01-14 09:00',
      confidence: 91,
      description: 'Attempted breach of inmate database from external IP addresses',
      affectedEntities: ['IT Systems', 'Inmate Records', 'Network Infrastructure'],
      indicators: [
        'Multiple failed login attempts',
        'SQL injection attempts detected',
        'Suspicious network traffic patterns'
      ],
      recommendations: [
        'Update firewall rules',
        'Implement additional authentication layers',
        'Conduct security awareness training'
      ],
      relatedIntel: []
    }
  ];

  // Mock inmate profiles
  const inmateProfiles: InmateProfile[] = [
    {
      id: 'INM001',
      name: 'John Smith',
      riskLevel: 'high',
      gangAffiliation: 'Block C Crew',
      threatIndicators: [
        { type: 'Violence', severity: 7, dateIdentified: '2024-01-05', source: 'Incident Report', status: 'active' },
        { type: 'Gang Leadership', severity: 8, dateIdentified: '2024-01-10', source: 'Intelligence', status: 'active' }
      ],
      associations: [
        { inmateId: 'INM045', name: 'Mike Johnson', type: 'confirmed', strength: 'strong', nature: 'gang' },
        { inmateId: 'INM078', name: 'Dave Wilson', type: 'suspected', strength: 'moderate', nature: 'criminal' }
      ],
      incidentHistory: 12,
      communicationPatterns: [
        { type: 'phone', frequency: 15, anomalies: 3, lastAnalyzed: '2024-01-15', riskScore: 7.5 },
        { type: 'visit', frequency: 4, anomalies: 1, lastAnalyzed: '2024-01-14', riskScore: 5.2 }
      ],
      behavioralFlags: ['Aggressive', 'Manipulative', 'Gang Leader'],
      lastAssessment: '2024-01-15'
    },
    {
      id: 'INM002',
      name: 'Robert Davis',
      riskLevel: 'medium',
      gangAffiliation: undefined,
      threatIndicators: [
        { type: 'Contraband', severity: 5, dateIdentified: '2024-01-08', source: 'Search', status: 'resolved' },
        { type: 'Association', severity: 4, dateIdentified: '2024-01-12', source: 'Surveillance', status: 'active' }
      ],
      associations: [
        { inmateId: 'INM001', name: 'John Smith', type: 'known', strength: 'weak', nature: 'personal' }
      ],
      incidentHistory: 3,
      communicationPatterns: [
        { type: 'phone', frequency: 8, anomalies: 0, lastAnalyzed: '2024-01-15', riskScore: 2.1 },
        { type: 'mail', frequency: 12, anomalies: 2, lastAnalyzed: '2024-01-13', riskScore: 3.8 }
      ],
      behavioralFlags: ['Isolated', 'Compliant'],
      lastAssessment: '2024-01-14'
    }
  ];

  // Mock gang networks
  const gangNetworks: GangNetwork[] = [
    {
      id: 'GANG001',
      name: 'Block C Crew',
      members: 24,
      threatLevel: 'high',
      activities: ['Drug trafficking', 'Extortion', 'Violence'],
      territories: ['Cell Block C', 'East Yard', 'Workshop B'],
      rivalries: ['North Side Gang', 'Block D Brotherhood'],
      leadership: [
        { inmateId: 'INM001', name: 'John Smith', rank: 'Leader', influence: 9, status: 'active' },
        { inmateId: 'INM045', name: 'Mike Johnson', rank: 'Lieutenant', influence: 7, status: 'active' }
      ],
      recentActivity: [
        {
          id: 'ACT001',
          type: 'Recruitment',
          date: '2024-01-14',
          location: 'Recreation Yard',
          participants: ['INM001', 'INM089'],
          outcome: 'New member recruited'
        }
      ]
    }
  ];

  // Analytics data
  const threatTrends = [
    { date: 'Jan 1', gang: 12, contraband: 8, violence: 15, escape: 2, cyber: 3 },
    { date: 'Jan 5', gang: 15, contraband: 10, violence: 12, escape: 1, cyber: 4 },
    { date: 'Jan 10', gang: 18, contraband: 7, violence: 14, escape: 3, cyber: 2 },
    { date: 'Jan 15', gang: 20, contraband: 9, violence: 11, escape: 4, cyber: 5 }
  ];

  const riskMatrix = [
    { name: 'Gang Activity', probability: 75, impact: 85, category: 'high' },
    { name: 'Contraband', probability: 60, impact: 50, category: 'medium' },
    { name: 'Violence', probability: 45, impact: 90, category: 'high' },
    { name: 'Escape Attempt', probability: 25, impact: 95, category: 'medium' },
    { name: 'Cyber Attack', probability: 35, impact: 70, category: 'medium' },
    { name: 'Staff Corruption', probability: 20, impact: 80, category: 'low' }
  ];

  const intelligenceSources = [
    { source: 'Human Intelligence', count: 45, reliability: 85 },
    { source: 'Signal Intelligence', count: 78, reliability: 92 },
    { source: 'Open Source', count: 23, reliability: 70 },
    { source: 'Technical Surveillance', count: 156, reliability: 95 },
    { source: 'Cyber Intelligence', count: 34, reliability: 88 }
  ];

  const networkData = {
    nodes: [
      { id: 'INM001', group: 1, value: 20 },
      { id: 'INM045', group: 1, value: 15 },
      { id: 'INM078', group: 1, value: 10 },
      { id: 'INM089', group: 2, value: 12 },
      { id: 'INM102', group: 2, value: 8 },
      { id: 'INM234', group: 3, value: 14 }
    ],
    links: [
      { source: 'INM001', target: 'INM045', value: 10 },
      { source: 'INM001', target: 'INM078', value: 5 },
      { source: 'INM045', target: 'INM078', value: 3 },
      { source: 'INM089', target: 'INM102', value: 7 },
      { source: 'INM001', target: 'INM234', value: 2 }
    ]
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'critical': return 'text-red-600 bg-red-100';
      case 'minimal': return 'text-gray-600 bg-gray-100';
      case 'maximum': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-red-600 bg-red-100';
      case 'monitoring': return 'text-yellow-600 bg-yellow-100';
      case 'mitigated': return 'text-blue-600 bg-blue-100';
      case 'resolved': return 'text-green-600 bg-green-100';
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

  const COLORS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];

  const handleAnalysis = () => {
    setAnalysisInProgress(true);
    setTimeout(() => {
      setAnalysisInProgress(false);
    }, 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium mb-2">Intelligence & Threat Assessment</h1>
          <p className="text-muted-foreground">Advanced threat analysis and intelligence gathering platform</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1">
            <Activity className="h-3 w-3" />
            {analysisInProgress ? 'Analyzing...' : 'System Active'}
          </Badge>
          <Button variant="outline" size="sm" onClick={handleAnalysis}>
            <Brain className="h-4 w-4 mr-1" />
            Run Analysis
          </Button>
          <Button size="sm">
            <FileText className="h-4 w-4 mr-1" />
            Generate Report
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <ShieldAlert className="h-5 w-5 text-red-600" />
              <Badge variant="outline" className="text-xs">Active</Badge>
            </div>
            <p className="text-2xl font-bold">12</p>
            <p className="text-xs text-muted-foreground">Active Threats</p>
            <div className="flex items-center gap-1 mt-2">
              <AlertCircle className="h-3 w-3 text-red-600" />
              <span className="text-xs text-red-600">3 critical</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Users className="h-5 w-5 text-orange-600" />
              <Badge variant="outline" className="text-xs">Gangs</Badge>
            </div>
            <p className="text-2xl font-bold">6</p>
            <p className="text-xs text-muted-foreground">Gang Networks</p>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="h-3 w-3 text-orange-600" />
              <span className="text-xs text-orange-600">148 members</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Target className="h-5 w-5 text-purple-600" />
              <Badge variant="outline" className="text-xs">Intel</Badge>
            </div>
            <p className="text-2xl font-bold">342</p>
            <p className="text-xs text-muted-foreground">Intel Reports</p>
            <div className="flex items-center gap-1 mt-2">
              <Clock className="h-3 w-3 text-blue-600" />
              <span className="text-xs">45 today</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <UserCheck className="h-5 w-5 text-blue-600" />
              <Badge variant="outline" className="text-xs">Profiles</Badge>
            </div>
            <p className="text-2xl font-bold">89</p>
            <p className="text-xs text-muted-foreground">High Risk</p>
            <div className="flex items-center gap-1 mt-2">
              <Eye className="h-3 w-3 text-yellow-600" />
              <span className="text-xs">24/7 monitoring</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Link className="h-5 w-5 text-green-600" />
              <Badge variant="outline" className="text-xs">Network</Badge>
            </div>
            <p className="text-2xl font-bold">456</p>
            <p className="text-xs text-muted-foreground">Connections</p>
            <div className="flex items-center gap-1 mt-2">
              <GitBranch className="h-3 w-3 text-green-600" />
              <span className="text-xs">78 suspicious</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Brain className="h-5 w-5 text-yellow-600" />
              <Badge variant="outline" className="text-xs">AI</Badge>
            </div>
            <p className="text-2xl font-bold">87%</p>
            <p className="text-xs text-muted-foreground">Accuracy Rate</p>
            <div className="flex items-center gap-1 mt-2">
              <Zap className="h-3 w-3 text-green-600" />
              <span className="text-xs text-green-600">Improving</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="threats">Threats</TabsTrigger>
          <TabsTrigger value="profiles">Profiles</TabsTrigger>
          <TabsTrigger value="gangs">Gang Intel</TabsTrigger>
          <TabsTrigger value="network">Network Analysis</TabsTrigger>
          <TabsTrigger value="external">External Threats</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Threat Matrix */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Risk Assessment Matrix</CardTitle>
                <Badge variant="outline" className="gap-1">
                  <Activity className="h-3 w-3" />
                  Real-time
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-96 relative border rounded-lg">
                <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
                  {/* Risk zones */}
                  <div className="bg-yellow-50 border-r border-b" />
                  <div className="bg-orange-50 border-r border-b" />
                  <div className="bg-red-50 border-b" />
                  <div className="bg-green-50 border-r border-b" />
                  <div className="bg-yellow-50 border-r border-b" />
                  <div className="bg-orange-50 border-b" />
                  <div className="bg-green-50 border-r" />
                  <div className="bg-green-50 border-r" />
                  <div className="bg-yellow-50" />
                </div>
                
                {/* Axis labels */}
                <div className="absolute bottom-0 left-0 right-0 flex justify-between px-4 pb-2">
                  <span className="text-xs">Low</span>
                  <span className="text-xs font-medium">Probability →</span>
                  <span className="text-xs">High</span>
                </div>
                <div className="absolute top-0 bottom-0 left-0 flex flex-col justify-between py-4 pl-2">
                  <span className="text-xs">High</span>
                  <span className="text-xs font-medium -rotate-90">Impact ↑</span>
                  <span className="text-xs">Low</span>
                </div>

                {/* Plot threats */}
                {riskMatrix.map((threat) => (
                  <div
                    key={threat.name}
                    className="absolute flex items-center justify-center"
                    style={{
                      left: `${threat.probability}%`,
                      bottom: `${threat.impact}%`,
                      transform: 'translate(-50%, 50%)'
                    }}
                  >
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                      threat.category === 'high' ? 'bg-red-600 text-white' :
                      threat.category === 'medium' ? 'bg-orange-600 text-white' :
                      'bg-green-600 text-white'
                    }`}>
                      {threat.name}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Intelligence Feed & Recent Threats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Latest Intelligence</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-80">
                  <div className="space-y-3">
                    {threats.slice(0, 4).map((threat) => (
                      <div 
                        key={threat.id}
                        className="p-3 border rounded-lg cursor-pointer hover:bg-muted transition-colors"
                        onClick={() => setSelectedThreat(threat)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Badge className={getSeverityColor(threat.severity)}>
                                {threat.severity}
                              </Badge>
                              <Badge className={getStatusColor(threat.status)}>
                                {threat.status}
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                {threat.confidence}% confidence
                              </Badge>
                            </div>
                            <p className="text-sm font-medium">{threat.description}</p>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                              <span>{threat.type}</span>
                              <span>•</span>
                              <span>{threat.lastUpdated}</span>
                            </div>
                          </div>
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Intelligence Sources</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={intelligenceSources}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="source" angle={-45} textAnchor="end" height={80} />
                    <YAxis />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="count" fill="#3b82f6" name="Reports" />
                    <Bar dataKey="reliability" fill="#10b981" name="Reliability %" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Threat Trends */}
          <Card>
            <CardHeader>
              <CardTitle>Threat Activity Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={threatTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Area type="monotone" dataKey="gang" stackId="1" stroke="#ef4444" fill="#ef4444" />
                  <Area type="monotone" dataKey="violence" stackId="1" stroke="#f59e0b" fill="#f59e0b" />
                  <Area type="monotone" dataKey="contraband" stackId="1" stroke="#10b981" fill="#10b981" />
                  <Area type="monotone" dataKey="escape" stackId="1" stroke="#3b82f6" fill="#3b82f6" />
                  <Area type="monotone" dataKey="cyber" stackId="1" stroke="#8b5cf6" fill="#8b5cf6" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="threats" className="space-y-6">
          {/* Threat Management */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Active Threat Intelligence</CardTitle>
                <div className="flex items-center gap-2">
                  <Select defaultValue="all">
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="gang">Gang Activity</SelectItem>
                      <SelectItem value="contraband">Contraband</SelectItem>
                      <SelectItem value="escape">Escape Risk</SelectItem>
                      <SelectItem value="violence">Violence</SelectItem>
                      <SelectItem value="cyber">Cyber Threats</SelectItem>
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
                {threats.map((threat) => (
                  <div key={threat.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{threat.id}</Badge>
                          <Badge className={getSeverityColor(threat.severity)}>
                            {threat.severity}
                          </Badge>
                          <Badge className={getStatusColor(threat.status)}>
                            {threat.status}
                          </Badge>
                          <Badge variant="outline">
                            {threat.type}
                          </Badge>
                        </div>

                        <div>
                          <p className="font-medium">{threat.description}</p>
                          <p className="text-sm text-muted-foreground mt-1">
                            Source: {threat.source} • Confidence: {threat.confidence}%
                          </p>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Identified</p>
                            <p className="font-medium">{threat.dateIdentified}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Last Updated</p>
                            <p className="font-medium">{threat.lastUpdated}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Affected Areas</p>
                            <p className="font-medium">{threat.affectedEntities.length} locations</p>
                          </div>
                        </div>

                        <div>
                          <p className="text-sm font-medium mb-2">Key Indicators:</p>
                          <div className="space-y-1">
                            {threat.indicators.map((indicator, i) => (
                              <div key={i} className="flex items-center gap-2">
                                <AlertCircle className="h-3 w-3 text-orange-600" />
                                <span className="text-sm">{indicator}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="border-t pt-3">
                          <p className="text-sm font-medium mb-2">Recommended Actions:</p>
                          <div className="space-y-1">
                            {threat.recommendations.map((rec, i) => (
                              <div key={i} className="flex items-center gap-2">
                                <ChevronRight className="h-3 w-3 text-muted-foreground" />
                                <span className="text-sm">{rec}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {threat.relatedIntel.length > 0 && (
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Related Intel:</span>
                            {threat.relatedIntel.map((intel) => (
                              <Badge key={intel} variant="outline" className="text-xs">
                                {intel}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-2 ml-4">
                        <Button size="sm" variant="outline">
                          <Eye className="h-4 w-4 mr-1" />
                          Details
                        </Button>
                        <Button size="sm" variant="outline">
                          <Shield className="h-4 w-4 mr-1" />
                          Mitigate
                        </Button>
                        <Button size="sm" variant="outline">
                          <FileText className="h-4 w-4 mr-1" />
                          Report
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="profiles" className="space-y-6">
          {/* Inmate Risk Profiles */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>High-Risk Individual Profiles</CardTitle>
                <div className="flex items-center gap-2">
                  <Input placeholder="Search profiles..." className="w-64" />
                  <Button size="sm">
                    <Search className="h-4 w-4 mr-1" />
                    Search
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {inmateProfiles.map((profile) => (
                  <div key={profile.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{profile.id}</Badge>
                          <Badge className={getSeverityColor(profile.riskLevel)}>
                            {profile.riskLevel} risk
                          </Badge>
                          {profile.gangAffiliation && (
                            <Badge variant="destructive">
                              {profile.gangAffiliation}
                            </Badge>
                          )}
                        </div>

                        <div>
                          <p className="font-medium text-lg">{profile.name}</p>
                          <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                            <span>Incidents: {profile.incidentHistory}</span>
                            <span>•</span>
                            <span>Last Assessment: {profile.lastAssessment}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm font-medium mb-2">Threat Indicators</p>
                            <div className="space-y-1">
                              {profile.threatIndicators.map((indicator, i) => (
                                <div key={i} className="flex items-center justify-between p-2 bg-muted rounded">
                                  <span className="text-sm">{indicator.type}</span>
                                  <div className="flex items-center gap-2">
                                    <Progress value={indicator.severity * 10} className="w-16 h-2" />
                                    <Badge variant={indicator.status === 'active' ? 'destructive' : 'secondary'}>
                                      {indicator.status}
                                    </Badge>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div>
                            <p className="text-sm font-medium mb-2">Communication Patterns</p>
                            <div className="space-y-1">
                              {profile.communicationPatterns.map((pattern, i) => (
                                <div key={i} className="flex items-center justify-between p-2 bg-muted rounded">
                                  <div className="flex items-center gap-2">
                                    {pattern.type === 'phone' && <Phone className="h-3 w-3" />}
                                    {pattern.type === 'visit' && <Users className="h-3 w-3" />}
                                    {pattern.type === 'mail' && <Mail className="h-3 w-3" />}
                                    <span className="text-sm capitalize">{pattern.type}</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs">{pattern.frequency}/month</span>
                                    {pattern.anomalies > 0 && (
                                      <Badge variant="outline" className="text-xs">
                                        {pattern.anomalies} anomalies
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div>
                          <p className="text-sm font-medium mb-2">Known Associates</p>
                          <div className="flex flex-wrap gap-2">
                            {profile.associations.map((assoc) => (
                              <Badge 
                                key={assoc.inmateId} 
                                variant="outline"
                                className={`${
                                  assoc.type === 'confirmed' ? 'border-red-500' :
                                  assoc.type === 'suspected' ? 'border-yellow-500' :
                                  'border-gray-500'
                                }`}
                              >
                                {assoc.name} ({assoc.nature})
                              </Badge>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">Behavioral Flags:</span>
                          {profile.behavioralFlags.map((flag) => (
                            <Badge key={flag} variant="secondary" className="text-xs">
                              {flag}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 ml-4">
                        <Button size="sm" variant="outline">
                          <Eye className="h-4 w-4 mr-1" />
                          Full Profile
                        </Button>
                        <Button size="sm" variant="outline">
                          <Network className="h-4 w-4 mr-1" />
                          Network
                        </Button>
                        <Button size="sm" variant="outline">
                          <Bell className="h-4 w-4 mr-1" />
                          Monitor
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="gangs" className="space-y-6">
          {/* Gang Intelligence */}
          <Card>
            <CardHeader>
              <CardTitle>Gang Network Intelligence</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {gangNetworks.map((gang) => (
                  <div key={gang.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-medium text-lg">{gang.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className={getSeverityColor(gang.threatLevel)}>
                            {gang.threatLevel} threat
                          </Badge>
                          <Badge variant="outline">
                            {gang.members} members
                          </Badge>
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4 mr-1" />
                        Full Intel
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm font-medium mb-2">Activities</p>
                        <div className="space-y-1">
                          {gang.activities.map((activity) => (
                            <div key={activity} className="flex items-center gap-2">
                              <AlertTriangle className="h-3 w-3 text-orange-600" />
                              <span className="text-sm">{activity}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="text-sm font-medium mb-2">Territories</p>
                        <div className="space-y-1">
                          {gang.territories.map((territory) => (
                            <div key={territory} className="flex items-center gap-2">
                              <MapPin className="h-3 w-3 text-blue-600" />
                              <span className="text-sm">{territory}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="text-sm font-medium mb-2">Leadership</p>
                        <div className="space-y-1">
                          {gang.leadership.map((leader) => (
                            <div key={leader.inmateId} className="flex items-center justify-between">
                              <span className="text-sm">{leader.name}</span>
                              <Badge variant="outline" className="text-xs">
                                {leader.rank}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {gang.rivalries.length > 0 && (
                      <div className="mt-3 pt-3 border-t">
                        <p className="text-sm font-medium mb-1">Known Rivalries:</p>
                        <div className="flex gap-2">
                          {gang.rivalries.map((rival) => (
                            <Badge key={rival} variant="destructive" className="text-xs">
                              {rival}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Gang Activity Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Gang Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {gangNetworks[0].recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-2 h-2 bg-red-500 rounded-full mt-2" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{activity.type}</span>
                        <Badge variant="outline" className="text-xs">{activity.date}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Location: {activity.location} • Participants: {activity.participants.length}
                      </p>
                      <p className="text-sm">{activity.outcome}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="network" className="space-y-6">
          {/* Network Analysis Visualization */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Inmate Association Network</CardTitle>
                <div className="flex items-center gap-2">
                  <Select defaultValue="all">
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Connections</SelectItem>
                      <SelectItem value="gang">Gang Related</SelectItem>
                      <SelectItem value="suspicious">Suspicious Only</SelectItem>
                      <SelectItem value="confirmed">Confirmed Links</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button size="sm" variant="outline">
                    <Network className="h-4 w-4 mr-1" />
                    Analyze
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-96 bg-muted rounded-lg flex items-center justify-center relative">
                <p className="text-muted-foreground">Interactive network graph visualization</p>
                
                {/* Mock network nodes */}
                <div className="absolute top-20 left-32 w-16 h-16 bg-red-500 rounded-full flex items-center justify-center text-white font-bold">
                  INM001
                </div>
                <div className="absolute top-40 right-48 w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center text-white text-sm">
                  INM045
                </div>
                <div className="absolute bottom-32 left-48 w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center text-white text-xs">
                  INM078
                </div>
                
                {/* Mock connections */}
                <svg className="absolute inset-0" style={{ pointerEvents: 'none' }}>
                  <line x1="160" y1="100" x2="400" y2="180" stroke="#666" strokeWidth="2" strokeDasharray="5,5" />
                  <line x1="160" y1="100" x2="200" y2="250" stroke="#666" strokeWidth="1" />
                </svg>
              </div>
            </CardContent>
          </Card>

          {/* Connection Analysis */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Connection Strength Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { from: 'INM001', to: 'INM045', strength: 95, type: 'Gang Leadership' },
                    { from: 'INM001', to: 'INM078', strength: 72, type: 'Criminal Association' },
                    { from: 'INM045', to: 'INM089', strength: 58, type: 'Suspected Link' },
                    { from: 'INM078', to: 'INM234', strength: 43, type: 'Communication Pattern' }
                  ].map((link, i) => (
                    <div key={i} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{link.from}</span>
                          <ChevronRight className="h-3 w-3" />
                          <span className="text-sm font-medium">{link.to}</span>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {link.type}
                        </Badge>
                      </div>
                      <Progress value={link.strength} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Network Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="border rounded-lg p-3">
                      <p className="text-sm text-muted-foreground">Total Nodes</p>
                      <p className="text-2xl font-bold">156</p>
                    </div>
                    <div className="border rounded-lg p-3">
                      <p className="text-sm text-muted-foreground">Connections</p>
                      <p className="text-2xl font-bold">423</p>
                    </div>
                    <div className="border rounded-lg p-3">
                      <p className="text-sm text-muted-foreground">Clusters</p>
                      <p className="text-2xl font-bold">8</p>
                    </div>
                    <div className="border rounded-lg p-3">
                      <p className="text-sm text-muted-foreground">Isolated</p>
                      <p className="text-2xl font-bold">23</p>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium mb-2">Key Influencers</p>
                    <div className="space-y-2">
                      {['INM001 - John Smith', 'INM045 - Mike Johnson', 'INM234 - Dave Wilson'].map((influencer) => (
                        <div key={influencer} className="flex items-center justify-between">
                          <span className="text-sm">{influencer}</span>
                          <Badge variant="destructive" className="text-xs">High Influence</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="external" className="space-y-6">
          {/* External Threat Intelligence */}
          <Card>
            <CardHeader>
              <CardTitle>External Threat Monitoring</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium">Organized Crime</h4>
                      <Badge className="bg-red-100 text-red-600">High Risk</Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Probability</span>
                        <span className="font-medium">65%</span>
                      </div>
                      <Progress value={65} className="h-2" />
                      <p className="text-xs text-muted-foreground">
                        External gang attempting to establish communication channels
                      </p>
                    </div>
                  </div>

                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium">Cyber Threats</h4>
                      <Badge className="bg-yellow-100 text-yellow-600">Medium Risk</Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Probability</span>
                        <span className="font-medium">40%</span>
                      </div>
                      <Progress value={40} className="h-2" />
                      <p className="text-xs text-muted-foreground">
                        Increased phishing attempts targeting staff emails
                      </p>
                    </div>
                  </div>

                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium">Corruption Risk</h4>
                      <Badge className="bg-orange-100 text-orange-600">Medium Risk</Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Probability</span>
                        <span className="font-medium">35%</span>
                      </div>
                      <Progress value={35} className="h-2" />
                      <p className="text-xs text-muted-foreground">
                        Suspicious financial patterns detected in vendor relationships
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-3">Intelligence Briefing</h4>
                  <div className="space-y-3">
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Priority Alert</AlertTitle>
                      <AlertDescription>
                        Law enforcement reports increased activity from Mexican Cartel attempting 
                        to coordinate with internal gang members. Enhanced screening recommended.
                      </AlertDescription>
                    </Alert>
                    
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Recent Intelligence:</p>
                      <div className="space-y-1">
                        <div className="flex items-start gap-2">
                          <Badge variant="outline" className="text-xs mt-0.5">FBI</Badge>
                          <p className="text-sm">Gang task force warning - increased recruitment</p>
                        </div>
                        <div className="flex items-start gap-2">
                          <Badge variant="outline" className="text-xs mt-0.5">DEA</Badge>
                          <p className="text-sm">Drug trafficking routes potentially compromised</p>
                        </div>
                        <div className="flex items-start gap-2">
                          <Badge variant="outline" className="text-xs mt-0.5">Local PD</Badge>
                          <p className="text-sm">Suspicious vehicle surveillance reported</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {/* Analytics Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Threat Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <RechartsPieChart>
                    <Pie
                      data={[
                        { name: 'Gang Activity', value: 35 },
                        { name: 'Violence', value: 25 },
                        { name: 'Contraband', value: 20 },
                        { name: 'Escape Risk', value: 10 },
                        { name: 'Cyber', value: 5 },
                        { name: 'Other', value: 5 }
                      ]}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => `${entry.name}: ${entry.value}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {[0, 1, 2, 3, 4, 5].map((index) => (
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
                <CardTitle>Intelligence Accuracy</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <RadarChart data={[
                    { subject: 'Gang Intel', accuracy: 85, predictions: 78 },
                    { subject: 'Violence', accuracy: 92, predictions: 85 },
                    { subject: 'Contraband', accuracy: 78, predictions: 70 },
                    { subject: 'Escape', accuracy: 95, predictions: 88 },
                    { subject: 'External', accuracy: 72, predictions: 65 },
                    { subject: 'Cyber', accuracy: 88, predictions: 82 }
                  ]}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="subject" />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} />
                    <RechartsRadar name="Accuracy" dataKey="accuracy" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                    <RechartsRadar name="Predictions" dataKey="predictions" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                    <Legend />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Key Metrics */}
          <Card>
            <CardHeader>
              <CardTitle>Intelligence Performance Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Threats Identified</span>
                    <Target className="h-4 w-4 text-red-600" />
                  </div>
                  <p className="text-2xl font-bold">342</p>
                  <p className="text-xs text-muted-foreground">Last 30 days</p>
                  <div className="flex items-center gap-1 mt-2">
                    <TrendingUp className="h-3 w-3 text-red-600" />
                    <span className="text-xs text-red-600">+23%</span>
                  </div>
                </div>

                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Prevented Incidents</span>
                    <ShieldCheck className="h-4 w-4 text-green-600" />
                  </div>
                  <p className="text-2xl font-bold">28</p>
                  <p className="text-xs text-muted-foreground">This month</p>
                  <Progress value={85} className="mt-2 h-1" />
                </div>

                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Intelligence Accuracy</span>
                    <Brain className="h-4 w-4 text-purple-600" />
                  </div>
                  <p className="text-2xl font-bold">87%</p>
                  <p className="text-xs text-muted-foreground">Validation rate</p>
                  <Progress value={87} className="mt-2 h-1" />
                </div>

                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Response Time</span>
                    <Zap className="h-4 w-4 text-yellow-600" />
                  </div>
                  <p className="text-2xl font-bold">4.2m</p>
                  <p className="text-xs text-muted-foreground">Avg to action</p>
                  <Progress value={78} className="mt-2 h-1" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
