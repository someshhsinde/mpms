import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { ScrollArea } from './ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { 
  MessageSquare, Send, Phone, Video, Mail, Bell, Users,
  Paperclip, Mic, Search, Filter, Settings, Plus, X,
  Circle, CheckCheck, Clock, AlertCircle, Shield, Star,
  Archive, Trash2, Forward, Reply, MoreVertical, Edit,
  PhoneCall, PhoneOff, VideoOff, Volume2, VolumeX,
  UserPlus, UserMinus, Info, Download, Upload, Flag,
  Hash, Lock, Unlock, Eye, EyeOff, Zap, Radio, Megaphone
} from 'lucide-react';

interface Message {
  id: string;
  conversationId: string;
  sender: User;
  content: string;
  timestamp: string;
  read: boolean;
  delivered: boolean;
  attachments?: Attachment[];
  replyTo?: string;
  edited?: boolean;
  priority?: 'normal' | 'high' | 'urgent';
}

interface Conversation {
  id: string;
  type: 'direct' | 'group' | 'channel' | 'broadcast';
  name: string;
  participants: User[];
  lastMessage?: Message;
  unreadCount: number;
  muted: boolean;
  pinned: boolean;
  archived: boolean;
}

interface User {
  id: string;
  name: string;
  role: string;
  department: string;
  avatar?: string;
  status: 'online' | 'away' | 'busy' | 'offline';
  badge?: string;
  lastSeen?: string;
}

interface Attachment {
  id: string;
  name: string;
  type: 'image' | 'document' | 'audio' | 'video';
  size: number;
  url: string;
}

interface Announcement {
  id: string;
  title: string;
  content: string;
  author: User;
  timestamp: string;
  priority: 'low' | 'normal' | 'high' | 'critical';
  department?: string;
  expiresAt?: string;
  acknowledged: number;
  total: number;
}

interface Channel {
  id: string;
  name: string;
  description: string;
  type: 'public' | 'private' | 'emergency';
  members: number;
  icon: string;
  lastActivity: string;
  unread: number;
}

export function CommunicationHub() {
  const [selectedConversation, setSelectedConversation] = useState<string>('conv-1');
  const [messageText, setMessageText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('messages');
  const [isTyping, setIsTyping] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<string[]>(['user-1', 'user-2', 'user-4']);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Mock users
  const users: User[] = [
    {
      id: 'user-1',
      name: 'Captain Miller',
      role: 'Security Chief',
      department: 'Security',
      status: 'online',
      badge: 'CHIEF'
    },
    {
      id: 'user-2',
      name: 'Dr. Sarah Chen',
      role: 'Medical Director',
      department: 'Medical',
      status: 'online'
    },
    {
      id: 'user-3',
      name: 'Officer Johnson',
      role: 'Correctional Officer',
      department: 'Security',
      status: 'away',
      lastSeen: '10 min ago'
    },
    {
      id: 'user-4',
      name: 'Lt. Anderson',
      role: 'Shift Supervisor',
      department: 'Operations',
      status: 'online'
    },
    {
      id: 'user-5',
      name: 'Warden Thompson',
      role: 'Facility Warden',
      department: 'Administration',
      status: 'busy',
      badge: 'WARDEN'
    }
  ];

  // Mock conversations
  const conversations: Conversation[] = [
    {
      id: 'conv-1',
      type: 'direct',
      name: 'Captain Miller',
      participants: [users[0]],
      lastMessage: {
        id: 'msg-1',
        conversationId: 'conv-1',
        sender: users[0],
        content: 'Security sweep completed. All clear in Block D.',
        timestamp: '2 min ago',
        read: false,
        delivered: true
      },
      unreadCount: 2,
      muted: false,
      pinned: true,
      archived: false
    },
    {
      id: 'conv-2',
      type: 'group',
      name: 'Emergency Response Team',
      participants: [users[0], users[1], users[3]],
      lastMessage: {
        id: 'msg-2',
        conversationId: 'conv-2',
        sender: users[1],
        content: 'Medical team on standby',
        timestamp: '15 min ago',
        read: true,
        delivered: true
      },
      unreadCount: 0,
      muted: false,
      pinned: true,
      archived: false
    },
    {
      id: 'conv-3',
      type: 'channel',
      name: '#general-operations',
      participants: users,
      lastMessage: {
        id: 'msg-3',
        conversationId: 'conv-3',
        sender: users[3],
        content: 'Shift change at 1800 hours',
        timestamp: '1 hour ago',
        read: true,
        delivered: true
      },
      unreadCount: 0,
      muted: false,
      pinned: false,
      archived: false
    },
    {
      id: 'conv-4',
      type: 'direct',
      name: 'Dr. Sarah Chen',
      participants: [users[1]],
      lastMessage: {
        id: 'msg-4',
        conversationId: 'conv-4',
        sender: users[1],
        content: 'Patient INM-045 requires immediate attention',
        timestamp: '30 min ago',
        read: true,
        delivered: true,
        priority: 'urgent'
      },
      unreadCount: 0,
      muted: false,
      pinned: false,
      archived: false
    }
  ];

  // Mock messages
  const messages: Message[] = [
    {
      id: 'msg-1',
      conversationId: 'conv-1',
      sender: users[0],
      content: 'Security sweep completed. All clear in Block D.',
      timestamp: '14:45',
      read: false,
      delivered: true
    },
    {
      id: 'msg-2',
      conversationId: 'conv-1',
      sender: users[0],
      content: 'K9 unit has finished their patrol route.',
      timestamp: '14:43',
      read: false,
      delivered: true
    },
    {
      id: 'msg-3',
      conversationId: 'conv-1',
      sender: { id: 'self', name: 'You', role: 'Administrator', department: 'Admin', status: 'online' },
      content: 'Acknowledged. Please maintain position until shift change.',
      timestamp: '14:40',
      read: true,
      delivered: true
    },
    {
      id: 'msg-4',
      conversationId: 'conv-1',
      sender: users[0],
      content: 'Copy that. Team Alpha holding position.',
      timestamp: '14:38',
      read: true,
      delivered: true
    }
  ];

  // Mock channels
  const channels: Channel[] = [
    {
      id: 'ch-1',
      name: 'general-operations',
      description: 'General operations and updates',
      type: 'public',
      members: 125,
      icon: 'Hash',
      lastActivity: '2 min ago',
      unread: 3
    },
    {
      id: 'ch-2',
      name: 'security-alerts',
      description: 'Security notifications and alerts',
      type: 'private',
      members: 45,
      icon: 'Shield',
      lastActivity: '15 min ago',
      unread: 0
    },
    {
      id: 'ch-3',
      name: 'emergency',
      description: 'Emergency communications only',
      type: 'emergency',
      members: 200,
      icon: 'AlertCircle',
      lastActivity: '2 hours ago',
      unread: 0
    },
    {
      id: 'ch-4',
      name: 'medical-staff',
      description: 'Medical department communications',
      type: 'private',
      members: 28,
      icon: 'Heart',
      lastActivity: '30 min ago',
      unread: 5
    },
    {
      id: 'ch-5',
      name: 'shift-handover',
      description: 'Shift change information',
      type: 'public',
      members: 89,
      icon: 'Clock',
      lastActivity: '1 hour ago',
      unread: 2
    }
  ];

  // Mock announcements
  const announcements: Announcement[] = [
    {
      id: 'ann-1',
      title: 'URGENT: Security Protocol Update',
      content: 'New security protocols are now in effect for all cell blocks. Please review the updated procedures immediately.',
      author: users[4],
      timestamp: '1 hour ago',
      priority: 'critical',
      acknowledged: 45,
      total: 125
    },
    {
      id: 'ann-2',
      title: 'Scheduled Maintenance Notice',
      content: 'The north gate security system will undergo maintenance tomorrow from 0200-0400 hours.',
      author: users[3],
      timestamp: '3 hours ago',
      priority: 'normal',
      department: 'Operations',
      acknowledged: 67,
      total: 89
    },
    {
      id: 'ann-3',
      title: 'Medical Staff Meeting',
      content: 'All medical staff are required to attend the quarterly review meeting on Friday at 1400 hours.',
      author: users[1],
      timestamp: '5 hours ago',
      priority: 'high',
      department: 'Medical',
      acknowledged: 22,
      total: 28
    }
  ];

  const sendMessage = () => {
    if (messageText.trim()) {
      console.log('Sending message:', messageText);
      setMessageText('');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'away': return 'bg-yellow-500';
      case 'busy': return 'bg-red-500';
      default: return 'bg-gray-400';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-600 bg-red-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'normal': return 'text-blue-600 bg-blue-100';
      case 'low': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-medium mb-2">Communication Hub</h1>
          <p className="text-muted-foreground">Internal messaging and announcements</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1">
            <Circle className={`h-2 w-2 fill-current ${getStatusColor('online')}`} />
            {onlineUsers.length} Online
          </Badge>
          <Button variant="outline" size="icon">
            <Bell className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="channels">Channels</TabsTrigger>
          <TabsTrigger value="announcements">Announcements</TabsTrigger>
          <TabsTrigger value="calls">Calls</TabsTrigger>
        </TabsList>

        <TabsContent value="messages" className="flex-1 flex gap-4 mt-4">
          {/* Conversations List */}
          <Card className="w-80 flex flex-col">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Conversations</CardTitle>
                <Button size="sm" variant="ghost">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="relative mt-2">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search conversations..."
                  className="pl-8"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </CardHeader>
            <CardContent className="flex-1 p-0">
              <ScrollArea className="h-full">
                <div className="space-y-1 p-3">
                  {conversations.map((conv) => (
                    <div
                      key={conv.id}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        selectedConversation === conv.id 
                          ? 'bg-accent' 
                          : 'hover:bg-accent/50'
                      }`}
                      onClick={() => setSelectedConversation(conv.id)}
                    >
                      <div className="flex items-start gap-3">
                        <div className="relative">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback>
                              {conv.type === 'channel' ? (
                                <Hash className="h-5 w-5" />
                              ) : conv.type === 'group' ? (
                                <Users className="h-5 w-5" />
                              ) : (
                                conv.name.split(' ').map(n => n[0]).join('')
                              )}
                            </AvatarFallback>
                          </Avatar>
                          {conv.type === 'direct' && (
                            <div className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-background ${
                              getStatusColor(conv.participants[0]?.status || 'offline')
                            }`} />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="font-medium text-sm truncate">{conv.name}</p>
                            <span className="text-xs text-muted-foreground">
                              {conv.lastMessage?.timestamp}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground truncate mt-1">
                            {conv.lastMessage?.content}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          {conv.pinned && <Star className="h-3 w-3 text-yellow-500" />}
                          {conv.unreadCount > 0 && (
                            <Badge variant="destructive" className="h-5 min-w-[20px] px-1">
                              {conv.unreadCount}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Messages Area */}
          <Card className="flex-1 flex flex-col">
            {selectedConversation && (
              <>
                {/* Chat Header */}
                <CardHeader className="pb-3 border-b">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback>
                          {conversations.find(c => c.id === selectedConversation)?.name
                            .split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">
                          {conversations.find(c => c.id === selectedConversation)?.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {conversations.find(c => c.id === selectedConversation)?.type === 'direct' 
                            ? `${conversations.find(c => c.id === selectedConversation)?.participants[0]?.role} • ${
                                conversations.find(c => c.id === selectedConversation)?.participants[0]?.status
                              }`
                            : `${conversations.find(c => c.id === selectedConversation)?.participants.length} members`
                          }
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="ghost">
                        <Phone className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <Video className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <Info className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                {/* Messages */}
                <CardContent className="flex-1 p-0">
                  <ScrollArea className="h-full p-4">
                    <div className="space-y-4">
                      {messages
                        .filter(m => m.conversationId === selectedConversation)
                        .map((message) => (
                          <div
                            key={message.id}
                            className={`flex ${
                              message.sender.id === 'self' ? 'justify-end' : 'justify-start'
                            }`}
                          >
                            <div className={`flex gap-2 max-w-[70%] ${
                              message.sender.id === 'self' ? 'flex-row-reverse' : ''
                            }`}>
                              {message.sender.id !== 'self' && (
                                <Avatar className="h-8 w-8">
                                  <AvatarFallback className="text-xs">
                                    {message.sender.name.split(' ').map(n => n[0]).join('')}
                                  </AvatarFallback>
                                </Avatar>
                              )}
                              <div className={`space-y-1 ${
                                message.sender.id === 'self' ? 'items-end' : ''
                              }`}>
                                {message.sender.id !== 'self' && (
                                  <p className="text-xs text-muted-foreground px-2">
                                    {message.sender.name}
                                  </p>
                                )}
                                <div className={`rounded-lg px-3 py-2 ${
                                  message.sender.id === 'self'
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-muted'
                                }`}>
                                  <p className="text-sm">{message.content}</p>
                                </div>
                                <div className="flex items-center gap-2 px-2">
                                  <span className="text-xs text-muted-foreground">
                                    {message.timestamp}
                                  </span>
                                  {message.sender.id === 'self' && (
                                    <CheckCheck className={`h-3 w-3 ${
                                      message.read ? 'text-blue-600' : 'text-muted-foreground'
                                    }`} />
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      {isTyping && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-xs">CM</AvatarFallback>
                          </Avatar>
                          <div className="bg-muted rounded-lg px-3 py-2">
                            <div className="flex gap-1">
                              <div className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce" />
                              <div className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce delay-100" />
                              <div className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce delay-200" />
                            </div>
                          </div>
                        </div>
                      )}
                      <div ref={messagesEndRef} />
                    </div>
                  </ScrollArea>
                </CardContent>

                {/* Message Input */}
                <div className="p-4 border-t">
                  <div className="flex items-end gap-2">
                    <Button size="icon" variant="ghost">
                      <Paperclip className="h-4 w-4" />
                    </Button>
                    <div className="flex-1">
                      <Textarea
                        placeholder="Type a message..."
                        className="min-h-[40px] max-h-[120px] resize-none"
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            sendMessage();
                          }
                        }}
                      />
                    </div>
                    <Button size="icon" variant="ghost">
                      <Mic className="h-4 w-4" />
                    </Button>
                    <Button size="icon" onClick={sendMessage}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </Card>

          {/* Online Users */}
          <Card className="w-64">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Team Members</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                <div className="space-y-3">
                  {users.map((user) => (
                    <div key={user.id} className="flex items-center gap-3">
                      <div className="relative">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {user.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-background ${
                          getStatusColor(user.status)
                        }`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{user.name}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {user.role}
                        </p>
                      </div>
                      {user.badge && (
                        <Badge variant="outline" className="text-xs">
                          {user.badge}
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="channels" className="flex-1">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Channels List */}
            <Card className="md:col-span-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Communication Channels</CardTitle>
                  <Button size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Channel
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {channels.map((channel) => (
                    <div key={channel.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 cursor-pointer">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${
                          channel.type === 'emergency' ? 'bg-red-100' :
                          channel.type === 'private' ? 'bg-blue-100' :
                          'bg-gray-100'
                        }`}>
                          {channel.icon === 'Hash' && <Hash className="h-5 w-5" />}
                          {channel.icon === 'Shield' && <Shield className="h-5 w-5" />}
                          {channel.icon === 'AlertCircle' && <AlertCircle className="h-5 w-5" />}
                          {channel.icon === 'Heart' && <Heart className="h-5 w-5" />}
                          {channel.icon === 'Clock' && <Clock className="h-5 w-5" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium">#{channel.name}</p>
                            {channel.type === 'private' && <Lock className="h-3 w-3" />}
                            {channel.type === 'emergency' && (
                              <Badge variant="destructive" className="text-xs">EMERGENCY</Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{channel.description}</p>
                          <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              {channel.members} members
                            </span>
                            <span>Last activity: {channel.lastActivity}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {channel.unread > 0 && (
                          <Badge variant="destructive">{channel.unread}</Badge>
                        )}
                        <Button size="sm" variant="outline">Join</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Channel Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Channel Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Total Channels</span>
                    <span className="font-medium">12</span>
                  </div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Active Channels</span>
                    <span className="font-medium">8</span>
                  </div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Emergency Channels</span>
                    <span className="font-medium text-red-600">2</span>
                  </div>
                </div>
                <Separator />
                <div>
                  <p className="text-sm font-medium mb-2">Most Active</p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Hash className="h-4 w-4" />
                      <span className="text-sm">general-operations</span>
                      <Badge variant="outline" className="text-xs ml-auto">342 msg/day</Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4" />
                      <span className="text-sm">security-alerts</span>
                      <Badge variant="outline" className="text-xs ml-auto">128 msg/day</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="announcements" className="flex-1">
          <div className="space-y-6">
            {/* Announcement Actions */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Select defaultValue="all">
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    <SelectItem value="security">Security</SelectItem>
                    <SelectItem value="medical">Medical</SelectItem>
                    <SelectItem value="operations">Operations</SelectItem>
                    <SelectItem value="admin">Administration</SelectItem>
                  </SelectContent>
                </Select>
                <Select defaultValue="all-priority">
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all-priority">All Priorities</SelectItem>
                    <SelectItem value="critical">Critical Only</SelectItem>
                    <SelectItem value="high">High & Above</SelectItem>
                    <SelectItem value="normal">Normal & Above</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button>
                <Megaphone className="h-4 w-4 mr-2" />
                New Announcement
              </Button>
            </div>

            {/* Announcements List */}
            <div className="space-y-4">
              {announcements.map((announcement) => (
                <Card key={announcement.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg ${
                          announcement.priority === 'critical' ? 'bg-red-100' :
                          announcement.priority === 'high' ? 'bg-orange-100' :
                          announcement.priority === 'normal' ? 'bg-blue-100' :
                          'bg-gray-100'
                        }`}>
                          <Megaphone className={`h-5 w-5 ${
                            announcement.priority === 'critical' ? 'text-red-600' :
                            announcement.priority === 'high' ? 'text-orange-600' :
                            announcement.priority === 'normal' ? 'text-blue-600' :
                            'text-gray-600'
                          }`} />
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium">{announcement.title}</h3>
                            <Badge className={getPriorityColor(announcement.priority)}>
                              {announcement.priority.toUpperCase()}
                            </Badge>
                            {announcement.department && (
                              <Badge variant="outline">{announcement.department}</Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            By {announcement.author.name} • {announcement.timestamp}
                          </p>
                        </div>
                      </div>
                      <Button size="sm" variant="ghost">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm mb-4">{announcement.content}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <CheckCheck className="h-4 w-4" />
                          {announcement.acknowledged}/{announcement.total} acknowledged
                        </span>
                        <div className="w-32">
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-primary"
                              style={{ width: `${(announcement.acknowledged / announcement.total) * 100}%` }}
                            />
                          </div>
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="calls" className="flex-1">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Active Calls */}
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Communication Lines</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Alert>
                    <Phone className="h-4 w-4" />
                    <AlertTitle>Active Call</AlertTitle>
                    <AlertDescription>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback>CM</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">Captain Miller</p>
                            <p className="text-xs">Security Channel • 00:03:45</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="destructive">
                            <PhoneOff className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline">
                            <Volume2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-gray-100 rounded-lg">
                          <Radio className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium">Command Channel</p>
                          <p className="text-sm text-muted-foreground">155.475 MHz • 12 active</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="gap-1">
                          <Circle className="h-2 w-2 fill-green-500" />
                          Active
                        </Badge>
                        <Button size="sm" variant="outline">Connect</Button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-gray-100 rounded-lg">
                          <Radio className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium">Emergency Line</p>
                          <p className="text-sm text-muted-foreground">Direct line • Priority</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="gap-1">
                          <Circle className="h-2 w-2 fill-gray-400" />
                          Standby
                        </Badge>
                        <Button size="sm" variant="outline">Connect</Button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-gray-100 rounded-lg">
                          <Video className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium">Video Conference</p>
                          <p className="text-sm text-muted-foreground">Meeting Room A</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="gap-1">
                          <Circle className="h-2 w-2 fill-gray-400" />
                          Available
                        </Badge>
                        <Button size="sm" variant="outline">Start</Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Call History */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Recent Calls</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <PhoneCall className="h-4 w-4 text-green-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">Dr. Sarah Chen</p>
                      <p className="text-xs text-muted-foreground">10 min ago • 00:05:23</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <PhoneOff className="h-4 w-4 text-red-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">External Line 1</p>
                      <p className="text-xs text-muted-foreground">1 hour ago • Missed</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Video className="h-4 w-4 text-blue-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">Staff Meeting</p>
                      <p className="text-xs text-muted-foreground">2 hours ago • 00:45:12</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Radio className="h-4 w-4 text-purple-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">Security Channel</p>
                      <p className="text-xs text-muted-foreground">3 hours ago • 00:12:45</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
