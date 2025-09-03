import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Alert, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { FileBarChart, Download, Calendar as CalendarIcon, TrendingUp, Users, AlertTriangle, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';

interface ReportData {
  incidentsByType: Array<{ type: string; count: number; severity: string }>;
  incidentsTrend: Array<{ date: string; incidents: number; resolved: number }>;
  cellOccupancy: Array<{ block: string; occupancy: number; capacity: number }>;
  securityMetrics: {
    totalAlerts: number;
    resolvedAlerts: number;
    responseTime: number;
    falsePositives: number;
  };
  staffMetrics: {
    totalStaff: number;
    onDuty: number;
    shifts: Array<{ shift: string; staff: number }>;
  };
  visitorStats: Array<{ date: string; visitors: number; approved: number; denied: number }>;
}

export const ReportsAnalytics: React.FC = () => {
  const { hasPermission } = useAuth();
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date())
  });
  const [selectedFromDate, setSelectedFromDate] = useState<Date>();
  const [selectedToDate, setSelectedToDate] = useState<Date>();
  const [reportType, setReportType] = useState<'daily' | 'weekly' | 'monthly' | 'custom'>('monthly');

  // Mock data for demonstration
  useEffect(() => {
    const mockData: ReportData = {
      incidentsByType: [
        { type: 'Violence', count: 12, severity: 'high' },
        { type: 'Contraband', count: 8, severity: 'medium' },
        { type: 'Medical Emergency', count: 15, severity: 'high' },
        { type: 'Unauthorized Access', count: 5, severity: 'medium' },
        { type: 'Property Damage', count: 3, severity: 'low' },
        { type: 'Escape Attempt', count: 1, severity: 'critical' }
      ],
      incidentsTrend: [
        { date: '2024-08-01', incidents: 8, resolved: 7 },
        { date: '2024-08-05', incidents: 12, resolved: 10 },
        { date: '2024-08-10', incidents: 6, resolved: 6 },
        { date: '2024-08-15', incidents: 15, resolved: 13 },
        { date: '2024-08-20', incidents: 9, resolved: 8 },
        { date: '2024-08-25', incidents: 11, resolved: 11 },
        { date: '2024-08-30', incidents: 7, resolved: 5 }
      ],
      cellOccupancy: [
        { block: 'A', occupancy: 89, capacity: 100 },
        { block: 'B', occupancy: 76, capacity: 80 },
        { block: 'C', occupancy: 95, capacity: 100 },
        { block: 'D', occupancy: 64, capacity: 80 }
      ],
      securityMetrics: {
        totalAlerts: 247,
        resolvedAlerts: 231,
        responseTime: 4.2,
        falsePositives: 16
      },
      staffMetrics: {
        totalStaff: 156,
        onDuty: 89,
        shifts: [
          { shift: 'Day', staff: 34 },
          { shift: 'Evening', staff: 28 },
          { shift: 'Night', staff: 27 }
        ]
      },
      visitorStats: [
        { date: '2024-08-01', visitors: 45, approved: 42, denied: 3 },
        { date: '2024-08-05', visitors: 52, approved: 48, denied: 4 },
        { date: '2024-08-10', visitors: 38, approved: 35, denied: 3 },
        { date: '2024-08-15', visitors: 61, approved: 56, denied: 5 },
        { date: '2024-08-20', visitors: 43, approved: 40, denied: 3 },
        { date: '2024-08-25', visitors: 57, approved: 52, denied: 5 },
        { date: '2024-08-30', visitors: 48, approved: 44, denied: 4 }
      ]
    };
    setReportData(mockData);
  }, []);

  const handleExportReport = (format: 'pdf' | 'excel' | 'csv') => {
    toast.success(`Report exported as ${format.toUpperCase()}`);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return '#dc2626';
      case 'high': return '#ea580c';
      case 'medium': return '#ca8a04';
      case 'low': return '#16a34a';
      default: return '#6b7280';
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  if (!hasPermission('view_all_reports') && !hasPermission('view_staff_reports')) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileBarChart className="h-5 w-5" />
            Access Denied
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertDescription>
              You don't have permission to access reports and analytics.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <FileBarChart className="h-5 w-5" />
              Reports & Analytics
            </CardTitle>
            <div className="flex gap-2">
              <Select value={reportType} onValueChange={(value: 'daily' | 'weekly' | 'monthly' | 'custom') => setReportType(value)}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="custom">Custom Range</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={() => handleExportReport('pdf')}>
                <Download className="h-4 w-4 mr-2" />
                Export PDF
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="incidents">Incident Reports</TabsTrigger>
              <TabsTrigger value="security">Security Analytics</TabsTrigger>
              <TabsTrigger value="operations">Operations</TabsTrigger>
              <TabsTrigger value="compliance">Compliance</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-orange-500" />
                      <div>
                        <div className="text-2xl font-bold">{reportData?.incidentsByType.reduce((acc, item) => acc + item.count, 0) || 0}</div>
                        <p className="text-xs text-muted-foreground">Total Incidents</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <Shield className="h-5 w-5 text-blue-500" />
                      <div>
                        <div className="text-2xl font-bold">{reportData?.securityMetrics.totalAlerts || 0}</div>
                        <p className="text-xs text-muted-foreground">Security Alerts</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-green-500" />
                      <div>
                        <div className="text-2xl font-bold">{reportData?.staffMetrics.onDuty || 0}</div>
                        <p className="text-xs text-muted-foreground">Staff On Duty</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-purple-500" />
                      <div>
                        <div className="text-2xl font-bold">{reportData?.securityMetrics.responseTime || 0}min</div>
                        <p className="text-xs text-muted-foreground">Avg Response Time</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Incident Trends</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={reportData?.incidentsTrend || []}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="incidents" stroke="#8884d8" name="Incidents" />
                        <Line type="monotone" dataKey="resolved" stroke="#82ca9d" name="Resolved" />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Incidents by Type</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={reportData?.incidentsByType || []}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ type, count }) => `${type}: ${count}`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="count"
                        >
                          {reportData?.incidentsByType.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Cell Occupancy by Block</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={reportData?.cellOccupancy || []}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="block" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="occupancy" fill="#8884d8" name="Current Occupancy" />
                        <Bar dataKey="capacity" fill="#82ca9d" name="Total Capacity" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Visitor Statistics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={reportData?.visitorStats || []}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="approved" fill="#22c55e" name="Approved" />
                        <Bar dataKey="denied" fill="#ef4444" name="Denied" />
                      </BarChart>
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
                  <div className="space-y-4">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Incident Type</TableHead>
                          <TableHead>Count</TableHead>
                          <TableHead>Severity</TableHead>
                          <TableHead>Trend</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {reportData?.incidentsByType.map((incident, index) => (
                          <TableRow key={index}>
                            <TableCell className="font-medium">{incident.type}</TableCell>
                            <TableCell>{incident.count}</TableCell>
                            <TableCell>
                              <Badge style={{ backgroundColor: getSeverityColor(incident.severity), color: 'white' }}>
                                {incident.severity}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <TrendingUp className="h-4 w-4 text-green-500" />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>

              {/* Detailed Incident Timeline */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Incident Timeline</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { time: '08:30', type: 'Violence Detected', location: 'Cell Block C', status: 'Resolved' },
                      { time: '10:15', type: 'Medical Emergency', location: 'Recreation Area', status: 'Active' },
                      { time: '14:22', type: 'Contraband Alert', location: 'Visitor Area', status: 'Investigating' },
                      { time: '16:45', type: 'Unauthorized Access', location: 'Corridor 7', status: 'Resolved' }
                    ].map((incident, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="text-sm font-medium">{incident.time}</div>
                          <div className="text-sm">{incident.type}</div>
                          <div className="text-sm text-muted-foreground">{incident.location}</div>
                        </div>
                        <Badge variant={incident.status === 'Resolved' ? 'default' : incident.status === 'Active' ? 'destructive' : 'secondary'}>
                          {incident.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="security" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Security Metrics</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span>Alert Resolution Rate</span>
                      <span className="font-bold">
                        {reportData && ((reportData.securityMetrics.resolvedAlerts / reportData.securityMetrics.totalAlerts) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Average Response Time</span>
                      <span className="font-bold">{reportData?.securityMetrics.responseTime} minutes</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>False Positive Rate</span>
                      <span className="font-bold">
                        {reportData && ((reportData.securityMetrics.falsePositives / reportData.securityMetrics.totalAlerts) * 100).toFixed(1)}%
                      </span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Camera System Status</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span>Active Cameras</span>
                      <span className="font-bold text-green-600">324/328</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>AI Detection Accuracy</span>
                      <span className="font-bold">94.7%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>System Uptime</span>
                      <span className="font-bold text-green-600">99.8%</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="operations" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Staff Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={reportData?.staffMetrics.shifts || []}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="staff"
                          label={({ shift, staff }) => `${shift}: ${staff}`}
                        >
                          {reportData?.staffMetrics.shifts.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Operational Metrics</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span>Total Staff</span>
                      <span className="font-bold">{reportData?.staffMetrics.totalStaff}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Currently On Duty</span>
                      <span className="font-bold text-green-600">{reportData?.staffMetrics.onDuty}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Attendance Rate</span>
                      <span className="font-bold">96.2%</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Resource Utilization</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Network Bandwidth</span>
                        <span>78%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-blue-600 h-2 rounded-full" style={{ width: '78%' }}></div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Storage Usage</span>
                        <span>64%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-green-600 h-2 rounded-full" style={{ width: '64%' }}></div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Server Load</span>
                        <span>42%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-yellow-600 h-2 rounded-full" style={{ width: '42%' }}></div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="compliance" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Compliance Checklist</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {[
                      { item: 'Daily Safety Inspections', status: 'Complete', date: '2024-08-30' },
                      { item: 'Staff Training Records', status: 'Complete', date: '2024-08-29' },
                      { item: 'Equipment Maintenance', status: 'Pending', date: '2024-08-31' },
                      { item: 'Incident Documentation', status: 'Complete', date: '2024-08-30' },
                      { item: 'Visitor Log Review', status: 'Complete', date: '2024-08-30' }
                    ].map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <div className="font-medium">{item.item}</div>
                          <div className="text-sm text-muted-foreground">Due: {item.date}</div>
                        </div>
                        <Badge variant={item.status === 'Complete' ? 'default' : 'secondary'}>
                          {item.status}
                        </Badge>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Audit Trail</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {[
                      { action: 'System Access', user: 'Admin', time: '09:15 AM', status: 'Logged' },
                      { action: 'Incident Report Filed', user: 'Officer Jones', time: '10:30 AM', status: 'Logged' },
                      { action: 'Camera Settings Modified', user: 'Tech Support', time: '11:45 AM', status: 'Logged' },
                      { action: 'Visitor Approval', user: 'Supervisor Kim', time: '01:20 PM', status: 'Logged' }
                    ].map((log, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <div className="font-medium">{log.action}</div>
                          <div className="text-sm text-muted-foreground">{log.user} - {log.time}</div>
                        </div>
                        <Badge variant="outline">{log.status}</Badge>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};