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
import { 
  BarChart3, TrendingUp, TrendingDown, PieChart, LineChart,
  Users, Shield, DollarSign, Heart, GraduationCap, Scale,
  AlertTriangle, Calendar, Download, Upload, Printer, Share2,
  Filter, RefreshCw, Settings, Info, ChevronRight, ArrowUp,
  ArrowDown, Activity, Clock, Building, UserCheck, FileText,
  Target, Award, AlertCircle, CheckCircle, XCircle, Eye
} from 'lucide-react';
import {
  LineChart as RechartsLineChart,
  Line,
  BarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
  AreaChart,
  Area,
  ComposedChart
} from 'recharts';

interface DashboardMetric {
  title: string;
  value: string | number;
  change: number;
  trend: 'up' | 'down' | 'stable';
  icon: React.ReactNode;
  color: string;
}

interface ChartData {
  name: string;
  value: number;
  [key: string]: any;
}

interface Report {
  id: string;
  name: string;
  type: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annual' | 'custom';
  category: string;
  lastGenerated: string;
  scheduled: boolean;
  format: 'pdf' | 'excel' | 'csv';
}

export function ReportsAnalyticsDashboard() {
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [autoRefresh, setAutoRefresh] = useState(false);

  // Mock data for charts
  const populationTrend = [
    { month: 'Jan', population: 1820, capacity: 2000, newIntakes: 45, releases: 38 },
    { month: 'Feb', population: 1835, capacity: 2000, newIntakes: 52, releases: 37 },
    { month: 'Mar', population: 1842, capacity: 2000, newIntakes: 48, releases: 41 },
    { month: 'Apr', population: 1850, capacity: 2000, newIntakes: 50, releases: 42 },
    { month: 'May', population: 1845, capacity: 2000, newIntakes: 43, releases: 48 },
    { month: 'Jun', population: 1847, capacity: 2000, newIntakes: 47, releases: 45 }
  ];

  const incidentsByType = [
    { type: 'Violence', count: 35, percentage: 28, severity: 'high' },
    { type: 'Contraband', count: 28, percentage: 22, severity: 'medium' },
    { type: 'Medical', count: 22, percentage: 18, severity: 'medium' },
    { type: 'Disturbance', count: 18, percentage: 14, severity: 'low' },
    { type: 'Property', count: 12, percentage: 10, severity: 'low' },
    { type: 'Other', count: 10, percentage: 8, severity: 'low' }
  ];

  const departmentBudget = [
    { department: 'Security', allocated: 5000000, spent: 3750000, percentage: 75 },
    { department: 'Medical', allocated: 3000000, spent: 2850000, percentage: 95 },
    { department: 'Operations', allocated: 2000000, spent: 1800000, percentage: 90 },
    { department: 'Food Services', allocated: 1500000, spent: 1100000, percentage: 73 },
    { department: 'Education', allocated: 800000, spent: 500000, percentage: 62.5 },
    { department: 'Maintenance', allocated: 1200000, spent: 900000, percentage: 75 }
  ];

  const staffMetrics = [
    { shift: 'Morning', required: 120, actual: 118, overtime: 5, absences: 2 },
    { shift: 'Afternoon', required: 100, actual: 98, overtime: 3, absences: 2 },
    { shift: 'Night', required: 80, actual: 79, overtime: 8, absences: 1 },
    { shift: 'Weekend', required: 90, actual: 88, overtime: 12, absences: 2 }
  ];

  const programEffectiveness = [
    { program: 'GED Education', enrolled: 125, completed: 98, successRate: 78, recidivismReduction: 15 },
    { program: 'Vocational Training', enrolled: 85, completed: 72, successRate: 85, recidivismReduction: 22 },
    { program: 'Anger Management', enrolled: 156, completed: 134, successRate: 86, recidivismReduction: 18 },
    { program: 'Substance Abuse', enrolled: 203, completed: 167, successRate: 82, recidivismReduction: 25 },
    { program: 'Job Readiness', enrolled: 94, completed: 81, successRate: 86, recidivismReduction: 20 }
  ];

  const securityMetrics = [
    { metric: 'Contraband Detected', value: 47, change: -12, target: 40 },
    { metric: 'Escape Attempts', value: 0, change: 0, target: 0 },
    { metric: 'Assaults on Staff', value: 3, change: -2, target: 0 },
    { metric: 'Inmate Fights', value: 18, change: -5, target: 10 },
    { metric: 'Self Harm Incidents', value: 7, change: -3, target: 0 },
    { metric: 'Gang Activity', value: 12, change: 2, target: 5 }
  ];

  const visitorAnalytics = [
    { day: 'Mon', visits: 45, approved: 42, denied: 3, avgDuration: 52 },
    { day: 'Tue', visits: 38, approved: 36, denied: 2, avgDuration: 48 },
    { day: 'Wed', visits: 52, approved: 48, denied: 4, avgDuration: 55 },
    { day: 'Thu', visits: 41, approved: 39, denied: 2, avgDuration: 50 },
    { day: 'Fri', visits: 35, approved: 33, denied: 2, avgDuration: 45 },
    { day: 'Sat', visits: 68, approved: 64, denied: 4, avgDuration: 58 },
    { day: 'Sun', visits: 72, approved: 67, denied: 5, avgDuration: 60 }
  ];

  const medicalStats = {
    totalAppointments: 342,
    emergencies: 12,
    chronicConditions: 456,
    mentalHealthCases: 189,
    medicationCompliance: 94,
    averageWaitTime: 2.3
  };

  const legalMetrics = {
    activeCases: 127,
    paroleHearings: 23,
    appealsPending: 45,
    legalVisits: 89,
    courtAppearances: 34,
    documentsProcessed: 567
  };

  // Key Performance Indicators
  const kpis: DashboardMetric[] = [
    {
      title: 'Total Population',
      value: '1,847',
      change: 2.3,
      trend: 'up',
      icon: <Users className="h-5 w-5" />,
      color: 'text-blue-600'
    },
    {
      title: 'Security Level',
      value: 'Stable',
      change: 0,
      trend: 'stable',
      icon: <Shield className="h-5 w-5" />,
      color: 'text-green-600'
    },
    {
      title: 'Monthly Cost/Inmate',
      value: '$3,450',
      change: -1.8,
      trend: 'down',
      icon: <DollarSign className="h-5 w-5" />,
      color: 'text-purple-600'
    },
    {
      title: 'Incident Rate',
      value: '18/month',
      change: -15.2,
      trend: 'down',
      icon: <AlertTriangle className="h-5 w-5" />,
      color: 'text-orange-600'
    },
    {
      title: 'Staff Efficiency',
      value: '94%',
      change: 3.5,
      trend: 'up',
      icon: <Activity className="h-5 w-5" />,
      color: 'text-green-600'
    },
    {
      title: 'Program Success',
      value: '82%',
      change: 5.1,
      trend: 'up',
      icon: <Award className="h-5 w-5" />,
      color: 'text-indigo-600'
    }
  ];

  const savedReports: Report[] = [
    {
      id: '1',
      name: 'Monthly Operations Report',
      type: 'monthly',
      category: 'Operations',
      lastGenerated: '2024-04-01',
      scheduled: true,
      format: 'pdf'
    },
    {
      id: '2',
      name: 'Weekly Security Brief',
      type: 'weekly',
      category: 'Security',
      lastGenerated: '2024-04-07',
      scheduled: true,
      format: 'pdf'
    },
    {
      id: '3',
      name: 'Financial Summary Q1',
      type: 'quarterly',
      category: 'Finance',
      lastGenerated: '2024-04-01',
      scheduled: false,
      format: 'excel'
    },
    {
      id: '4',
      name: 'Incident Analysis',
      type: 'monthly',
      category: 'Security',
      lastGenerated: '2024-04-01',
      scheduled: true,
      format: 'pdf'
    },
    {
      id: '5',
      name: 'Staff Performance Review',
      type: 'quarterly',
      category: 'HR',
      lastGenerated: '2024-04-01',
      scheduled: false,
      format: 'excel'
    }
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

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

  const generateReport = (reportId: string) => {
    setLoading(true);
    // Simulate report generation
    setTimeout(() => {
      setLoading(false);
      console.log(`Generating report: ${reportId}`);
    }, 2000);
  };

  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        console.log('Refreshing data...');
      }, 30000); // Refresh every 30 seconds
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium mb-2">Reports & Analytics</h1>
          <p className="text-muted-foreground">Comprehensive insights and performance metrics</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="quarter">This Quarter</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
              <SelectItem value="custom">Custom Range</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={autoRefresh ? 'text-green-600' : ''}
          >
            <RefreshCw className={`h-4 w-4 ${autoRefresh ? 'animate-spin' : ''}`} />
          </Button>
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button>
            <FileText className="h-4 w-4 mr-2" />
            Generate Report
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        {kpis.map((kpi, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <div className={kpi.color}>{kpi.icon}</div>
                <Badge variant={kpi.trend === 'up' ? 'default' : kpi.trend === 'down' ? 'secondary' : 'outline'}>
                  {kpi.trend === 'up' ? <ArrowUp className="h-3 w-3" /> : 
                   kpi.trend === 'down' ? <ArrowDown className="h-3 w-3" /> : 
                   <Minus className="h-3 w-3" />}
                  {Math.abs(kpi.change)}%
                </Badge>
              </div>
              <p className="text-2xl font-bold">{kpi.value}</p>
              <p className="text-xs text-muted-foreground">{kpi.title}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="operations">Operations</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="financial">Financial</TabsTrigger>
          <TabsTrigger value="programs">Programs</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Population Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Population Trend & Capacity</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <ComposedChart data={populationTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Area yAxisId="left" type="monotone" dataKey="population" fill="#8884d8" stroke="#8884d8" fillOpacity={0.6} />
                  <Line yAxisId="left" type="monotone" dataKey="capacity" stroke="#ff7300" strokeWidth={2} strokeDasharray="5 5" />
                  <Bar yAxisId="right" dataKey="newIntakes" fill="#82ca9d" />
                  <Bar yAxisId="right" dataKey="releases" fill="#ffc658" />
                </ComposedChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Incident Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Incident Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsPieChart>
                    <Pie
                      data={incidentsByType}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => `${entry.type}: ${entry.percentage}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {incidentsByType.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Department Budget Utilization */}
            <Card>
              <CardHeader>
                <CardTitle>Budget Utilization by Department</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={departmentBudget} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="department" type="category" width={80} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar dataKey="percentage" fill="#8884d8" name="% Used" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Medical Services</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Appointments</span>
                    <span className="font-medium">{medicalStats.totalAppointments}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Emergencies</span>
                    <span className="font-medium text-red-600">{medicalStats.emergencies}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Med Compliance</span>
                    <span className="font-medium">{medicalStats.medicationCompliance}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Legal Affairs</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Active Cases</span>
                    <span className="font-medium">{legalMetrics.activeCases}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Parole Hearings</span>
                    <span className="font-medium">{legalMetrics.paroleHearings}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Court Dates</span>
                    <span className="font-medium">{legalMetrics.courtAppearances}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Visitor Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Weekly Avg</span>
                    <span className="font-medium">351</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Approval Rate</span>
                    <span className="font-medium">93.5%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Avg Duration</span>
                    <span className="font-medium">52 min</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Facility Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Occupancy</span>
                    <span className="font-medium">92.4%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Maintenance</span>
                    <span className="font-medium">12 pending</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Energy Usage</span>
                    <span className="font-medium text-green-600">-5%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="operations" className="space-y-6">
          {/* Staff Metrics */}
          <Card>
            <CardHeader>
              <CardTitle>Staff Coverage & Overtime Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={staffMetrics}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="shift" />
                  <YAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar dataKey="required" fill="#8884d8" />
                  <Bar dataKey="actual" fill="#82ca9d" />
                  <Bar dataKey="overtime" fill="#ffc658" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Visitor Analytics */}
          <Card>
            <CardHeader>
              <CardTitle>Weekly Visitor Patterns</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={visitorAnalytics}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Line type="monotone" dataKey="visits" stroke="#8884d8" strokeWidth={2} />
                  <Line type="monotone" dataKey="approved" stroke="#82ca9d" strokeWidth={2} />
                  <Line type="monotone" dataKey="denied" stroke="#ff8042" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          {/* Security Metrics Table */}
          <Card>
            <CardHeader>
              <CardTitle>Security Performance Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {securityMetrics.map((metric, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{metric.metric}</p>
                      <div className="flex items-center gap-4 mt-2">
                        <span className="text-2xl font-bold">{metric.value}</span>
                        <Badge variant={metric.change < 0 ? 'secondary' : metric.change > 0 ? 'destructive' : 'outline'}>
                          {metric.change > 0 ? '+' : ''}{metric.change}
                        </Badge>
                        <span className="text-sm text-muted-foreground">Target: {metric.target}</span>
                      </div>
                    </div>
                    <Progress 
                      value={metric.target > 0 ? (metric.value / metric.target) * 100 : 0} 
                      className="w-32"
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Incident Heat Map Placeholder */}
          <Card>
            <CardHeader>
              <CardTitle>Incident Location Heat Map</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-muted rounded-lg flex items-center justify-center">
                <p className="text-muted-foreground">Facility heat map visualization</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="financial" className="space-y-6">
          {/* Financial Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Total Budget</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">$12.5M</p>
                <p className="text-sm text-muted-foreground mt-2">FY 2024 Allocation</p>
                <Progress value={75} className="mt-3" />
                <p className="text-xs text-muted-foreground mt-1">75% utilized</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Cost per Inmate</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">$3,450</p>
                <p className="text-sm text-muted-foreground mt-2">Monthly average</p>
                <div className="flex items-center gap-2 mt-3">
                  <TrendingDown className="h-4 w-4 text-green-600" />
                  <span className="text-sm text-green-600">-$125 from last month</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Revenue</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">$1.2M</p>
                <p className="text-sm text-muted-foreground mt-2">Work programs & services</p>
                <div className="flex items-center gap-2 mt-3">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  <span className="text-sm text-green-600">+8% from last quarter</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Department Budget Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Department Budget Allocation & Spending</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={departmentBudget}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="department" />
                  <YAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar dataKey="allocated" fill="#8884d8" />
                  <Bar dataKey="spent" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="programs" className="space-y-6">
          {/* Program Effectiveness */}
          <Card>
            <CardHeader>
              <CardTitle>Rehabilitation Program Effectiveness</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RadialBarChart cx="50%" cy="50%" innerRadius="10%" outerRadius="90%" data={programEffectiveness}>
                  <RadialBar minAngle={15} background clockWise dataKey="successRate" fill="#8884d8" />
                  <Tooltip />
                  <Legend />
                </RadialBarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Program Details Table */}
          <Card>
            <CardHeader>
              <CardTitle>Program Performance Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {programEffectiveness.map((program, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">{program.program}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <span>Enrolled: {program.enrolled}</span>
                        <span>Completed: {program.completed}</span>
                        <span>Success Rate: {program.successRate}%</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Recidivism Reduction</p>
                      <p className="text-2xl font-bold text-green-600">-{program.recidivismReduction}%</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          {/* Report Templates */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Saved Report Templates</CardTitle>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Template
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {savedReports.map((report) => (
                  <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <FileText className="h-8 w-8 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{report.name}</p>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                          <span>{report.type}</span>
                          <span>•</span>
                          <span>{report.category}</span>
                          <span>•</span>
                          <span>Last: {report.lastGenerated}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {report.scheduled && (
                        <Badge variant="outline">
                          <Clock className="h-3 w-3 mr-1" />
                          Scheduled
                        </Badge>
                      )}
                      <Badge variant="outline">{report.format.toUpperCase()}</Badge>
                      <Button 
                        size="sm" 
                        onClick={() => generateReport(report.id)}
                        disabled={loading}
                      >
                        {loading ? 'Generating...' : 'Generate'}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Report Builder */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Report Builder</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Report Type</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="operational">Operational Summary</SelectItem>
                      <SelectItem value="security">Security Analysis</SelectItem>
                      <SelectItem value="financial">Financial Report</SelectItem>
                      <SelectItem value="compliance">Compliance Audit</SelectItem>
                      <SelectItem value="custom">Custom Report</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Date Range</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="today">Today</SelectItem>
                      <SelectItem value="week">This Week</SelectItem>
                      <SelectItem value="month">This Month</SelectItem>
                      <SelectItem value="quarter">This Quarter</SelectItem>
                      <SelectItem value="year">This Year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Format</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select format" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pdf">PDF</SelectItem>
                      <SelectItem value="excel">Excel</SelectItem>
                      <SelectItem value="csv">CSV</SelectItem>
                      <SelectItem value="word">Word</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <Button variant="outline">
                  <Eye className="h-4 w-4 mr-2" />
                  Preview
                </Button>
                <Button>
                  <FileText className="h-4 w-4 mr-2" />
                  Generate Report
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Alert for Data Freshness */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertTitle>Data Freshness</AlertTitle>
        <AlertDescription>
          All metrics are updated in real-time. Last sync: 2 minutes ago. 
          {autoRefresh ? ' Auto-refresh is enabled.' : ' Enable auto-refresh for live updates.'}
        </AlertDescription>
      </Alert>
    </div>
  );
}
