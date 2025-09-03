import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { Alert, AlertDescription } from './ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { 
  Bot, 
  Send, 
  Mic, 
  MicOff, 
  Brain, 
  Users, 
  Camera, 
  AlertTriangle, 
  FileText, 
  Settings, 
  Zap,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  Star,
  TrendingUp,
  Shield,
  Activity,
  MessageSquare,
  BarChart,
  Wrench,
  Database
} from 'lucide-react';
import { api } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  type?: 'text' | 'analysis' | 'alert' | 'recommendation';
  metadata?: {
    confidence?: number;
    category?: string;
    actionItems?: string[];
    relatedData?: any;
    provider?: string;
    model?: string;
    tokens?: number;
    responseTime?: number;
  };
}

interface AIModel {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'training' | 'maintenance';
  accuracy: number;
  lastUpdate: string;
  category: 'security' | 'behavior' | 'predictive' | 'operational';
}

interface LLMConfiguration {
  id: string;
  name: string;
  description: string;
  provider: string;
  model: string;
  systemPrompt: string;
  useCase: 'security' | 'behavior' | 'predictive' | 'operational' | 'emergency' | 'general';
  active: boolean;
}

export function AIAssistant() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [selectedConfiguration, setSelectedConfiguration] = useState('general');
  const [aiModels, setAiModels] = useState<AIModel[]>([]);
  const [llmConfigurations, setLlmConfigurations] = useState<LLMConfiguration[]>([]);
  const [systemInsights, setSystemInsights] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadAIData();
    initializeWelcomeMessage();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadAIData = async () => {
    try {
      setLoading(true);
      
      // Load AI models, LLM configurations, and system insights
      const [modelsData, configsData, insightsData] = await Promise.all([
        api.getAIModels?.() || Promise.resolve([]),
        api.getLLMConfigurations?.() || Promise.resolve(getDefaultLLMConfigurations()),
        api.getSystemInsights?.() || Promise.resolve([])
      ]);

      setAiModels(modelsData.length > 0 ? modelsData : getDefaultAIModels());
      setLlmConfigurations(configsData);
      setSystemInsights(insightsData);
    } catch (error) {
      console.error('Error loading AI data:', error);
      // Initialize with default data
      setAiModels(getDefaultAIModels());
      setLlmConfigurations(getDefaultLLMConfigurations());
      setSystemInsights([]);
    } finally {
      setLoading(false);
    }
  };

  const getDefaultLLMConfigurations = (): LLMConfiguration[] => [
    {
      id: '1',
      name: 'Security Analysis',
      description: 'AI configuration for security threat analysis',
      provider: 'openai',
      model: 'gpt-4o',
      systemPrompt: 'You are a specialized security analyst AI for prison management.',
      useCase: 'security',
      active: true
    },
    {
      id: '2',
      name: 'Behavioral Analysis',
      description: 'AI configuration for inmate behavioral analysis',
      provider: 'anthropic',
      model: 'claude-3-5-sonnet',
      systemPrompt: 'You are an expert behavioral analyst for correctional facilities.',
      useCase: 'behavior',
      active: true
    },
    {
      id: '3',
      name: 'Predictive Analytics',
      description: 'AI configuration for predicting incidents and trends',
      provider: 'google',
      model: 'gemini-1.5-pro',
      systemPrompt: 'You are a predictive analytics AI for prison management.',
      useCase: 'predictive',
      active: false
    },
    {
      id: '4',
      name: 'Emergency Response',
      description: 'AI configuration for emergency response coordination',
      provider: 'anthropic',
      model: 'claude-3-haiku',
      systemPrompt: 'You are an emergency response coordinator AI.',
      useCase: 'emergency',
      active: true
    },
    {
      id: '5',
      name: 'General Operations',
      description: 'AI configuration for general operational queries',
      provider: 'openai',
      model: 'gpt-3.5-turbo',
      systemPrompt: 'You are a helpful AI assistant for prison management operations.',
      useCase: 'general',
      active: true
    }
  ];

  const getDefaultAIModels = (): AIModel[] => [
    {
      id: 'face-recognition',
      name: 'Face Recognition v3.2',
      description: 'Advanced facial recognition and identification',
      status: 'active',
      accuracy: 98.7,
      lastUpdate: '2024-08-25',
      category: 'security'
    },
    {
      id: 'behavior-analysis',
      name: 'Behavior Analysis v4.0',
      description: 'Behavioral pattern analysis and risk assessment',
      status: 'active',
      accuracy: 94.3,
      lastUpdate: '2024-08-23',
      category: 'behavior'
    },
    {
      id: 'threat-detection',
      name: 'Threat Detection v2.8',
      description: 'Real-time threat and violence detection',
      status: 'active',
      accuracy: 96.1,
      lastUpdate: '2024-08-24',
      category: 'security'
    },
    {
      id: 'predictive-analytics',
      name: 'Predictive Analytics v1.5',
      description: 'Incident prediction and trend analysis',
      status: 'training',
      accuracy: 89.2,
      lastUpdate: '2024-08-22',
      category: 'predictive'
    }
  ];

  const initializeWelcomeMessage = () => {
    const welcomeMessage: Message = {
      id: 'welcome',
      content: `🤖 **AI Prison Management Assistant Online**

I'm your intelligent assistant for comprehensive prison management operations. I can help you with:

📊 **Analytics & Insights**: Real-time data analysis and trend identification
🔍 **Security Monitoring**: Threat assessment and incident prediction  
👥 **Inmate Management**: Behavioral analysis and risk assessment
📋 **Operational Efficiency**: Resource optimization and workflow suggestions
🚨 **Emergency Response**: Crisis management and response coordination

How can I assist you today?`,
      sender: 'ai',
      timestamp: new Date(),
      type: 'text'
    };

    setMessages([welcomeMessage]);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputMessage,
      sender: 'user',
      timestamp: new Date(),
      type: 'text'
    };

    setMessages(prev => [...prev, userMessage]);
    const messageContent = inputMessage;
    setInputMessage('');
    setIsTyping(true);

    try {
      // Get the selected LLM configuration
      const config = llmConfigurations.find(c => c.id === selectedConfiguration);
      const startTime = Date.now();
      
      if (config && config.active) {
        // Try to use real LLM API
        const response = await api.sendLLMMessage?.({
          message: messageContent,
          configurationId: selectedConfiguration,
          context: {
            userRole: user?.role,
            facility: 'Central Correctional Facility',
            timestamp: new Date().toISOString()
          }
        });

        if (response && response.success) {
          const aiResponse: Message = {
            id: Date.now().toString(),
            content: response.content,
            sender: 'ai',
            timestamp: new Date(),
            type: response.type || 'text',
            metadata: {
              confidence: response.confidence || 95,
              category: config.useCase,
              provider: config.provider,
              model: config.model,
              tokens: response.tokens,
              responseTime: Date.now() - startTime,
              actionItems: response.actionItems
            }
          };
          setMessages(prev => [...prev, aiResponse]);
        } else {
          // Fallback to simulated response
          const aiResponse = await generateSimulatedResponse(messageContent, config);
          setMessages(prev => [...prev, aiResponse]);
        }
      } else {
        // Use simulated response if no active configuration
        const aiResponse = await generateSimulatedResponse(messageContent);
        setMessages(prev => [...prev, aiResponse]);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      // Fallback to simulated response on error
      const aiResponse = await generateSimulatedResponse(messageContent);
      setMessages(prev => [...prev, aiResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  const generateSimulatedResponse = async (userInput: string, config?: LLMConfiguration): Promise<Message> => {
    const lowerInput = userInput.toLowerCase();
    
    // Security-related queries
    if (lowerInput.includes('security') || lowerInput.includes('threat') || lowerInput.includes('alert')) {
      return {
        id: Date.now().toString(),
        content: `🔐 **Security Analysis Report**

Based on current system data:

**Current Threat Level**: MODERATE
- 3 active security alerts requiring attention
- Perimeter sensors: All operational
- Camera network: 98.7% operational (2 cameras in maintenance)

**Recommendations**:
1. Review incident reports from Cell Block A (elevated activity)
2. Schedule maintenance for offline cameras CAM-003, CAM-012
3. Implement additional patrols during shift change (14:00-15:00)

**Predictive Insights**:
- 23% increase in minor infractions detected this week
- Behavioral patterns suggest potential conflict in Recreation Area

Would you like detailed analysis of any specific security area?`,
        sender: 'ai',
        timestamp: new Date(),
        type: 'analysis',
        metadata: {
          confidence: 94,
          category: 'security',
          actionItems: ['Review Cell Block A', 'Schedule camera maintenance', 'Increase patrol frequency'],
          provider: config?.provider || 'simulated',
          model: config?.model || 'demo-model',
          tokens: 450,
          responseTime: 1200 + Math.random() * 800
        }
      };
    }

    // Inmate management queries
    if (lowerInput.includes('inmate') || lowerInput.includes('behavior') || lowerInput.includes('risk')) {
      return {
        id: Date.now().toString(),
        content: `👥 **Inmate Management Insights**

**Population Overview**:
- Total Population: 847 inmates
- Risk Distribution: 12% High, 31% Medium, 57% Low
- Recent Behavioral Changes: 8 inmates flagged for review

**Key Findings**:
- Inmate #A2847: Elevated stress indicators detected
- Cell Block B: 15% reduction in disciplinary incidents this month
- Medical wing: 3 inmates require mental health evaluation

**AI Recommendations**:
1. Schedule counseling session for Inmate #A2847
2. Investigate positive behavioral changes in Cell Block B
3. Prioritize mental health assessments for flagged inmates

**Trend Analysis**:
📈 Overall compliance up 7% this quarter
🎯 Rehabilitation program participation: 78% completion rate

Need specific inmate profiles or behavioral analysis?`,
        sender: 'ai',
        timestamp: new Date(),
        type: 'analysis',
        metadata: {
          confidence: 91,
          category: 'behavior',
          actionItems: ['Schedule counseling', 'Review Cell Block B', 'Mental health assessments'],
          provider: config?.provider || 'simulated',
          model: config?.model || 'demo-model',
          tokens: 520,
          responseTime: 1500 + Math.random() * 600
        }
      };
    }

    // System status queries
    if (lowerInput.includes('system') || lowerInput.includes('status') || lowerInput.includes('performance')) {
      return {
        id: Date.now().toString(),
        content: `⚡ **System Performance Report**

**Current Status**: 🟢 OPTIMAL

**Infrastructure Health**:
- AI Processing: 95.2% efficiency
- Camera Network: 324/328 cameras online
- Storage Utilization: 67% (within normal range)
- Network Latency: Avg 1.3ms

**AI Model Performance**:
- Face Recognition: 98.7% accuracy
- Behavior Analysis: 94.3% accuracy  
- Threat Detection: 96.1% accuracy
- Predictive Analytics: 89.2% accuracy

**Optimization Suggestions**:
1. Archive footage older than 90 days (save 15% storage)
2. Update Edge Node Beta (offline for 25 minutes)
3. Calibrate cameras in low-light areas for better night vision

**Resource Allocation**:
📊 CPU Usage: 67% (optimal)
💾 Memory: 74% (good)
🌐 Bandwidth: 8.2 Gbps available

System performing within expected parameters. Any specific metrics you'd like me to analyze?`,
        sender: 'ai',
        timestamp: new Date(),
        type: 'analysis',
        metadata: {
          confidence: 97,
          category: 'operational',
          actionItems: ['Archive old footage', 'Update Edge Node Beta', 'Calibrate cameras'],
          provider: config?.provider || 'simulated',
          model: config?.model || 'demo-model',
          tokens: 380,
          responseTime: 900 + Math.random() * 400
        }
      };
    }

    // Emergency response queries
    if (lowerInput.includes('emergency') || lowerInput.includes('incident') || lowerInput.includes('crisis')) {
      return {
        id: Date.now().toString(),
        content: `🚨 **Emergency Response Protocol**

**Current Emergency Status**: 🟡 MODERATE ALERT

**Active Incidents**:
- Cell Block A: Aggressive behavior detected (CAM-001)
- Medical Wing: 1 medical emergency resolved
- Kitchen: Contraband alert under investigation

**Response Coordination**:
1. **Immediate**: Security team dispatched to Cell Block A
2. **Priority**: Medical staff on standby
3. **Investigation**: Kitchen search in progress

**AI Threat Assessment**:
- Probability of escalation: 23% (LOW-MEDIUM)
- Recommended response level: Standard Protocol
- Additional resources needed: None at this time

**Real-time Monitoring**:
📹 All cameras focused on incident areas
🚶 Personnel tracking: 8 officers on scene
📞 Emergency contacts: On standby

**Predictive Analysis**:
Based on historical data, similar incidents typically resolve within 15-20 minutes with current response protocol.

Do you need me to activate specific emergency protocols or provide detailed incident analysis?`,
        sender: 'ai',
        timestamp: new Date(),
        type: 'alert',
        metadata: {
          confidence: 89,
          category: 'emergency',
          actionItems: ['Monitor Cell Block A', 'Continue kitchen investigation', 'Maintain alert status'],
          provider: config?.provider || 'simulated',
          model: config?.model || 'demo-model',
          tokens: 420,
          responseTime: 800 + Math.random() * 300
        }
      };
    }

    // Default general response
    return {
      id: Date.now().toString(),
      content: `🤖 **AI Assistant Response**

I understand you're asking about: "${userInput}"

I can provide detailed assistance with:

🔍 **Security Operations**: Threat detection, incident analysis, surveillance monitoring
👥 **Inmate Management**: Behavioral analysis, risk assessment, population management  
📊 **System Analytics**: Performance metrics, predictive insights, optimization recommendations
🚨 **Emergency Response**: Crisis management, resource coordination, response protocols
⚙️ **Operational Efficiency**: Workflow optimization, resource allocation, maintenance scheduling

Please specify what type of analysis or assistance you need, and I'll provide detailed insights with actionable recommendations.

**Quick Commands**:
- "Security status" - Current threat assessment
- "Inmate analysis" - Population and behavior insights  
- "System performance" - Infrastructure health report
- "Emergency protocols" - Crisis management status

How can I help you manage operations more effectively?`,
      sender: 'ai',
      timestamp: new Date(),
      type: 'text',
      metadata: {
        confidence: 85,
        category: 'general',
        provider: config?.provider || 'simulated',
        model: config?.model || 'demo-model',
        tokens: 320,
        responseTime: 1000 + Math.random() * 500
      }
    };
  };

  const toggleVoiceInput = () => {
    setIsListening(!isListening);
    // Voice recognition would be implemented here
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getMessageIcon = (type: string) => {
    switch (type) {
      case 'analysis': return <TrendingUp className="h-4 w-4 text-blue-500" />;
      case 'alert': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'recommendation': return <Star className="h-4 w-4 text-yellow-500" />;
      default: return <Brain className="h-4 w-4 text-purple-500" />;
    }
  };

  const defaultAIModels: AIModel[] = [
    {
      id: 'face-recognition',
      name: 'Face Recognition v3.2',
      description: 'Advanced facial recognition and identification',
      status: 'active',
      accuracy: 98.7,
      lastUpdate: '2024-08-25',
      category: 'security'
    },
    {
      id: 'behavior-analysis',
      name: 'Behavior Analysis v4.0',
      description: 'Behavioral pattern analysis and risk assessment',
      status: 'active',
      accuracy: 94.3,
      lastUpdate: '2024-08-23',
      category: 'behavior'
    },
    {
      id: 'threat-detection',
      name: 'Threat Detection v2.8',
      description: 'Real-time threat and violence detection',
      status: 'active',
      accuracy: 96.1,
      lastUpdate: '2024-08-24',
      category: 'security'
    },
    {
      id: 'predictive-analytics',
      name: 'Predictive Analytics v1.5',
      description: 'Incident prediction and trend analysis',
      status: 'training',
      accuracy: 89.2,
      lastUpdate: '2024-08-22',
      category: 'predictive'
    }
  ];

  const displayModels = aiModels.length > 0 ? aiModels : defaultAIModels;

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-medium mb-2">AI Assistant</h1>
          <p className="text-muted-foreground">Loading AI systems...</p>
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
          <h1 className="text-2xl font-medium mb-2">AI Assistant</h1>
          <p className="text-muted-foreground">Intelligent prison management assistant powered by advanced AI</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="bg-green-50 text-green-700 border-green-200">
            <Activity className="h-3 w-3 mr-1" />
            Online
          </Badge>
          <Badge variant="outline">
            {messages.length - 1} conversations
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* AI Models Status */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              AI Models
            </CardTitle>
            <CardDescription>Active AI systems status</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {displayModels.map((model) => (
              <div key={model.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{model.name}</span>
                  <Badge 
                    variant={model.status === 'active' ? 'secondary' : 'outline'}
                    className={model.status === 'active' ? 'bg-green-50 text-green-700 border-green-200' : ''}
                  >
                    {model.status === 'active' ? <CheckCircle className="h-3 w-3 mr-1" /> : 
                     model.status === 'training' ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> :
                     <XCircle className="h-3 w-3 mr-1" />}
                    {model.status}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{model.description}</p>
                <div className="flex items-center justify-between text-xs">
                  <span>Accuracy: {model.accuracy}%</span>
                  <span className="text-muted-foreground">Updated: {model.lastUpdate}</span>
                </div>
                <Separator />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Main Chat Interface */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Bot className="h-5 w-5" />
                AI Conversation
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleVoiceInput}
                  className={isListening ? 'bg-red-50 border-red-200' : ''}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
                <Button variant="outline" size="sm" onClick={() => setMessages([])}>
                  Clear
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Messages */}
            <ScrollArea className="h-96 w-full border rounded-lg p-4">
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex gap-3 ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {message.sender === 'ai' && (
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                          {getMessageIcon(message.type || 'text')}
                        </div>
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] rounded-lg p-3 ${
                        message.sender === 'user'
                          ? 'bg-primary text-primary-foreground ml-auto'
                          : 'bg-muted'
                      }`}
                    >
                      <div className="whitespace-pre-line text-sm">{message.content}</div>
                      {message.metadata && (
                        <div className="mt-2 pt-2 border-t border-border/50">
                          <div className="flex items-center gap-2 text-xs">
                            {message.metadata.confidence && (
                              <Badge variant="outline" className="text-xs">
                                {message.metadata.confidence}% confidence
                              </Badge>
                            )}
                            {message.metadata.category && (
                              <Badge variant="outline" className="text-xs">
                                {message.metadata.category}
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}
                      <div className="text-xs opacity-75 mt-1">
                        {message.timestamp.toLocaleTimeString()}
                      </div>
                    </div>
                    {message.sender === 'user' && (
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <Users className="h-4 w-4" />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                
                {isTyping && (
                  <div className="flex gap-3 justify-start">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <Brain className="h-4 w-4 text-purple-500" />
                      </div>
                    </div>
                    <div className="bg-muted rounded-lg p-3">
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-foreground/60 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-foreground/60 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-foreground/60 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Input */}
            <div className="flex gap-2">
              <Input
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask about security, incidents, inmates, system status..."
                className="flex-1"
                disabled={isTyping}
              />
              <Button onClick={handleSendMessage} disabled={isTyping || !inputMessage.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setInputMessage('Security status report')}
              >
                <Shield className="h-3 w-3 mr-1" />
                Security Status
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setInputMessage('Inmate behavioral analysis')}
              >
                <Users className="h-3 w-3 mr-1" />
                Inmate Analysis
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setInputMessage('System performance metrics')}
              >
                <Activity className="h-3 w-3 mr-1" />
                System Metrics
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setInputMessage('Emergency response protocols')}
              >
                <AlertTriangle className="h-3 w-3 mr-1" />
                Emergency Protocols
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}