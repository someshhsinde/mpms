import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Textarea } from './ui/textarea';
import { Separator } from './ui/separator';
import { Alert, AlertDescription } from './ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { ScrollArea } from './ui/scroll-area';
import { 
  Brain, 
  Plus, 
  Edit3, 
  Trash2, 
  Save, 
  Key, 
  Zap, 
  Settings, 
  CheckCircle, 
  XCircle, 
  Loader2,
  AlertTriangle,
  RefreshCw,
  Eye,
  EyeOff,
  TestTube,
  Activity,
  BarChart,
  Clock,
  DollarSign,
  Globe,
  Shield,
  Code,
  MessageSquare,
  Server,
  Database
} from 'lucide-react';
import { api } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';

interface LLMProvider {
  id: string;
  name: string;
  displayName: string;
  description: string;
  baseUrl?: string;
  models: LLMModel[];
  status: 'active' | 'inactive' | 'error';
  apiKey?: string;
  configuration: {
    maxTokens: number;
    temperature: number;
    topP: number;
    frequencyPenalty: number;
    presencePenalty: number;
    timeout: number;
    retryAttempts: number;
  };
  pricing: {
    inputTokens: number;  // per 1M tokens
    outputTokens: number; // per 1M tokens
    currency: string;
  };
  limits: {
    requestsPerMinute: number;
    tokensPerMinute: number;
    tokensPerDay: number;
  };
  createdAt: string;
  updatedAt: string;
}

interface LLMModel {
  id: string;
  name: string;
  displayName: string;
  description: string;
  provider: string;
  contextLength: number;
  capabilities: string[];
  status: 'active' | 'inactive' | 'deprecated';
  version: string;
  specializations: string[];
  performanceMetrics: {
    accuracy: number;
    speed: number;
    reliability: number;
  };
}

interface LLMUsageStats {
  providerId: string;
  modelId: string;
  date: string;
  requestCount: number;
  inputTokens: number;
  outputTokens: number;
  cost: number;
  avgResponseTime: number;
  errorRate: number;
  successfulRequests: number;
  failedRequests: number;
}

interface LLMConfiguration {
  id: string;
  name: string;
  description: string;
  provider: string;
  model: string;
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
  topP: number;
  frequencyPenalty: number;
  presencePenalty: number;
  stopSequences: string[];
  useCase: 'security' | 'behavior' | 'predictive' | 'operational' | 'emergency' | 'general';
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export function LLMAdminConsole() {
  const { user } = useAuth();
  const [providers, setProviders] = useState<LLMProvider[]>([]);
  const [configurations, setConfigurations] = useState<LLMConfiguration[]>([]);
  const [usageStats, setUsageStats] = useState<LLMUsageStats[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<string>('');
  const [editingProvider, setEditingProvider] = useState<LLMProvider | null>(null);
  const [editingConfig, setEditingConfig] = useState<LLMConfiguration | null>(null);
  const [showProviderDialog, setShowProviderDialog] = useState(false);
  const [showConfigDialog, setShowConfigDialog] = useState(false);
  const [showApiKey, setShowApiKey] = useState<{[key: string]: boolean}>({});
  const [testingProvider, setTestingProvider] = useState<string>('');
  const [testResults, setTestResults] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadLLMData();
  }, []);

  const loadLLMData = async () => {
    try {
      setLoading(true);
      
      const [providersData, configsData, statsData] = await Promise.all([
        api.getLLMProviders?.() || Promise.resolve(getDefaultProviders()),
        api.getLLMConfigurations?.() || Promise.resolve(getDefaultConfigurations()),
        api.getLLMUsageStats?.() || Promise.resolve(getDefaultStats())
      ]);

      setProviders(providersData);
      setConfigurations(configsData);
      setUsageStats(statsData);
    } catch (error) {
      console.error('Error loading LLM data:', error);
      // Initialize with default data
      setProviders(getDefaultProviders());
      setConfigurations(getDefaultConfigurations());
      setUsageStats(getDefaultStats());
    } finally {
      setLoading(false);
    }
  };

  const getDefaultProviders = (): LLMProvider[] => [
    {
      id: 'openai',
      name: 'openai',
      displayName: 'OpenAI',
      description: 'GPT models from OpenAI',
      baseUrl: 'https://api.openai.com/v1',
      models: [
        {
          id: 'gpt-4o',
          name: 'gpt-4o',
          displayName: 'GPT-4 Omni',
          description: 'Most advanced multimodal model',
          provider: 'openai',
          contextLength: 128000,
          capabilities: ['text', 'vision', 'function-calling'],
          status: 'active',
          version: '2024-08-06',
          specializations: ['analysis', 'reasoning', 'security'],
          performanceMetrics: { accuracy: 95, speed: 85, reliability: 98 }
        },
        {
          id: 'gpt-4-turbo',
          name: 'gpt-4-turbo',
          displayName: 'GPT-4 Turbo',
          description: 'Fast and capable GPT-4 model',
          provider: 'openai',
          contextLength: 128000,
          capabilities: ['text', 'function-calling'],
          status: 'active',
          version: '2024-04-09',
          specializations: ['analysis', 'planning', 'emergency'],
          performanceMetrics: { accuracy: 93, speed: 92, reliability: 97 }
        },
        {
          id: 'gpt-3.5-turbo',
          name: 'gpt-3.5-turbo',
          displayName: 'GPT-3.5 Turbo',
          description: 'Fast and efficient model for simple tasks',
          provider: 'openai',
          contextLength: 16385,
          capabilities: ['text', 'function-calling'],
          status: 'active',
          version: '0125',
          specializations: ['operational', 'general'],
          performanceMetrics: { accuracy: 87, speed: 98, reliability: 95 }
        }
      ],
      status: 'inactive',
      configuration: {
        maxTokens: 4096,
        temperature: 0.7,
        topP: 0.9,
        frequencyPenalty: 0,
        presencePenalty: 0,
        timeout: 30000,
        retryAttempts: 3
      },
      pricing: {
        inputTokens: 5.00,  // $5 per 1M input tokens
        outputTokens: 15.00, // $15 per 1M output tokens
        currency: 'USD'
      },
      limits: {
        requestsPerMinute: 500,
        tokensPerMinute: 30000,
        tokensPerDay: 2000000
      },
      createdAt: '2024-08-20',
      updatedAt: '2024-08-20'
    },
    {
      id: 'anthropic',
      name: 'anthropic',
      displayName: 'Anthropic',
      description: 'Claude models from Anthropic',
      baseUrl: 'https://api.anthropic.com/v1',
      models: [
        {
          id: 'claude-3-5-sonnet-20241022',
          name: 'claude-3-5-sonnet-20241022',
          displayName: 'Claude 3.5 Sonnet',
          description: 'Most intelligent model for complex tasks',
          provider: 'anthropic',
          contextLength: 200000,
          capabilities: ['text', 'vision', 'analysis'],
          status: 'active',
          version: '20241022',
          specializations: ['security', 'behavior', 'analysis'],
          performanceMetrics: { accuracy: 96, speed: 88, reliability: 99 }
        },
        {
          id: 'claude-3-haiku-20240307',
          name: 'claude-3-haiku-20240307',
          displayName: 'Claude 3 Haiku',
          description: 'Fastest model for simple tasks',
          provider: 'anthropic',
          contextLength: 200000,
          capabilities: ['text'],
          status: 'active',
          version: '20240307',
          specializations: ['operational', 'general'],
          performanceMetrics: { accuracy: 89, speed: 99, reliability: 96 }
        }
      ],
      status: 'inactive',
      configuration: {
        maxTokens: 4096,
        temperature: 0.7,
        topP: 0.9,
        frequencyPenalty: 0,
        presencePenalty: 0,
        timeout: 30000,
        retryAttempts: 3
      },
      pricing: {
        inputTokens: 3.00,
        outputTokens: 15.00,
        currency: 'USD'
      },
      limits: {
        requestsPerMinute: 200,
        tokensPerMinute: 40000,
        tokensPerDay: 1000000
      },
      createdAt: '2024-08-20',
      updatedAt: '2024-08-20'
    },
    {
      id: 'google',
      name: 'google',
      displayName: 'Google AI',
      description: 'Gemini models from Google',
      baseUrl: 'https://generativelanguage.googleapis.com/v1',
      models: [
        {
          id: 'gemini-1.5-pro',
          name: 'gemini-1.5-pro',
          displayName: 'Gemini 1.5 Pro',
          description: 'Advanced model with large context window',
          provider: 'google',
          contextLength: 1000000,
          capabilities: ['text', 'vision', 'code', 'function-calling'],
          status: 'active',
          version: '1.5',
          specializations: ['predictive', 'analysis', 'security'],
          performanceMetrics: { accuracy: 94, speed: 86, reliability: 95 }
        },
        {
          id: 'gemini-1.5-flash',
          name: 'gemini-1.5-flash',
          displayName: 'Gemini 1.5 Flash',
          description: 'Fast model for real-time applications',
          provider: 'google',
          contextLength: 1000000,
          capabilities: ['text', 'vision'],
          status: 'active',
          version: '1.5',
          specializations: ['operational', 'emergency'],
          performanceMetrics: { accuracy: 90, speed: 97, reliability: 94 }
        }
      ],
      status: 'inactive',
      configuration: {
        maxTokens: 4096,
        temperature: 0.7,
        topP: 0.9,
        frequencyPenalty: 0,
        presencePenalty: 0,
        timeout: 30000,
        retryAttempts: 3
      },
      pricing: {
        inputTokens: 2.50,
        outputTokens: 10.00,
        currency: 'USD'
      },
      limits: {
        requestsPerMinute: 300,
        tokensPerMinute: 32000,
        tokensPerDay: 1500000
      },
      createdAt: '2024-08-20',
      updatedAt: '2024-08-20'
    }
  ];

  const getDefaultConfigurations = (): LLMConfiguration[] => [
    {
      id: '1',
      name: 'Security Threat Analysis',
      description: 'AI configuration for analyzing security threats and incidents',
      provider: 'openai',
      model: 'gpt-4o',
      systemPrompt: 'You are a specialized security analyst AI for prison management. Analyze incidents, identify threats, assess risks, and provide actionable security recommendations. Always prioritize safety and provide clear, concise analysis.',
      temperature: 0.3,
      maxTokens: 2048,
      topP: 0.9,
      frequencyPenalty: 0.1,
      presencePenalty: 0.1,
      stopSequences: ['END_ANALYSIS'],
      useCase: 'security',
      active: true,
      createdAt: '2024-08-20',
      updatedAt: '2024-08-20'
    },
    {
      id: '2',
      name: 'Behavioral Analysis',
      description: 'AI configuration for inmate behavioral analysis and risk assessment',
      provider: 'anthropic',
      model: 'claude-3-5-sonnet-20241022',
      systemPrompt: 'You are an expert behavioral analyst for correctional facilities. Analyze inmate behavior patterns, assess risk levels, and provide insights for rehabilitation and safety. Focus on mental health indicators and behavioral changes.',
      temperature: 0.4,
      maxTokens: 3072,
      topP: 0.85,
      frequencyPenalty: 0,
      presencePenalty: 0,
      stopSequences: [],
      useCase: 'behavior',
      active: true,
      createdAt: '2024-08-20',
      updatedAt: '2024-08-20'
    },
    {
      id: '3',
      name: 'Predictive Analytics',
      description: 'AI configuration for predicting incidents and trends',
      provider: 'google',
      model: 'gemini-1.5-pro',
      systemPrompt: 'You are a predictive analytics AI for prison management. Analyze historical data, identify patterns, predict potential incidents, and recommend preventive measures. Use statistical analysis and trend identification.',
      temperature: 0.2,
      maxTokens: 4096,
      topP: 0.95,
      frequencyPenalty: 0.2,
      presencePenalty: 0.1,
      stopSequences: ['PREDICTION_END'],
      useCase: 'predictive',
      active: false,
      createdAt: '2024-08-20',
      updatedAt: '2024-08-20'
    },
    {
      id: '4',
      name: 'Emergency Response',
      description: 'AI configuration for emergency situation analysis and response coordination',
      provider: 'anthropic',
      model: 'claude-3-haiku-20240307',
      systemPrompt: 'You are an emergency response coordinator AI. Quickly assess emergency situations, provide immediate response protocols, coordinate resources, and ensure safety procedures are followed. Respond with urgency and clarity.',
      temperature: 0.1,
      maxTokens: 1024,
      topP: 0.9,
      frequencyPenalty: 0,
      presencePenalty: 0,
      stopSequences: ['EMERGENCY_END'],
      useCase: 'emergency',
      active: true,
      createdAt: '2024-08-20',
      updatedAt: '2024-08-20'
    },
    {
      id: '5',
      name: 'General Operations',
      description: 'AI configuration for general operational queries and assistance',
      provider: 'openai',
      model: 'gpt-3.5-turbo',
      systemPrompt: 'You are a helpful AI assistant for prison management operations. Provide information, answer questions, and assist with routine operational tasks. Be professional, accurate, and helpful.',
      temperature: 0.7,
      maxTokens: 2048,
      topP: 0.9,
      frequencyPenalty: 0,
      presencePenalty: 0,
      stopSequences: [],
      useCase: 'general',
      active: true,
      createdAt: '2024-08-20',
      updatedAt: '2024-08-20'
    }
  ];

  const getDefaultStats = (): LLMUsageStats[] => [
    {
      providerId: 'openai',
      modelId: 'gpt-4o',
      date: '2024-08-30',
      requestCount: 1247,
      inputTokens: 89432,
      outputTokens: 156789,
      cost: 2.89,
      avgResponseTime: 1847,
      errorRate: 0.02,
      successfulRequests: 1222,
      failedRequests: 25
    },
    {
      providerId: 'anthropic',
      modelId: 'claude-3-5-sonnet-20241022',
      date: '2024-08-30',
      requestCount: 892,
      inputTokens: 67541,
      outputTokens: 134567,
      cost: 2.22,
      avgResponseTime: 2134,
      errorRate: 0.01,
      successfulRequests: 883,
      failedRequests: 9
    }
  ];

  const handleSaveProvider = async (providerData: Partial<LLMProvider>) => {
    try {
      setSaving(true);
      
      if (editingProvider) {
        // Update existing provider
        const updatedProvider = { 
          ...editingProvider, 
          ...providerData, 
          updatedAt: new Date().toISOString() 
        };
        setProviders(prev => prev.map(p => p.id === editingProvider.id ? updatedProvider : p));
        
        // Save to backend
        await api.updateLLMProvider?.(updatedProvider);
      } else {
        // Create new provider
        const newProvider: LLMProvider = {
          id: Date.now().toString(),
          ...providerData as LLMProvider,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        setProviders(prev => [...prev, newProvider]);
        
        // Save to backend
        await api.createLLMProvider?.(newProvider);
      }

      setShowProviderDialog(false);
      setEditingProvider(null);
    } catch (error) {
      console.error('Error saving provider:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveConfiguration = async (configData: Partial<LLMConfiguration>) => {
    try {
      setSaving(true);
      
      if (editingConfig) {
        // Update existing configuration
        const updatedConfig = { 
          ...editingConfig, 
          ...configData, 
          updatedAt: new Date().toISOString() 
        };
        setConfigurations(prev => prev.map(c => c.id === editingConfig.id ? updatedConfig : c));
        
        // Save to backend
        await api.updateLLMConfiguration?.(updatedConfig);
      } else {
        // Create new configuration
        const newConfig: LLMConfiguration = {
          id: Date.now().toString(),
          ...configData as LLMConfiguration,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        setConfigurations(prev => [...prev, newConfig]);
        
        // Save to backend
        await api.createLLMConfiguration?.(newConfig);
      }

      setShowConfigDialog(false);
      setEditingConfig(null);
    } catch (error) {
      console.error('Error saving configuration:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleTestProvider = async (providerId: string) => {
    try {
      setTestingProvider(providerId);
      const provider = providers.find(p => p.id === providerId);
      if (!provider) return;

      // Test the provider with a simple request
      const testResponse = await api.testLLMProvider?.(providerId, {
        message: 'Hello, this is a test message to verify the API connection. Please respond with a confirmation.',
        model: provider.models[0]?.id
      });

      setTestResults({
        providerId,
        success: testResponse?.success || false,
        responseTime: testResponse?.responseTime || 0,
        error: testResponse?.error || null,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error testing provider:', error);
      setTestResults({
        providerId,
        success: false,
        responseTime: 0,
        error: error.message || 'Connection failed',
        timestamp: new Date().toISOString()
      });
    } finally {
      setTestingProvider('');
    }
  };

  const toggleApiKeyVisibility = (providerId: string) => {
    setShowApiKey(prev => ({
      ...prev,
      [providerId]: !prev[providerId]
    }));
  };

  const handleDeleteProvider = async (providerId: string) => {
    if (confirm('Are you sure you want to delete this provider? This will also delete all associated configurations.')) {
      setProviders(prev => prev.filter(p => p.id !== providerId));
      setConfigurations(prev => prev.filter(c => c.provider !== providerId));
      
      // Delete from backend
      await api.deleteLLMProvider?.(providerId);
    }
  };

  const handleDeleteConfiguration = async (configId: string) => {
    if (confirm('Are you sure you want to delete this configuration?')) {
      setConfigurations(prev => prev.filter(c => c.id !== configId));
      
      // Delete from backend
      await api.deleteLLMConfiguration?.(configId);
    }
  };

  const getUseCaseIcon = (useCase: string) => {
    switch (useCase) {
      case 'security': return <Shield className="h-4 w-4" />;
      case 'behavior': return <Brain className="h-4 w-4" />;
      case 'predictive': return <BarChart className="h-4 w-4" />;
      case 'emergency': return <AlertTriangle className="h-4 w-4" />;
      case 'operational': return <Settings className="h-4 w-4" />;
      default: return <MessageSquare className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-50 text-green-700 border-green-200';
      case 'inactive': return 'bg-gray-50 text-gray-700 border-gray-200';
      case 'error': return 'bg-red-50 text-red-700 border-red-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  // Check if user has super admin permissions
  const hasSuperAdminAccess = user?.role === 'super_admin' || user?.role === 'admin';

  if (!hasSuperAdminAccess) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-medium mb-2">LLM Admin Console</h1>
          <p className="text-muted-foreground">Access restricted to super administrators</p>
        </div>
        <Alert>
          <Shield className="h-4 w-4" />
          <AlertDescription>
            You don't have permission to access the LLM Admin Console. Contact your super administrator for access.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-medium mb-2">LLM Admin Console</h1>
          <p className="text-muted-foreground">Loading LLM configurations...</p>
        </div>
        <div className="animate-pulse space-y-4">
          <Card className="h-96"></Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium mb-2">LLM Admin Console</h1>
          <p className="text-muted-foreground">Manage AI language model providers, configurations, and integrations</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
            <Brain className="h-3 w-3 mr-1" />
            Super Admin
          </Badge>
          <Button variant="outline" size="sm" onClick={loadLLMData}>
            <RefreshCw className="h-3 w-3 mr-1" />
            Refresh
          </Button>
        </div>
      </div>

      <Tabs defaultValue="providers" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="providers">Providers</TabsTrigger>
          <TabsTrigger value="configurations">Configurations</TabsTrigger>
          <TabsTrigger value="usage">Usage & Analytics</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        {/* Providers Management */}
        <TabsContent value="providers" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-medium">LLM Providers</h2>
            <Dialog open={showProviderDialog} onOpenChange={setShowProviderDialog}>
              <DialogTrigger asChild>
                <Button onClick={() => setEditingProvider(null)}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add Provider
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingProvider ? 'Edit Provider' : 'Add New Provider'}
                  </DialogTitle>
                  <DialogDescription>
                    Configure LLM provider settings and API credentials
                  </DialogDescription>
                </DialogHeader>
                <ProviderForm
                  provider={editingProvider}
                  onSave={handleSaveProvider}
                  onCancel={() => {
                    setShowProviderDialog(false);
                    setEditingProvider(null);
                  }}
                  saving={saving}
                />
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {providers.map((provider) => (
              <Card key={provider.id} className="relative">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Brain className="h-5 w-5" />
                      </div>
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          {provider.displayName}
                          <Badge variant="outline" className={getStatusColor(provider.status)}>
                            {provider.status === 'active' ? <CheckCircle className="h-3 w-3 mr-1" /> : 
                             provider.status === 'error' ? <XCircle className="h-3 w-3 mr-1" /> : 
                             <Activity className="h-3 w-3 mr-1" />}
                            {provider.status}
                          </Badge>
                        </CardTitle>
                        <CardDescription>{provider.description}</CardDescription>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* API Key Status */}
                  <div className="flex items-center justify-between">
                    <Label>API Key</Label>
                    <div className="flex items-center gap-2">
                      <Badge variant={provider.apiKey ? 'secondary' : 'outline'} className="text-xs">
                        {provider.apiKey ? 'Configured' : 'Not Set'}
                      </Badge>
                      {provider.apiKey && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleApiKeyVisibility(provider.id)}
                        >
                          {showApiKey[provider.id] ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        </Button>
                      )}
                    </div>
                  </div>
                  
                  {provider.apiKey && showApiKey[provider.id] && (
                    <div className="bg-muted p-3 rounded-lg">
                      <code className="text-xs break-all">{provider.apiKey}</code>
                    </div>
                  )}

                  {/* Models */}
                  <div>
                    <Label className="text-sm">Available Models</Label>
                    <div className="mt-1 space-y-1">
                      {provider.models.slice(0, 3).map((model) => (
                        <div key={model.id} className="flex items-center justify-between text-xs">
                          <span>{model.displayName}</span>
                          <Badge variant="outline" className={getStatusColor(model.status)}>
                            {model.status}
                          </Badge>
                        </div>
                      ))}
                      {provider.models.length > 3 && (
                        <p className="text-xs text-muted-foreground">
                          +{provider.models.length - 3} more models
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Configuration Preview */}
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <Label>Max Tokens</Label>
                      <p className="text-muted-foreground">{provider.configuration.maxTokens}</p>
                    </div>
                    <div>
                      <Label>Temperature</Label>
                      <p className="text-muted-foreground">{provider.configuration.temperature}</p>
                    </div>
                    <div>
                      <Label>Requests/Min</Label>
                      <p className="text-muted-foreground">{provider.limits.requestsPerMinute}</p>
                    </div>
                    <div>
                      <Label>Timeout</Label>
                      <p className="text-muted-foreground">{provider.configuration.timeout}ms</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleTestProvider(provider.id)}
                      disabled={testingProvider === provider.id || !provider.apiKey}
                    >
                      {testingProvider === provider.id ? (
                        <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                      ) : (
                        <TestTube className="h-3 w-3 mr-1" />
                      )}
                      Test
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditingProvider(provider);
                        setShowProviderDialog(true);
                      }}
                    >
                      <Edit3 className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteProvider(provider.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>

                  {/* Test Results */}
                  {testResults && testResults.providerId === provider.id && (
                    <Alert className={testResults.success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
                      <div className="flex items-center gap-2">
                        {testResults.success ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-600" />
                        )}
                        <div className="flex-1">
                          <p className="text-sm font-medium">
                            {testResults.success ? 'Connection Successful' : 'Connection Failed'}
                          </p>
                          {testResults.success && (
                            <p className="text-xs text-muted-foreground">
                              Response time: {testResults.responseTime}ms
                            </p>
                          )}
                          {testResults.error && (
                            <p className="text-xs text-red-600">{testResults.error}</p>
                          )}
                        </div>
                      </div>
                    </Alert>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Configurations Management */}
        <TabsContent value="configurations" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-medium">AI Configurations</h2>
            <Dialog open={showConfigDialog} onOpenChange={setShowConfigDialog}>
              <DialogTrigger asChild>
                <Button onClick={() => setEditingConfig(null)}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add Configuration
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingConfig ? 'Edit Configuration' : 'Add New Configuration'}
                  </DialogTitle>
                  <DialogDescription>
                    Configure AI model settings for specific use cases
                  </DialogDescription>
                </DialogHeader>
                <ConfigurationForm
                  configuration={editingConfig}
                  providers={providers}
                  onSave={handleSaveConfiguration}
                  onCancel={() => {
                    setShowConfigDialog(false);
                    setEditingConfig(null);
                  }}
                  saving={saving}
                />
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {configurations.map((config) => (
              <Card key={config.id} className="relative">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        {getUseCaseIcon(config.useCase)}
                      </div>
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          {config.name}
                          <Badge variant={config.active ? 'secondary' : 'outline'} className="text-xs">
                            {config.active ? 'Active' : 'Inactive'}
                          </Badge>
                        </CardTitle>
                        <CardDescription>{config.description}</CardDescription>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <Label className="text-xs">Provider</Label>
                      <p className="text-muted-foreground">
                        {providers.find(p => p.id === config.provider)?.displayName || config.provider}
                      </p>
                    </div>
                    <div>
                      <Label className="text-xs">Model</Label>
                      <p className="text-muted-foreground">{config.model}</p>
                    </div>
                    <div>
                      <Label className="text-xs">Use Case</Label>
                      <p className="text-muted-foreground capitalize">{config.useCase}</p>
                    </div>
                    <div>
                      <Label className="text-xs">Max Tokens</Label>
                      <p className="text-muted-foreground">{config.maxTokens}</p>
                    </div>
                  </div>

                  <div>
                    <Label className="text-xs">System Prompt</Label>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-3">
                      {config.systemPrompt}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditingConfig(config);
                        setShowConfigDialog(true);
                      }}
                    >
                      <Edit3 className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteConfiguration(config.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Usage & Analytics */}
        <TabsContent value="usage" className="space-y-6">
          <h2 className="font-medium">Usage Analytics & Statistics</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Summary Cards */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-blue-500" />
                  <div>
                    <p className="text-sm font-medium">Total Requests</p>
                    <p className="text-2xl font-bold">{usageStats.reduce((sum, stat) => sum + stat.requestCount, 0).toLocaleString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Code className="h-4 w-4 text-green-500" />
                  <div>
                    <p className="text-sm font-medium">Tokens Used</p>
                    <p className="text-2xl font-bold">
                      {(usageStats.reduce((sum, stat) => sum + stat.inputTokens + stat.outputTokens, 0) / 1000).toFixed(1)}K
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-yellow-500" />
                  <div>
                    <p className="text-sm font-medium">Total Cost</p>
                    <p className="text-2xl font-bold">
                      ${usageStats.reduce((sum, stat) => sum + stat.cost, 0).toFixed(2)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-purple-500" />
                  <div>
                    <p className="text-sm font-medium">Avg Response</p>
                    <p className="text-2xl font-bold">
                      {(usageStats.reduce((sum, stat) => sum + stat.avgResponseTime, 0) / usageStats.length).toFixed(0)}ms
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Usage Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Provider Usage Details</CardTitle>
              <CardDescription>Detailed usage statistics by provider and model</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {usageStats.map((stat) => {
                  const provider = providers.find(p => p.id === stat.providerId);
                  const model = provider?.models.find(m => m.id === stat.modelId);
                  
                  return (
                    <div key={`${stat.providerId}-${stat.modelId}`} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{provider?.displayName || stat.providerId}</p>
                        <p className="text-sm text-muted-foreground">{model?.displayName || stat.modelId}</p>
                      </div>
                      <div className="grid grid-cols-4 gap-6 text-sm">
                        <div className="text-center">
                          <p className="font-medium">{stat.requestCount.toLocaleString()}</p>
                          <p className="text-xs text-muted-foreground">Requests</p>
                        </div>
                        <div className="text-center">
                          <p className="font-medium">{((stat.inputTokens + stat.outputTokens) / 1000).toFixed(1)}K</p>
                          <p className="text-xs text-muted-foreground">Tokens</p>
                        </div>
                        <div className="text-center">
                          <p className="font-medium">${stat.cost.toFixed(2)}</p>
                          <p className="text-xs text-muted-foreground">Cost</p>
                        </div>
                        <div className="text-center">
                          <p className="font-medium">{stat.avgResponseTime}ms</p>
                          <p className="text-xs text-muted-foreground">Avg Time</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant={stat.errorRate < 0.05 ? 'secondary' : 'destructive'} className="text-xs">
                          {(stat.errorRate * 100).toFixed(1)}% errors
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Global Settings */}
        <TabsContent value="settings" className="space-y-6">
          <h2 className="font-medium">Global LLM Settings</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Default Configuration</CardTitle>
                <CardDescription>Global default settings for all LLM requests</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Default Max Tokens</Label>
                    <Input type="number" defaultValue="4096" />
                  </div>
                  <div>
                    <Label>Default Temperature</Label>
                    <Input type="number" step="0.1" defaultValue="0.7" />
                  </div>
                  <div>
                    <Label>Request Timeout (ms)</Label>
                    <Input type="number" defaultValue="30000" />
                  </div>
                  <div>
                    <Label>Retry Attempts</Label>
                    <Input type="number" defaultValue="3" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Security & Compliance</CardTitle>
                <CardDescription>Security settings and compliance options</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Log All Requests</Label>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Enable Content Filtering</Label>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Encrypt API Keys</Label>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Rate Limiting</Label>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Monitoring & Alerts</CardTitle>
                <CardDescription>Configure monitoring and alert thresholds</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Error Rate Threshold (%)</Label>
                  <Input type="number" defaultValue="5" />
                </div>
                <div>
                  <Label>Response Time Threshold (ms)</Label>
                  <Input type="number" defaultValue="5000" />
                </div>
                <div>
                  <Label>Daily Cost Limit ($)</Label>
                  <Input type="number" defaultValue="100" />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Email Alerts</Label>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Data Retention</CardTitle>
                <CardDescription>Configure data retention policies</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Request Logs Retention (days)</Label>
                  <Input type="number" defaultValue="30" />
                </div>
                <div>
                  <Label>Usage Statistics Retention (days)</Label>
                  <Input type="number" defaultValue="365" />
                </div>
                <div>
                  <Label>Error Logs Retention (days)</Label>
                  <Input type="number" defaultValue="90" />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Auto-Archive Old Data</Label>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Provider Form Component
function ProviderForm({ 
  provider, 
  onSave, 
  onCancel, 
  saving 
}: { 
  provider: LLMProvider | null; 
  onSave: (data: Partial<LLMProvider>) => void; 
  onCancel: () => void; 
  saving: boolean; 
}) {
  const [formData, setFormData] = useState<Partial<LLMProvider>>(
    provider || {
      name: '',
      displayName: '',
      description: '',
      baseUrl: '',
      status: 'inactive',
      apiKey: '',
      configuration: {
        maxTokens: 4096,
        temperature: 0.7,
        topP: 0.9,
        frequencyPenalty: 0,
        presencePenalty: 0,
        timeout: 30000,
        retryAttempts: 3
      },
      pricing: {
        inputTokens: 0,
        outputTokens: 0,
        currency: 'USD'
      },
      limits: {
        requestsPerMinute: 100,
        tokensPerMinute: 10000,
        tokensPerDay: 100000
      },
      models: []
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Provider ID</Label>
          <Input
            id="name"
            value={formData.name || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="openai"
            required
          />
        </div>
        <div>
          <Label htmlFor="displayName">Display Name</Label>
          <Input
            id="displayName"
            value={formData.displayName || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, displayName: e.target.value }))}
            placeholder="OpenAI"
            required
          />
        </div>
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description || ''}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          placeholder="Provider description..."
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="baseUrl">Base URL</Label>
          <Input
            id="baseUrl"
            value={formData.baseUrl || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, baseUrl: e.target.value }))}
            placeholder="https://api.provider.com/v1"
          />
        </div>
        <div>
          <Label htmlFor="status">Status</Label>
          <Select 
            value={formData.status} 
            onValueChange={(value) => setFormData(prev => ({ ...prev, status: value as any }))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="error">Error</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="apiKey">API Key</Label>
        <Input
          id="apiKey"
          type="password"
          value={formData.apiKey || ''}
          onChange={(e) => setFormData(prev => ({ ...prev, apiKey: e.target.value }))}
          placeholder="Enter API key..."
        />
      </div>

      <Separator />

      <div>
        <h3 className="font-medium mb-4">Configuration</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Max Tokens</Label>
            <Input
              type="number"
              value={formData.configuration?.maxTokens || 4096}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                configuration: {
                  ...prev.configuration!,
                  maxTokens: parseInt(e.target.value)
                }
              }))}
            />
          </div>
          <div>
            <Label>Temperature</Label>
            <Input
              type="number"
              step="0.1"
              min="0"
              max="2"
              value={formData.configuration?.temperature || 0.7}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                configuration: {
                  ...prev.configuration!,
                  temperature: parseFloat(e.target.value)
                }
              }))}
            />
          </div>
          <div>
            <Label>Top P</Label>
            <Input
              type="number"
              step="0.1"
              min="0"
              max="1"
              value={formData.configuration?.topP || 0.9}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                configuration: {
                  ...prev.configuration!,
                  topP: parseFloat(e.target.value)
                }
              }))}
            />
          </div>
          <div>
            <Label>Timeout (ms)</Label>
            <Input
              type="number"
              value={formData.configuration?.timeout || 30000}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                configuration: {
                  ...prev.configuration!,
                  timeout: parseInt(e.target.value)
                }
              }))}
            />
          </div>
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="font-medium mb-4">Limits</h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <Label>Requests/Min</Label>
            <Input
              type="number"
              value={formData.limits?.requestsPerMinute || 100}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                limits: {
                  ...prev.limits!,
                  requestsPerMinute: parseInt(e.target.value)
                }
              }))}
            />
          </div>
          <div>
            <Label>Tokens/Min</Label>
            <Input
              type="number"
              value={formData.limits?.tokensPerMinute || 10000}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                limits: {
                  ...prev.limits!,
                  tokensPerMinute: parseInt(e.target.value)
                }
              }))}
            />
          </div>
          <div>
            <Label>Tokens/Day</Label>
            <Input
              type="number"
              value={formData.limits?.tokensPerDay || 100000}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                limits: {
                  ...prev.limits!,
                  tokensPerDay: parseInt(e.target.value)
                }
              }))}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-4">
        <Button type="submit" disabled={saving}>
          {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          <Save className="h-4 w-4 mr-2" />
          Save Provider
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

// Configuration Form Component
function ConfigurationForm({ 
  configuration, 
  providers, 
  onSave, 
  onCancel, 
  saving 
}: { 
  configuration: LLMConfiguration | null;
  providers: LLMProvider[];
  onSave: (data: Partial<LLMConfiguration>) => void; 
  onCancel: () => void; 
  saving: boolean; 
}) {
  const [formData, setFormData] = useState<Partial<LLMConfiguration>>(
    configuration || {
      name: '',
      description: '',
      provider: '',
      model: '',
      systemPrompt: '',
      temperature: 0.7,
      maxTokens: 2048,
      topP: 0.9,
      frequencyPenalty: 0,
      presencePenalty: 0,
      stopSequences: [],
      useCase: 'general',
      active: true
    }
  );

  const selectedProvider = providers.find(p => p.id === formData.provider);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Configuration Name</Label>
          <Input
            id="name"
            value={formData.name || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="Security Analysis Config"
            required
          />
        </div>
        <div>
          <Label htmlFor="useCase">Use Case</Label>
          <Select 
            value={formData.useCase} 
            onValueChange={(value) => setFormData(prev => ({ ...prev, useCase: value as any }))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="security">Security</SelectItem>
              <SelectItem value="behavior">Behavior Analysis</SelectItem>
              <SelectItem value="predictive">Predictive Analytics</SelectItem>
              <SelectItem value="operational">Operational</SelectItem>
              <SelectItem value="emergency">Emergency Response</SelectItem>
              <SelectItem value="general">General</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description || ''}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          placeholder="Configuration description..."
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="provider">Provider</Label>
          <Select 
            value={formData.provider} 
            onValueChange={(value) => setFormData(prev => ({ ...prev, provider: value, model: '' }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select provider" />
            </SelectTrigger>
            <SelectContent>
              {providers.filter(p => p.status === 'active').map(provider => (
                <SelectItem key={provider.id} value={provider.id}>
                  {provider.displayName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="model">Model</Label>
          <Select 
            value={formData.model} 
            onValueChange={(value) => setFormData(prev => ({ ...prev, model: value }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select model" />
            </SelectTrigger>
            <SelectContent>
              {selectedProvider?.models.filter(m => m.status === 'active').map(model => (
                <SelectItem key={model.id} value={model.id}>
                  {model.displayName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="systemPrompt">System Prompt</Label>
        <Textarea
          id="systemPrompt"
          value={formData.systemPrompt || ''}
          onChange={(e) => setFormData(prev => ({ ...prev, systemPrompt: e.target.value }))}
          placeholder="You are an AI assistant for prison management..."
          className="h-32"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Temperature</Label>
          <Input
            type="number"
            step="0.1"
            min="0"
            max="2"
            value={formData.temperature || 0.7}
            onChange={(e) => setFormData(prev => ({ ...prev, temperature: parseFloat(e.target.value) }))}
          />
        </div>
        <div>
          <Label>Max Tokens</Label>
          <Input
            type="number"
            value={formData.maxTokens || 2048}
            onChange={(e) => setFormData(prev => ({ ...prev, maxTokens: parseInt(e.target.value) }))}
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <Label>Active</Label>
        <Switch
          checked={formData.active || false}
          onCheckedChange={(checked) => setFormData(prev => ({ ...prev, active: checked }))}
        />
      </div>

      <div className="flex items-center gap-2 pt-4">
        <Button type="submit" disabled={saving}>
          {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          <Save className="h-4 w-4 mr-2" />
          Save Configuration
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}