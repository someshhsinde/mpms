import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { 
  AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, 
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell 
} from 'recharts';
import { 
  TrendingUp, TrendingDown, Users, Shield, AlertTriangle, 
  Activity, Calendar, Download, Filter, RefreshCw 
} from 'lucide-react';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';
import { pdfGenerator } from '@/utils/pdfGenerator';
import { excelExporter } from '@/utils/excelExporter';

// Mock data generation
const generateMockData = () => {
  const monthlyData = [
    { month: 'Jan', inmates: 1250, incidents: 45, visitors: 890, medical: 120 },
    { month: 'Feb', inmates: 1280, incidents: 38, visitors: 920, medical: 95 },
    { month: 'Mar', inmates: 1265, incidents: 52, visitors: 1100, medical: 110 },
    { month: 'Apr', inmates: 1290, incidents: 41, visitors: 1050, medical: 105 },
    { month: 'May', inmates: 1275, incidents: 36, visitors: 1200, medical: 98 },
    { month: 'Jun', inmates: 1260, incidents: 43, visitors: 1150, medical: 115 },
  ];

  const categoryData = [
    { name: 'Under Trial', value: 450, color: '#0088FE' },
    { name: 'Convicted', value: 680, color: '#00C49F' },
    { name: 'High Security', value: 130, color: '#FFBB28' },
  ];

  const incidentTypes = [
    { type: 'Fight', count: 25, severity: 'High' },
    { type: 'Contraband', count: 18, severity: 'Medium' },
    { type: 'Medical Emergency', count: 12, severity: 'High' },
    { type: 'Escape Attempt', count: 2, severity: 'Critical' },
    { type: 'Property Damage', count: 8, severity: 'Low' },
  ];

  const cellBlockOccupancy = [
    { block: 'Block A', capacity: 200, occupied: 185 },
    { block: 'Block B', capacity: 250, occupied: 238 },
    { block: 'Block C', capacity: 180, occupied: 165 },
    { block: 'Block D', capacity: 220, occupied: 210 },
    { block: 'Block E', capacity: 150, occupied: 142 },
  ];

  const staffPerformance = [
    { subject: 'Punctuality', A: 92, B: 88, fullMark: 100 },
    { subject: 'Incident Response', A: 85, B: 82, fullMark: 100 },
    { subject: 'Documentation', A: 88, B: 85, fullMark: 100 },
    { subject: 'Security Protocols', A: 95, B: 90, fullMark: 100 },
    { subject: 'Inmate Relations', A: 82, B: 78, fullMark: 100 },
  ];

  const rehabilitationPrograms = [
    { program: 'Education', enrolled: 320, completed: 280 },
    { program: 'Vocational Training', enrolled: 250, completed: 210 },
    { program: 'Counseling', enrolled: 180, completed: 165 },
    { program: 'Work Programs', enrolled: 420, completed: 380 },
    { program: 'Substance Abuse', enrolled: 150, completed: 120 },
  ];

  return {
    monthlyData,
    categoryData,
    incidentTypes,
    cellBlockOccupancy,
    staffPerformance,
    rehabilitationPrograms,
  };
};

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: number;
  description?: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, trend, description }) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      {icon}
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
      {trend !== undefined && (
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          {trend > 0 ? (
            <TrendingUp className="h-3 w-3 text-green-500" />
          ) : (
            <TrendingDown className="h-3 w-3 text-red-500" />
          )}
          <span className={trend > 0 ? 'text-green-500' : 'text-red-500'}>
            {Math.abs(trend)}%
          </span>
          {description && <span className="text-muted-foreground ml-1">{description}</span>}
        </p>
      )}
    </CardContent>
  </Card>
);

export const AdvancedAnalyticsDashboard: React.FC = () => {
  const [timeRange, setTimeRange] = useState('6months');
  const [refreshing, setRefreshing] = useState(false);
  const data = useMemo(() => generateMockData(), []);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1500);
  };

  const handleExportPDF = async () => {
    // Create stats object for export
    const stats = {
      totalInmates: 1260,
      totalStaff: 320,
      visitorsToday: 45,
      activeIncidents: 3,
      occupancyRate: 92,
      underTrial: 450,
      convicted: 680,
      highSecurity: 130,
      mediumSecurity: 350,
      lowSecurity: 480,
      monthlyData: data.monthlyData.map(m => ({
        month: m.month,
        admissions: Math.floor(Math.random() * 50) + 20,
        releases: Math.floor(Math.random() * 40) + 15,
        incidents: m.incidents,
        medicalCases: m.medical,
        visitors: m.visitors,
        rehabPrograms: Math.floor(Math.random() * 30) + 10
      }))
    };

    const blob = pdfGenerator.exportStatisticsReport(stats);
    pdfGenerator.downloadPDF(blob, 'analytics_report');
  };

  const handleExportExcel = () => {
    const stats = {
      totalInmates: 1260,
      totalStaff: 320,
      visitorsToday: 45,
      activeIncidents: 3,
      occupancyRate: 92,
      underTrial: 450,
      convicted: 680,
      highSecurity: 130,
      mediumSecurity: 350,
      lowSecurity: 480,
      monthlyData: data.monthlyData.map(m => ({
        month: m.month,
        admissions: Math.floor(Math.random() * 50) + 20,
        releases: Math.floor(Math.random() * 40) + 15,
        incidents: m.incidents,
        medicalCases: m.medical,
        visitors: m.visitors,
        rehabPrograms: Math.floor(Math.random() * 30) + 10
      }))
    };

    const blob = excelExporter.exportStatisticsReport(stats);
    excelExporter.downloadExcel(blob, 'analytics_report');
  };

  return (
    <div className="space-y-6">
      {/* Header with controls */}
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Analytics Dashboard</h2>
        <div className="flex items-center gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[150px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 Days</SelectItem>
              <SelectItem value="30days">Last 30 Days</SelectItem>
              <SelectItem value="3months">Last 3 Months</SelectItem>
              <SelectItem value="6months">Last 6 Months</SelectItem>
              <SelectItem value="1year">Last Year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" onClick={handleRefresh}>
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          </Button>
          <Button variant="outline" onClick={handleExportPDF}>
            <Download className="h-4 w-4 mr-2" />
            PDF
          </Button>
          <Button variant="outline" onClick={handleExportExcel}>
            <Download className="h-4 w-4 mr-2" />
            Excel
          </Button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Inmates"
          value="1,260"
          icon={<Users className="h-4 w-4 text-muted-foreground" />}
          trend={-2.5}
          description="from last month"
        />
        <StatCard
          title="Incidents This Month"
          value="43"
          icon={<AlertTriangle className="h-4 w-4 text-muted-foreground" />}
          trend={7.5}
          description="from last month"
        />
        <StatCard
          title="Occupancy Rate"
          value="92%"
          icon={<Activity className="h-4 w-4 text-muted-foreground" />}
          trend={1.2}
          description="from last month"
        />
        <StatCard
          title="Staff on Duty"
          value="85"
          icon={<Shield className="h-4 w-4 text-muted-foreground" />}
          trend={0}
          description="normal staffing"
        />
      </div>

      {/* Main Charts */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="incidents">Incidents</TabsTrigger>
          <TabsTrigger value="occupancy">Occupancy</TabsTrigger>
          <TabsTrigger value="rehabilitation">Rehabilitation</TabsTrigger>
          <TabsTrigger value="staff">Staff Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Monthly Trends */}
            <Card>
              <CardHeader>
                <CardTitle>Monthly Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={data.monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="inmates" stroke="#8884d8" />
                    <Line type="monotone" dataKey="visitors" stroke="#82ca9d" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Inmate Categories */}
            <Card>
              <CardHeader>
                <CardTitle>Inmate Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={data.categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => `${entry.name}: ${entry.value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {data.categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="incidents" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Incident Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.incidentTypes}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="type" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Incident Trends Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={data.monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="incidents" stroke="#8884d8" fill="#8884d8" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="occupancy" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Cell Block Occupancy</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.cellBlockOccupancy}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="block" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="occupied" fill="#8884d8" />
                  <Bar dataKey="capacity" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rehabilitation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Rehabilitation Program Effectiveness</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.rehabilitationPrograms}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="program" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="enrolled" fill="#8884d8" />
                  <Bar dataKey="completed" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="staff" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Staff Performance Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={data.staffPerformance}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="subject" />
                  <PolarRadiusAxis />
                  <Radar name="Shift A" dataKey="A" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                  <Radar name="Shift B" dataKey="B" stroke="#82ca9d" fill="#82ca9d" fillOpacity={0.6} />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
