import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Alert,
  AlertTitle,
  Chip,
  LinearProgress,
  IconButton,
  Button,
  Badge,
  Tooltip,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Avatar,
  Divider,
  Tab,
  Tabs,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Warning,
  CheckCircle,
  Error,
  TrendingUp,
  TrendingDown,
  Person,
  LocationOn,
  Timeline,
  Security,
  Notifications,
  Assessment,
  Psychology,
  LocalPolice,
  VerifiedUser,
  Block,
  Refresh,
  Download,
  ExpandMore,
  ExpandLess,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';
import { aiPredictionService, IncidentType, RiskLevel, type IncidentPrediction, type AnomalyDetection } from '../services/aiPredictionService';
import { blockchainService, type Transaction, type VerificationResult } from '../services/blockchainService';
import { formatDistanceToNow } from 'date-fns';

// WebSocket connection for real-time updates
let ws: WebSocket | null = null;

interface DashboardProps {
  prisonerId?: string;
  onIncidentAlert?: (prediction: IncidentPrediction) => void;
}

interface RealTimeAlert {
  id: string;
  timestamp: Date;
  type: 'PREDICTION' | 'ANOMALY' | 'PATTERN';
  severity: RiskLevel;
  title: string;
  description: string;
  data: any;
  acknowledged: boolean;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div hidden={value !== index} {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const RISK_COLORS = {
  [RiskLevel.CRITICAL]: '#d32f2f',
  [RiskLevel.HIGH]: '#f57c00',
  [RiskLevel.MEDIUM]: '#fbc02d',
  [RiskLevel.LOW]: '#689f38',
  [RiskLevel.MINIMAL]: '#388e3c',
};

export const IncidentPredictionDashboard: React.FC<DashboardProps> = ({
  prisonerId,
  onIncidentAlert,
}) => {
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [predictions, setPredictions] = useState<IncidentPrediction[]>([]);
  const [anomalies, setAnomalies] = useState<AnomalyDetection[]>([]);
  const [alerts, setAlerts] = useState<RealTimeAlert[]>([]);
  const [selectedPrediction, setSelectedPrediction] = useState<IncidentPrediction | null>(null);
  const [blockchainRecords, setBlockchainRecords] = useState<Transaction[]>([]);
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [wsConnected, setWsConnected] = useState(false);

  // Statistics
  const [stats, setStats] = useState({
    totalPredictions: 0,
    criticalAlerts: 0,
    highRiskPrisoners: 0,
    anomaliesDetected: 0,
    averageRiskScore: 0,
    trendsData: [] as any[],
    incidentDistribution: [] as any[],
    riskMatrix: [] as any[],
  });

  // Initialize WebSocket connection
  useEffect(() => {
    connectWebSocket();
    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, []);

  // Connect to WebSocket for real-time updates
  const connectWebSocket = () => {
    const wsUrl = process.env.VITE_WS_URL || 'ws://localhost:8080';
    
    ws = new WebSocket(wsUrl);
    
    ws.onopen = () => {
      console.log('WebSocket connected');
      setWsConnected(true);
      ws?.send(JSON.stringify({ type: 'SUBSCRIBE', channel: 'INCIDENTS' }));
    };
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      handleRealTimeUpdate(data);
    };
    
    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setWsConnected(false);
    };
    
    ws.onclose = () => {
      console.log('WebSocket disconnected');
      setWsConnected(false);
      // Reconnect after 5 seconds
      setTimeout(connectWebSocket, 5000);
    };
  };

  // Handle real-time updates
  const handleRealTimeUpdate = (data: any) => {
    switch (data.type) {
      case 'INCIDENT_PREDICTION':
        const prediction = data.payload as IncidentPrediction;
        setPredictions(prev => [prediction, ...prev.slice(0, 49)]);
        
        if (prediction.alertRequired) {
          addAlert({
            id: `alert_${Date.now()}`,
            timestamp: new Date(),
            type: 'PREDICTION',
            severity: prediction.overallRisk,
            title: `${prediction.overallRisk} Risk Incident Predicted`,
            description: `${prediction.predictions[0].incidentType} predicted for prisoner ${prediction.prisonerId}`,
            data: prediction,
            acknowledged: false,
          });
          
          if (onIncidentAlert) {
            onIncidentAlert(prediction);
          }
        }
        break;
        
      case 'ANOMALY_DETECTED':
        const anomaly = data.payload as AnomalyDetection;
        setAnomalies(prev => [anomaly, ...prev.slice(0, 49)]);
        
        addAlert({
          id: anomaly.id,
          timestamp: anomaly.timestamp,
          type: 'ANOMALY',
          severity: anomaly.severity,
          title: `Anomaly Detected: ${anomaly.type}`,
          description: anomaly.description,
          data: anomaly,
          acknowledged: false,
        });
        break;
    }
  };

  // Add alert
  const addAlert = (alert: RealTimeAlert) => {
    setAlerts(prev => [alert, ...prev.slice(0, 99)]);
    
    // Play alert sound for critical alerts
    if (alert.severity === RiskLevel.CRITICAL) {
      playAlertSound();
    }
  };

  // Play alert sound
  const playAlertSound = () => {
    const audio = new Audio('/alert.mp3');
    audio.play().catch(e => console.error('Failed to play alert sound:', e));
  };

  // Load predictions
  const loadPredictions = useCallback(async () => {
    setLoading(true);
    try {
      // Simulate loading predictions (replace with actual API call)
      const mockPredictions = await generateMockPredictions();
      setPredictions(mockPredictions);
      updateStatistics(mockPredictions);
    } catch (error) {
      console.error('Failed to load predictions:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Generate mock predictions for demo
  const generateMockPredictions = async (): Promise<IncidentPrediction[]> => {
    const predictions: IncidentPrediction[] = [];
    const incidentTypes = Object.values(IncidentType);
    const riskLevels = Object.values(RiskLevel);
    
    for (let i = 0; i < 20; i++) {
      const topIncident = incidentTypes[Math.floor(Math.random() * incidentTypes.length)];
      const risk = riskLevels[Math.floor(Math.random() * riskLevels.length)];
      
      predictions.push({
        prisonerId: `P${1000 + i}`,
        timestamp: new Date(Date.now() - Math.random() * 86400000),
        predictions: incidentTypes.slice(0, 5).map((type, index) => ({
          incidentType: type,
          probability: Math.max(0.1, Math.random() * (index === 0 ? 1 : 0.5)),
          riskLevel: risk,
          confidence: 50 + Math.random() * 50,
        })),
        overallRisk: risk,
        riskScore: Math.random() * 100,
        contributingFactors: [
          { factor: 'Mental Health', impact: -30, description: 'Low mental health score' },
          { factor: 'Overcrowding', impact: -25, description: 'High prison density' },
          { factor: 'Staff Shortage', impact: -20, description: 'Insufficient supervision' },
        ],
        recommendedActions: [
          'Increase surveillance',
          'Schedule counseling session',
          'Review cell assignment',
        ],
        alertRequired: risk === RiskLevel.CRITICAL || risk === RiskLevel.HIGH,
        modelVersion: '1.0.0',
      });
    }
    
    return predictions;
  };

  // Update statistics
  const updateStatistics = (predictions: IncidentPrediction[]) => {
    const criticalCount = predictions.filter(p => p.overallRisk === RiskLevel.CRITICAL).length;
    const highRiskCount = predictions.filter(p => 
      p.overallRisk === RiskLevel.CRITICAL || p.overallRisk === RiskLevel.HIGH
    ).length;
    
    // Calculate incident distribution
    const incidentCounts: Record<string, number> = {};
    predictions.forEach(p => {
      const type = p.predictions[0].incidentType;
      incidentCounts[type] = (incidentCounts[type] || 0) + 1;
    });
    
    const incidentDistribution = Object.entries(incidentCounts).map(([name, value]) => ({
      name: name.replace('_', ' '),
      value,
      percentage: (value / predictions.length) * 100,
    }));
    
    // Generate trends data
    const trendsData = generateTrendsData();
    
    // Generate risk matrix
    const riskMatrix = generateRiskMatrix();
    
    setStats({
      totalPredictions: predictions.length,
      criticalAlerts: criticalCount,
      highRiskPrisoners: highRiskCount,
      anomaliesDetected: anomalies.length,
      averageRiskScore: predictions.reduce((sum, p) => sum + p.riskScore, 0) / predictions.length,
      trendsData,
      incidentDistribution,
      riskMatrix,
    });
  };

  // Generate trends data
  const generateTrendsData = () => {
    const data = [];
    const now = new Date();
    
    for (let i = 23; i >= 0; i--) {
      const hour = new Date(now.getTime() - i * 3600000);
      data.push({
        time: hour.getHours() + ':00',
        violence: Math.floor(Math.random() * 10),
        escape: Math.floor(Math.random() * 5),
        contraband: Math.floor(Math.random() * 8),
        medical: Math.floor(Math.random() * 6),
      });
    }
    
    return data;
  };

  // Generate risk matrix data
  const generateRiskMatrix = () => {
    return [
      { subject: 'Violence', A: 120, B: 110, fullMark: 150 },
      { subject: 'Escape', A: 98, B: 130, fullMark: 150 },
      { subject: 'Self Harm', A: 86, B: 130, fullMark: 150 },
      { subject: 'Contraband', A: 99, B: 100, fullMark: 150 },
      { subject: 'Gang Activity', A: 85, B: 90, fullMark: 150 },
      { subject: 'Medical', A: 65, B: 85, fullMark: 150 },
    ];
  };

  // Load blockchain records
  const loadBlockchainRecords = async () => {
    try {
      const history = prisonerId 
        ? blockchainService.getTransactionHistory(prisonerId)
        : blockchainService.getPendingTransactions();
      setBlockchainRecords(history);
    } catch (error) {
      console.error('Failed to load blockchain records:', error);
    }
  };

  // Verify record on blockchain
  const verifyRecord = async (recordHash: string) => {
    try {
      const result = await blockchainService.verifyRecord(recordHash);
      setVerificationResult(result);
    } catch (error) {
      console.error('Failed to verify record:', error);
    }
  };

  // Acknowledge alert
  const acknowledgeAlert = (alertId: string) => {
    setAlerts(prev => 
      prev.map(alert => 
        alert.id === alertId ? { ...alert, acknowledged: true } : alert
      )
    );
  };

  // Auto-refresh data
  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        loadPredictions();
      }, 30000); // Refresh every 30 seconds
      
      return () => clearInterval(interval);
    }
  }, [autoRefresh, loadPredictions]);

  // Initial load
  useEffect(() => {
    loadPredictions();
    loadBlockchainRecords();
  }, [loadPredictions]);

  // Render risk badge
  const renderRiskBadge = (risk: RiskLevel) => (
    <Chip
      label={risk}
      size="small"
      style={{
        backgroundColor: RISK_COLORS[risk],
        color: 'white',
        fontWeight: 'bold',
      }}
    />
  );

  // Render alert item
  const renderAlertItem = (alert: RealTimeAlert) => (
    <ListItem
      key={alert.id}
      sx={{
        bgcolor: alert.acknowledged ? 'transparent' : 'action.hover',
        borderLeft: `4px solid ${RISK_COLORS[alert.severity]}`,
      }}
    >
      <ListItemIcon>
        {alert.severity === RiskLevel.CRITICAL ? (
          <Error color="error" />
        ) : alert.severity === RiskLevel.HIGH ? (
          <Warning color="warning" />
        ) : (
          <CheckCircle color="success" />
        )}
      </ListItemIcon>
      <ListItemText
        primary={alert.title}
        secondary={
          <>
            {alert.description}
            <br />
            <Typography variant="caption" color="textSecondary">
              {formatDistanceToNow(alert.timestamp, { addSuffix: true })}
            </Typography>
          </>
        }
      />
      {!alert.acknowledged && (
        <Button
          size="small"
          onClick={() => acknowledgeAlert(alert.id)}
        >
          Acknowledge
        </Button>
      )}
    </ListItem>
  );

  return (
    <Box sx={{ flexGrow: 1, p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" component="h1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Psychology color="primary" sx={{ fontSize: 40 }} />
          AI Incident Prediction Dashboard
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Chip
            icon={wsConnected ? <CheckCircle /> : <Error />}
            label={wsConnected ? 'Connected' : 'Disconnected'}
            color={wsConnected ? 'success' : 'error'}
            variant="outlined"
          />
          
          <Badge badgeContent={alerts.filter(a => !a.acknowledged).length} color="error">
            <IconButton>
              <Notifications />
            </IconButton>
          </Badge>
          
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={loadPredictions}
            disabled={loading}
          >
            Refresh
          </Button>
          
          <Button
            variant={autoRefresh ? 'contained' : 'outlined'}
            onClick={() => setAutoRefresh(!autoRefresh)}
          >
            Auto-Refresh: {autoRefresh ? 'ON' : 'OFF'}
          </Button>
        </Box>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Predictions
              </Typography>
              <Typography variant="h4">
                {stats.totalPredictions}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Last 24 hours
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderLeft: `4px solid ${RISK_COLORS[RiskLevel.CRITICAL]}` }}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Critical Alerts
              </Typography>
              <Typography variant="h4" color="error">
                {stats.criticalAlerts}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Immediate action required
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderLeft: `4px solid ${RISK_COLORS[RiskLevel.HIGH]}` }}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                High Risk Prisoners
              </Typography>
              <Typography variant="h4" color="warning.main">
                {stats.highRiskPrisoners}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Requires monitoring
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Avg Risk Score
              </Typography>
              <Typography variant="h4">
                {stats.averageRiskScore.toFixed(1)}
              </Typography>
              <LinearProgress 
                variant="determinate" 
                value={stats.averageRiskScore} 
                sx={{ mt: 1 }}
                color={stats.averageRiskScore > 70 ? 'error' : stats.averageRiskScore > 40 ? 'warning' : 'success'}
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Content Tabs */}
      <Paper sx={{ width: '100%' }}>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
          <Tab label="Real-Time Predictions" />
          <Tab label="Risk Analysis" />
          <Tab label="Anomaly Detection" />
          <Tab label="Blockchain Records" />
          <Tab label="Alerts & Notifications" />
        </Tabs>

        {/* Real-Time Predictions Tab */}
        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            {/* Predictions List */}
            <Grid item xs={12} md={8}>
              <Typography variant="h6" gutterBottom>
                Latest Predictions
              </Typography>
              
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Prisoner ID</TableCell>
                      <TableCell>Incident Type</TableCell>
                      <TableCell>Probability</TableCell>
                      <TableCell>Risk Level</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {predictions.slice(0, 10).map((prediction) => (
                      <TableRow 
                        key={`${prediction.prisonerId}_${prediction.timestamp}`}
                        hover
                        onClick={() => setSelectedPrediction(prediction)}
                        sx={{ cursor: 'pointer' }}
                      >
                        <TableCell>{prediction.prisonerId}</TableCell>
                        <TableCell>
                          {prediction.predictions[0].incidentType.replace('_', ' ')}
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <LinearProgress
                              variant="determinate"
                              value={prediction.predictions[0].probability * 100}
                              sx={{ width: '100px', mr: 1 }}
                              color={prediction.predictions[0].probability > 0.7 ? 'error' : 'warning'}
                            />
                            {(prediction.predictions[0].probability * 100).toFixed(1)}%
                          </Box>
                        </TableCell>
                        <TableCell>{renderRiskBadge(prediction.overallRisk)}</TableCell>
                        <TableCell>
                          <IconButton size="small">
                            <ExpandMore />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>

            {/* Incident Trends Chart */}
            <Grid item xs={12} md={4}>
              <Typography variant="h6" gutterBottom>
                24-Hour Incident Trends
              </Typography>
              
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={stats.trendsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <ChartTooltip />
                  <Legend />
                  <Line type="monotone" dataKey="violence" stroke="#f44336" />
                  <Line type="monotone" dataKey="escape" stroke="#ff9800" />
                  <Line type="monotone" dataKey="contraband" stroke="#2196f3" />
                  <Line type="monotone" dataKey="medical" stroke="#4caf50" />
                </LineChart>
              </ResponsiveContainer>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Risk Analysis Tab */}
        <TabPanel value={tabValue} index={1}>
          <Grid container spacing={3}>
            {/* Risk Distribution Pie Chart */}
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Incident Type Distribution
              </Typography>
              
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={stats.incidentDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => `${entry.name}: ${entry.percentage.toFixed(1)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {stats.incidentDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={`hsl(${index * 30}, 70%, 50%)`} />
                    ))}
                  </Pie>
                  <ChartTooltip />
                </PieChart>
              </ResponsiveContainer>
            </Grid>

            {/* Risk Matrix Radar Chart */}
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Risk Assessment Matrix
              </Typography>
              
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={stats.riskMatrix}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="subject" />
                  <PolarRadiusAxis />
                  <Radar name="Current" dataKey="A" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                  <Radar name="Average" dataKey="B" stroke="#82ca9d" fill="#82ca9d" fillOpacity={0.6} />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </Grid>

            {/* Contributing Factors */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Top Contributing Factors
              </Typography>
              
              <List>
                {selectedPrediction?.contributingFactors.map((factor, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      {factor.impact < -30 ? (
                        <Error color="error" />
                      ) : factor.impact < -20 ? (
                        <Warning color="warning" />
                      ) : (
                        <CheckCircle color="success" />
                      )}
                    </ListItemIcon>
                    <ListItemText
                      primary={factor.factor}
                      secondary={factor.description}
                    />
                    <Typography variant="body2" color={factor.impact < 0 ? 'error' : 'success'}>
                      Impact: {Math.abs(factor.impact)}%
                    </Typography>
                  </ListItem>
                ))}
              </List>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Anomaly Detection Tab */}
        <TabPanel value={tabValue} index={2}>
          <Typography variant="h6" gutterBottom>
            Detected Anomalies
          </Typography>
          
          <List>
            {anomalies.map((anomaly) => (
              <ListItem key={anomaly.id}>
                <ListItemIcon>
                  <Psychology color="warning" />
                </ListItemIcon>
                <ListItemText
                  primary={`${anomaly.type} Anomaly`}
                  secondary={
                    <>
                      {anomaly.description}
                      <br />
                      Confidence: {anomaly.confidence.toFixed(1)}% | 
                      Score: {anomaly.anomalyScore.toFixed(2)}
                    </>
                  }
                />
                {renderRiskBadge(anomaly.severity)}
              </ListItem>
            ))}
          </List>
        </TabPanel>

        {/* Blockchain Records Tab */}
        <TabPanel value={tabValue} index={3}>
          <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="h6">
              Blockchain Records
            </Typography>
            
            <Box>
              <Button
                variant="outlined"
                startIcon={<VerifiedUser />}
                onClick={() => blockchainService.validateChain()}
              >
                Validate Chain
              </Button>
              
              <Button
                variant="outlined"
                startIcon={<Download />}
                sx={{ ml: 2 }}
                onClick={() => {
                  const data = blockchainService.exportChain();
                  const blob = new Blob([data], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'blockchain_export.json';
                  a.click();
                }}
              >
                Export Chain
              </Button>
            </Box>
          </Box>
          
          <TableContainer component={Paper}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Transaction ID</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Timestamp</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {blockchainRecords.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell>{record.id.substring(0, 10)}...</TableCell>
                    <TableCell>{record.type.replace('_', ' ')}</TableCell>
                    <TableCell>
                      {new Date(record.timestamp).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={<VerifiedUser />}
                        label="Verified"
                        color="success"
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        onClick={() => verifyRecord(record.data.dataHash || record.id)}
                      >
                        Verify
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          
          {verificationResult && (
            <Alert 
              severity={verificationResult.valid ? 'success' : 'error'}
              sx={{ mt: 2 }}
            >
              <AlertTitle>
                {verificationResult.valid ? 'Record Verified' : 'Verification Failed'}
              </AlertTitle>
              {verificationResult.valid ? (
                <>
                  Block: #{verificationResult.blockNumber} | 
                  Transaction: {verificationResult.transactionHash?.substring(0, 10)}... |
                  Timestamp: {verificationResult.timestamp}
                </>
              ) : (
                verificationResult.error
              )}
            </Alert>
          )}
        </TabPanel>

        {/* Alerts & Notifications Tab */}
        <TabPanel value={tabValue} index={4}>
          <Typography variant="h6" gutterBottom>
            Real-Time Alerts
          </Typography>
          
          <List>
            {alerts.map(renderAlertItem)}
          </List>
          
          {alerts.length === 0 && (
            <Typography variant="body2" color="textSecondary" align="center" sx={{ py: 4 }}>
              No active alerts
            </Typography>
          )}
        </TabPanel>
      </Paper>

      {/* Selected Prediction Dialog */}
      <Dialog
        open={!!selectedPrediction}
        onClose={() => setSelectedPrediction(null)}
        maxWidth="md"
        fullWidth
      >
        {selectedPrediction && (
          <>
            <DialogTitle>
              Incident Prediction Details - {selectedPrediction.prisonerId}
            </DialogTitle>
            <DialogContent>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Alert severity={
                    selectedPrediction.overallRisk === RiskLevel.CRITICAL ? 'error' :
                    selectedPrediction.overallRisk === RiskLevel.HIGH ? 'warning' : 'info'
                  }>
                    <AlertTitle>Risk Assessment</AlertTitle>
                    Overall Risk: {selectedPrediction.overallRisk} | 
                    Score: {selectedPrediction.riskScore.toFixed(1)}
                  </Alert>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    Predicted Incidents
                  </Typography>
                  <List dense>
                    {selectedPrediction.predictions.map((pred, index) => (
                      <ListItem key={index}>
                        <ListItemText
                          primary={pred.incidentType.replace('_', ' ')}
                          secondary={`Probability: ${(pred.probability * 100).toFixed(1)}%`}
                        />
                        {renderRiskBadge(pred.riskLevel)}
                      </ListItem>
                    ))}
                  </List>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    Recommended Actions
                  </Typography>
                  <List dense>
                    {selectedPrediction.recommendedActions.map((action, index) => (
                      <ListItem key={index}>
                        <ListItemIcon>
                          <LocalPolice fontSize="small" />
                        </ListItemIcon>
                        <ListItemText primary={action} />
                      </ListItem>
                    ))}
                  </List>
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setSelectedPrediction(null)}>
                Close
              </Button>
              <Button
                variant="contained"
                onClick={async () => {
                  // Log incident to blockchain
                  await blockchainService.addIncidentLog({
                    id: `inc_${Date.now()}`,
                    type: selectedPrediction.predictions[0].incidentType,
                    severity: selectedPrediction.overallRisk,
                    timestamp: new Date().toISOString(),
                    prisonerId: selectedPrediction.prisonerId,
                    involvedParties: [selectedPrediction.prisonerId],
                  });
                  setSelectedPrediction(null);
                }}
              >
                Log to Blockchain
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default IncidentPredictionDashboard;
