import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription } from './ui/alert';
import { Progress } from './ui/progress';
import { Avatar, AvatarFallback } from './ui/avatar';
import { 
  Scale, Gavel, FileText, Calendar, Clock, User, 
  AlertTriangle, Briefcase, BookOpen, Shield, 
  CheckCircle, XCircle, AlertCircle, Info,
  Download, Plus, Search, Filter, ChevronRight,
  Users, FileCheck, Timer, TrendingUp
} from 'lucide-react';

interface LegalCase {
  id: string;
  inmateId: string;
  inmateName: string;
  inmateNumber: string;
  caseNumber: string;
  caseType: 'criminal' | 'civil' | 'appeal' | 'parole' | 'review';
  status: 'open' | 'closed' | 'pending' | 'appeal' | 'dismissed';
  charges: string[];
  courtName: string;
  judge: string;
  prosecutor: string;
  defenseAttorney: string;
  filingDate: string;
  nextHearing: string;
  sentence?: {
    type: string;
    duration: string;
    startDate: string;
    endDate: string;
    eligibleForParole: string;
  };
  documents: LegalDocument[];
  hearings: Hearing[];
  notes: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
}

interface LegalDocument {
  id: string;
  name: string;
  type: 'motion' | 'order' | 'evidence' | 'transcript' | 'brief' | 'other';
  uploadDate: string;
  uploadedBy: string;
  size: string;
  status: 'pending' | 'filed' | 'approved' | 'rejected';
}

interface Hearing {
  id: string;
  date: string;
  time: string;
  type: 'arraignment' | 'trial' | 'sentencing' | 'appeal' | 'parole' | 'review';
  location: string;
  judge: string;
  outcome?: string;
  notes?: string;
  status: 'scheduled' | 'completed' | 'postponed' | 'cancelled';
}

interface ParoleApplication {
  id: string;
  inmateId: string;
  inmateName: string;
  applicationDate: string;
  hearingDate?: string;
  status: 'preparing' | 'submitted' | 'under-review' | 'scheduled' | 'approved' | 'denied';
  eligibilityDate: string;
  behaviorScore: number;
  rehabilitationProgress: number;
  victimStatements: number;
  supportLetters: number;
  recommendation?: 'approve' | 'deny' | 'pending';
  boardMembers?: string[];
  decision?: {
    date: string;
    outcome: 'approved' | 'denied' | 'deferred';
    conditions?: string[];
    nextReviewDate?: string;
  };
}

export function LegalAffairs() {
  const [cases, setCases] = useState<LegalCase[]>([]);
  const [paroleApplications, setParoleApplications] = useState<ParoleApplication[]>([]);
  const [selectedCase, setSelectedCase] = useState<LegalCase | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [activeTab, setActiveTab] = useState('cases');
  const [showAddDialog, setShowAddDialog] = useState(false);

  // Form states
  const [newCase, setNewCase] = useState({
    inmateName: '',
    inmateNumber: '',
    caseNumber: '',
    caseType: 'criminal',
    charges: '',
    courtName: '',
    judge: '',
    prosecutor: '',
    defenseAttorney: ''
  });

  useEffect(() => {
    loadLegalData();
  }, []);

  const loadLegalData = async () => {
    try {
      setLoading(true);
      // Mock data
      const mockCases: LegalCase[] = [
        {
          id: '1',
          inmateId: 'INM001',
          inmateName: 'John Smith',
          inmateNumber: 'A2847',
          caseNumber: 'CR-2023-1234',
          caseType: 'criminal',
          status: 'open',
          charges: ['Armed Robbery', 'Assault'],
          courtName: 'Superior Court of Maharashtra',
          judge: 'Hon. Judge Sharma',
          prosecutor: 'ADA Williams',
          defenseAttorney: 'Public Defender Johnson',
          filingDate: '2023-06-15',
          nextHearing: '2024-04-15',
          sentence: {
            type: 'Incarceration',
            duration: '10 years',
            startDate: '2023-08-01',
            endDate: '2033-08-01',
            eligibleForParole: '2028-08-01'
          },
          documents: [
            {
              id: '1',
              name: 'Initial Charges.pdf',
              type: 'motion',
              uploadDate: '2023-06-15',
              uploadedBy: 'Court Clerk',
              size: '2.4 MB',
              status: 'filed'
            },
            {
              id: '2',
              name: 'Evidence List.pdf',
              type: 'evidence',
              uploadDate: '2023-07-01',
              uploadedBy: 'Prosecutor',
              size: '5.1 MB',
              status: 'approved'
            }
          ],
          hearings: [
            {
              id: '1',
              date: '2023-06-20',
              time: '09:00 AM',
              type: 'arraignment',
              location: 'Courtroom 3A',
              judge: 'Hon. Judge Sharma',
              outcome: 'Plea: Not Guilty',
              status: 'completed'
            },
            {
              id: '2',
              date: '2023-08-01',
              time: '10:00 AM',
              type: 'sentencing',
              location: 'Courtroom 3A',
              judge: 'Hon. Judge Sharma',
              outcome: '10 years incarceration',
              status: 'completed'
            }
          ],
          notes: 'Defendant showed remorse during sentencing',
          priority: 'medium'
        },
        {
          id: '2',
          inmateId: 'INM002',
          inmateName: 'Michael Johnson',
          inmateNumber: 'B3521',
          caseNumber: 'AP-2024-0156',
          caseType: 'appeal',
          status: 'pending',
          charges: ['Drug Trafficking'],
          courtName: 'Court of Appeals',
          judge: 'Hon. Judge Patel',
          prosecutor: 'State Attorney Brown',
          defenseAttorney: 'Attorney Sarah Miller',
          filingDate: '2024-01-10',
          nextHearing: '2024-05-20',
          documents: [
            {
              id: '3',
              name: 'Appeal Brief.pdf',
              type: 'brief',
              uploadDate: '2024-01-10',
              uploadedBy: 'Defense Attorney',
              size: '3.8 MB',
              status: 'filed'
            }
          ],
          hearings: [
            {
              id: '3',
              date: '2024-05-20',
              time: '02:00 PM',
              type: 'appeal',
              location: 'Appeals Court Room 2',
              judge: 'Hon. Judge Patel',
              status: 'scheduled'
            }
          ],
          notes: 'Appeal based on procedural errors in original trial',
          priority: 'high'
        },
        {
          id: '3',
          inmateId: 'INM003',
          inmateName: 'Robert Williams',
          inmateNumber: 'C1892',
          caseNumber: 'PR-2024-0089',
          caseType: 'parole',
          status: 'pending',
          charges: ['Burglary'],
          courtName: 'Parole Board',
          judge: 'Parole Board Chair Davis',
          prosecutor: 'N/A',
          defenseAttorney: 'Parole Advocate Green',
          filingDate: '2024-02-01',
          nextHearing: '2024-04-10',
          documents: [
            {
              id: '4',
              name: 'Parole Application.pdf',
              type: 'other',
              uploadDate: '2024-02-01',
              uploadedBy: 'Case Worker',
              size: '1.2 MB',
              status: 'filed'
            },
            {
              id: '5',
              name: 'Behavior Report.pdf',
              type: 'other',
              uploadDate: '2024-02-15',
              uploadedBy: 'Prison Administration',
              size: '0.8 MB',
              status: 'approved'
            }
          ],
          hearings: [
            {
              id: '4',
              date: '2024-04-10',
              time: '11:00 AM',
              type: 'parole',
              location: 'Parole Board Room',
              judge: 'Parole Board',
              status: 'scheduled'
            }
          ],
          notes: 'First parole hearing, good behavior record',
          priority: 'medium'
        }
      ];

      const mockParoleApplications: ParoleApplication[] = [
        {
          id: '1',
          inmateId: 'INM003',
          inmateName: 'Robert Williams',
          applicationDate: '2024-02-01',
          hearingDate: '2024-04-10',
          status: 'scheduled',
          eligibilityDate: '2024-01-01',
          behaviorScore: 85,
          rehabilitationProgress: 78,
          victimStatements: 2,
          supportLetters: 5,
          recommendation: 'pending',
          boardMembers: ['Chair Davis', 'Member Smith', 'Member Johnson']
        },
        {
          id: '2',
          inmateId: 'INM004',
          inmateName: 'David Brown',
          applicationDate: '2024-01-15',
          hearingDate: '2024-03-15',
          status: 'under-review',
          eligibilityDate: '2023-12-01',
          behaviorScore: 92,
          rehabilitationProgress: 88,
          victimStatements: 0,
          supportLetters: 8,
          recommendation: 'approve',
          decision: {
            date: '2024-03-15',
            outcome: 'approved',
            conditions: ['Regular check-ins', 'Employment requirement', 'No alcohol'],
            nextReviewDate: '2025-03-15'
          }
        }
      ];

      setCases(mockCases);
      setParoleApplications(mockParoleApplications);
    } catch (error) {
      console.error('Error loading legal data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'default';
      case 'closed': return 'secondary';
      case 'pending': return 'outline';
      case 'appeal': return 'destructive';
      case 'dismissed': return 'secondary';
      case 'approved': return 'secondary';
      case 'denied': return 'destructive';
      default: return 'outline';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'secondary';
      case 'medium': return 'default';
      case 'high': return 'destructive';
      case 'urgent': return 'destructive';
      default: return 'outline';
    }
  };

  const filteredCases = cases.filter(legalCase => {
    const matchesSearch = 
      legalCase.inmateName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      legalCase.caseNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      legalCase.inmateNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || legalCase.status === filterStatus;
    const matchesType = filterType === 'all' || legalCase.caseType === filterType;
    return matchesSearch && matchesStatus && matchesType;
  });

  // Statistics
  const stats = {
    totalCases: cases.length,
    openCases: cases.filter(c => c.status === 'open').length,
    pendingHearings: cases.reduce((acc, c) => 
      acc + c.hearings.filter(h => h.status === 'scheduled').length, 0),
    paroleApplications: paroleApplications.filter(p => p.status === 'scheduled').length,
    appealCases: cases.filter(c => c.caseType === 'appeal').length,
    documentsToFile: cases.reduce((acc, c) => 
      acc + c.documents.filter(d => d.status === 'pending').length, 0)
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-medium">Legal Affairs</h1>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <Card key={i} className="p-6 animate-pulse">
              <div className="h-20 bg-muted rounded"></div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium mb-2">Legal Affairs Management</h1>
          <p className="text-muted-foreground">Case tracking, court dates, and legal documentation</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Case
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Create New Legal Case</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="inmateName">Inmate Name</Label>
                    <Input
                      id="inmateName"
                      value={newCase.inmateName}
                      onChange={(e) => setNewCase(prev => ({ ...prev, inmateName: e.target.value }))}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="inmateNumber">Inmate Number</Label>
                    <Input
                      id="inmateNumber"
                      value={newCase.inmateNumber}
                      onChange={(e) => setNewCase(prev => ({ ...prev, inmateNumber: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="caseNumber">Case Number</Label>
                    <Input
                      id="caseNumber"
                      value={newCase.caseNumber}
                      onChange={(e) => setNewCase(prev => ({ ...prev, caseNumber: e.target.value }))}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="caseType">Case Type</Label>
                    <Select value={newCase.caseType} onValueChange={(value) => 
                      setNewCase(prev => ({ ...prev, caseType: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="criminal">Criminal</SelectItem>
                        <SelectItem value="civil">Civil</SelectItem>
                        <SelectItem value="appeal">Appeal</SelectItem>
                        <SelectItem value="parole">Parole</SelectItem>
                        <SelectItem value="review">Review</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="charges">Charges</Label>
                  <Textarea
                    id="charges"
                    value={newCase.charges}
                    onChange={(e) => setNewCase(prev => ({ ...prev, charges: e.target.value }))}
                    placeholder="List charges separated by commas"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="courtName">Court Name</Label>
                  <Input
                    id="courtName"
                    value={newCase.courtName}
                    onChange={(e) => setNewCase(prev => ({ ...prev, courtName: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="judge">Judge</Label>
                    <Input
                      id="judge"
                      value={newCase.judge}
                      onChange={(e) => setNewCase(prev => ({ ...prev, judge: e.target.value }))}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="prosecutor">Prosecutor</Label>
                    <Input
                      id="prosecutor"
                      value={newCase.prosecutor}
                      onChange={(e) => setNewCase(prev => ({ ...prev, prosecutor: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="defenseAttorney">Defense Attorney</Label>
                  <Input
                    id="defenseAttorney"
                    value={newCase.defenseAttorney}
                    onChange={(e) => setNewCase(prev => ({ ...prev, defenseAttorney: e.target.value }))}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={() => {
                  console.log('Creating case:', newCase);
                  setShowAddDialog(false);
                }}>
                  Create Case
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Total Cases</p>
              <p className="text-2xl font-medium">{stats.totalCases}</p>
            </div>
            <Briefcase className="h-8 w-8 text-primary opacity-20" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Open Cases</p>
              <p className="text-2xl font-medium">{stats.openCases}</p>
            </div>
            <Scale className="h-8 w-8 text-blue-500 opacity-20" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Hearings</p>
              <p className="text-2xl font-medium">{stats.pendingHearings}</p>
            </div>
            <Gavel className="h-8 w-8 text-orange-500 opacity-20" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Parole Apps</p>
              <p className="text-2xl font-medium">{stats.paroleApplications}</p>
            </div>
            <Users className="h-8 w-8 text-green-500 opacity-20" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Appeals</p>
              <p className="text-2xl font-medium">{stats.appealCases}</p>
            </div>
            <FileCheck className="h-8 w-8 text-purple-500 opacity-20" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Pending Docs</p>
              <p className="text-2xl font-medium">{stats.documentsToFile}</p>
            </div>
            <FileText className="h-8 w-8 text-red-500 opacity-20" />
          </div>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="cases">Legal Cases</TabsTrigger>
          <TabsTrigger value="parole">Parole Applications</TabsTrigger>
          <TabsTrigger value="calendar">Court Calendar</TabsTrigger>
        </TabsList>

        <TabsContent value="cases" className="space-y-4">
          {/* Filters */}
          <Card className="p-4">
            <div className="flex items-center gap-4">
              <Input
                placeholder="Search by name, case number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="max-w-sm"
              />
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="appeal">Appeal</SelectItem>
                  <SelectItem value="dismissed">Dismissed</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="criminal">Criminal</SelectItem>
                  <SelectItem value="civil">Civil</SelectItem>
                  <SelectItem value="appeal">Appeal</SelectItem>
                  <SelectItem value="parole">Parole</SelectItem>
                  <SelectItem value="review">Review</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                More Filters
              </Button>
            </div>
          </Card>

          {/* Cases List */}
          <div className="space-y-4">
            {filteredCases.map((legalCase) => (
              <Card key={legalCase.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback>
                          {legalCase.inmateName.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle className="text-lg">
                          {legalCase.caseNumber} - {legalCase.inmateName}
                        </CardTitle>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                          <span>ID: {legalCase.inmateNumber}</span>
                          <span>Type: {legalCase.caseType}</span>
                          <span>Court: {legalCase.courtName}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={getStatusColor(legalCase.status)}>
                        {legalCase.status}
                      </Badge>
                      <Badge variant={getPriorityColor(legalCase.priority)}>
                        Priority: {legalCase.priority}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">Charges</h4>
                      <div className="flex flex-wrap gap-2">
                        {legalCase.charges.map((charge, index) => (
                          <Badge key={index} variant="outline">
                            {charge}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">Legal Team</h4>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <p>Judge: {legalCase.judge}</p>
                        <p>Prosecutor: {legalCase.prosecutor}</p>
                        <p>Defense: {legalCase.defenseAttorney}</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Filing Date</p>
                      <p className="text-sm text-muted-foreground">{legalCase.filingDate}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Next Hearing</p>
                      <p className="text-sm text-muted-foreground">{legalCase.nextHearing}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Documents</p>
                      <p className="text-sm text-muted-foreground">{legalCase.documents.length} files</p>
                    </div>
                  </div>

                  {legalCase.sentence && (
                    <Alert>
                      <Info className="h-4 w-4" />
                      <AlertDescription>
                        <strong>Sentence:</strong> {legalCase.sentence.type} - {legalCase.sentence.duration} 
                        (Eligible for parole: {legalCase.sentence.eligibleForParole})
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <FileText className="h-4 w-4 mr-1" />
                        Documents ({legalCase.documents.length})
                      </Button>
                      <Button size="sm" variant="outline">
                        <Calendar className="h-4 w-4 mr-1" />
                        Hearings ({legalCase.hearings.length})
                      </Button>
                    </div>
                    <Button size="sm" onClick={() => setSelectedCase(legalCase)}>
                      <ChevronRight className="h-4 w-4 mr-1" />
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="parole" className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            {paroleApplications.map((application) => (
              <Card key={application.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{application.inmateName}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        Applied: {application.applicationDate} • Eligible: {application.eligibilityDate}
                      </p>
                    </div>
                    <Badge variant={getStatusColor(application.status)}>
                      {application.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Behavior Score</p>
                      <div className="flex items-center gap-2">
                        <Progress value={application.behaviorScore} className="flex-1" />
                        <span className="text-sm font-medium">{application.behaviorScore}%</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Rehabilitation</p>
                      <div className="flex items-center gap-2">
                        <Progress value={application.rehabilitationProgress} className="flex-1" />
                        <span className="text-sm font-medium">{application.rehabilitationProgress}%</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Support Letters</p>
                      <p className="text-2xl font-medium">{application.supportLetters}</p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Victim Statements</p>
                      <p className="text-2xl font-medium">{application.victimStatements}</p>
                    </div>
                  </div>

                  {application.hearingDate && (
                    <Alert>
                      <Calendar className="h-4 w-4" />
                      <AlertDescription>
                        <strong>Hearing Date:</strong> {application.hearingDate}
                        {application.boardMembers && (
                          <span> • Board: {application.boardMembers.join(', ')}</span>
                        )}
                      </AlertDescription>
                    </Alert>
                  )}

                  {application.decision && (
                    <Alert className={application.decision.outcome === 'approved' ? 'border-green-500' : 'border-red-500'}>
                      <Info className="h-4 w-4" />
                      <AlertDescription>
                        <strong>Decision:</strong> {application.decision.outcome} on {application.decision.date}
                        {application.decision.conditions && (
                          <div className="mt-2">
                            <strong>Conditions:</strong>
                            <ul className="list-disc list-inside mt-1">
                              {application.decision.conditions.map((condition, index) => (
                                <li key={index}>{condition}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </AlertDescription>
                    </Alert>
                  )}

                  {application.recommendation && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">Board Recommendation:</span>
                      <Badge variant={application.recommendation === 'approve' ? 'secondary' : 
                                       application.recommendation === 'deny' ? 'destructive' : 'outline'}>
                        {application.recommendation}
                      </Badge>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="calendar" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Court Dates</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {cases.flatMap(c => c.hearings)
                  .filter(h => h.status === 'scheduled')
                  .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                  .map((hearing) => {
                    const legalCase = cases.find(c => c.hearings.some(h => h.id === hearing.id));
                    return (
                      <div key={hearing.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="text-center">
                            <p className="text-2xl font-bold">{new Date(hearing.date).getDate()}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(hearing.date).toLocaleDateString('en-US', { month: 'short' })}
                            </p>
                          </div>
                          <div>
                            <p className="font-medium">{legalCase?.inmateName} - {legalCase?.caseNumber}</p>
                            <p className="text-sm text-muted-foreground">
                              {hearing.type} • {hearing.time} • {hearing.location}
                            </p>
                            <p className="text-sm text-muted-foreground">Judge: {hearing.judge}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{hearing.type}</Badge>
                          <Button size="sm" variant="outline">
                            <Calendar className="h-4 w-4 mr-1" />
                            Details
                          </Button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
