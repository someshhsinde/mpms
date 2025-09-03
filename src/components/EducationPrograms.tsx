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
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Progress } from './ui/progress';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Calendar } from './ui/calendar';
import { 
  GraduationCap, BookOpen, Users, Award, Target,
  Clock, Calendar as CalendarIcon, ChevronRight, Plus,
  Search, Filter, Download, TrendingUp, CheckCircle,
  AlertCircle, Star, BarChart, Activity, Briefcase,
  Heart, Brain, Hammer, Music, Palette, Trophy,
  Certificate, UserCheck, FileText, ArrowUpRight
} from 'lucide-react';

interface Program {
  id: string;
  name: string;
  type: 'education' | 'vocational' | 'therapy' | 'religious' | 'recreational' | 'life-skills';
  category: string;
  description: string;
  instructor: string;
  capacity: number;
  enrolled: number;
  schedule: Schedule;
  duration: string;
  startDate: string;
  endDate: string;
  location: string;
  requirements: string[];
  credits?: number;
  certificationAvailable: boolean;
  status: 'active' | 'upcoming' | 'completed' | 'suspended';
  completionRate: number;
  successRate: number;
}

interface Schedule {
  days: string[];
  time: string;
  frequency: 'daily' | 'weekly' | 'bi-weekly' | 'monthly';
}

interface Enrollment {
  id: string;
  inmateId: string;
  inmateName: string;
  inmateNumber: string;
  programId: string;
  programName: string;
  enrollmentDate: string;
  status: 'active' | 'completed' | 'dropped' | 'suspended' | 'waitlist';
  attendance: number;
  progress: number;
  grade?: string;
  completionDate?: string;
  certificateIssued?: boolean;
  performanceNotes: string;
  behaviorScore: number;
  assignments: Assignment[];
  achievements: Achievement[];
}

interface Assignment {
  id: string;
  title: string;
  dueDate: string;
  submittedDate?: string;
  grade?: string;
  status: 'pending' | 'submitted' | 'graded' | 'late' | 'missing';
  feedback?: string;
}

interface Achievement {
  id: string;
  title: string;
  date: string;
  type: 'certificate' | 'badge' | 'milestone' | 'award';
  description: string;
}

interface InmateProgress {
  inmateId: string;
  inmateName: string;
  inmateNumber: string;
  educationLevel: string;
  enrolledPrograms: number;
  completedPrograms: number;
  totalCredits: number;
  overallProgress: number;
  behaviorScore: number;
  nextMilestone: string;
  recommendations: string[];
}

export function EducationPrograms() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [inmateProgress, setInmateProgress] = useState<InmateProgress[]>([]);
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [activeTab, setActiveTab] = useState('programs');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [dialogType, setDialogType] = useState<'program' | 'enrollment'>('program');

  // Form states
  const [newProgram, setNewProgram] = useState({
    name: '',
    type: 'education',
    category: '',
    instructor: '',
    capacity: '',
    location: '',
    description: ''
  });

  useEffect(() => {
    loadEducationData();
  }, []);

  const loadEducationData = async () => {
    try {
      setLoading(true);
      // Mock data
      const mockPrograms: Program[] = [
        {
          id: '1',
          name: 'High School Equivalency (GED)',
          type: 'education',
          category: 'Academic',
          description: 'Comprehensive GED preparation program covering all subject areas',
          instructor: 'Ms. Jennifer Williams',
          capacity: 25,
          enrolled: 22,
          schedule: {
            days: ['Monday', 'Wednesday', 'Friday'],
            time: '9:00 AM - 12:00 PM',
            frequency: 'weekly'
          },
          duration: '6 months',
          startDate: '2024-01-15',
          endDate: '2024-07-15',
          location: 'Education Center - Room 101',
          requirements: ['Basic literacy', 'Commitment to attend all sessions'],
          credits: 30,
          certificationAvailable: true,
          status: 'active',
          completionRate: 78,
          successRate: 85
        },
        {
          id: '2',
          name: 'Carpentry and Woodworking',
          type: 'vocational',
          category: 'Trade Skills',
          description: 'Learn fundamental carpentry skills and furniture making',
          instructor: 'Mr. Robert Johnson',
          capacity: 15,
          enrolled: 15,
          schedule: {
            days: ['Tuesday', 'Thursday'],
            time: '1:00 PM - 4:00 PM',
            frequency: 'weekly'
          },
          duration: '4 months',
          startDate: '2024-02-01',
          endDate: '2024-06-01',
          location: 'Vocational Workshop - Building C',
          requirements: ['Physical fitness', 'Safety training completion'],
          certificationAvailable: true,
          status: 'active',
          completionRate: 82,
          successRate: 90
        },
        {
          id: '3',
          name: 'Anger Management Therapy',
          type: 'therapy',
          category: 'Mental Health',
          description: 'Group therapy sessions focused on anger management techniques',
          instructor: 'Dr. Sarah Martinez',
          capacity: 12,
          enrolled: 10,
          schedule: {
            days: ['Wednesday'],
            time: '2:00 PM - 3:30 PM',
            frequency: 'weekly'
          },
          duration: '12 weeks',
          startDate: '2024-03-01',
          endDate: '2024-05-24',
          location: 'Counseling Center - Group Room A',
          requirements: ['Counselor referral', 'Voluntary participation'],
          certificationAvailable: false,
          status: 'active',
          completionRate: 70,
          successRate: 75
        },
        {
          id: '4',
          name: 'Computer Literacy and Basic IT',
          type: 'education',
          category: 'Technology',
          description: 'Introduction to computers, internet, and basic office applications',
          instructor: 'Mr. David Chen',
          capacity: 20,
          enrolled: 18,
          schedule: {
            days: ['Monday', 'Thursday'],
            time: '10:00 AM - 12:00 PM',
            frequency: 'weekly'
          },
          duration: '3 months',
          startDate: '2024-03-15',
          endDate: '2024-06-15',
          location: 'Computer Lab - Room 203',
          requirements: ['Basic reading skills'],
          credits: 15,
          certificationAvailable: true,
          status: 'active',
          completionRate: 88,
          successRate: 92
        },
        {
          id: '5',
          name: 'Art Therapy and Creative Expression',
          type: 'therapy',
          category: 'Creative Arts',
          description: 'Use art as a medium for self-expression and emotional healing',
          instructor: 'Ms. Lisa Anderson',
          capacity: 15,
          enrolled: 12,
          schedule: {
            days: ['Friday'],
            time: '1:00 PM - 3:00 PM',
            frequency: 'weekly'
          },
          duration: '8 weeks',
          startDate: '2024-04-01',
          endDate: '2024-05-27',
          location: 'Art Studio - Building B',
          requirements: ['Open enrollment'],
          certificationAvailable: false,
          status: 'upcoming',
          completionRate: 0,
          successRate: 0
        },
        {
          id: '6',
          name: 'Culinary Arts and Food Service',
          type: 'vocational',
          category: 'Hospitality',
          description: 'Professional cooking techniques and food service management',
          instructor: 'Chef Michael Brown',
          capacity: 12,
          enrolled: 12,
          schedule: {
            days: ['Monday', 'Tuesday', 'Thursday'],
            time: '6:00 AM - 10:00 AM',
            frequency: 'weekly'
          },
          duration: '6 months',
          startDate: '2024-01-01',
          endDate: '2024-07-01',
          location: 'Kitchen Facility',
          requirements: ['Health screening', 'Food handler permit'],
          certificationAvailable: true,
          status: 'active',
          completionRate: 75,
          successRate: 88
        }
      ];

      const mockEnrollments: Enrollment[] = [
        {
          id: '1',
          inmateId: 'INM001',
          inmateName: 'John Smith',
          inmateNumber: 'A2847',
          programId: '1',
          programName: 'High School Equivalency (GED)',
          enrollmentDate: '2024-01-15',
          status: 'active',
          attendance: 92,
          progress: 65,
          grade: 'B+',
          performanceNotes: 'Excellent participation, strong in mathematics',
          behaviorScore: 88,
          assignments: [
            {
              id: '1',
              title: 'Math Practice Test 3',
              dueDate: '2024-04-15',
              submittedDate: '2024-04-14',
              grade: 'A-',
              status: 'graded',
              feedback: 'Great improvement in algebra'
            },
            {
              id: '2',
              title: 'Science Essay',
              dueDate: '2024-04-20',
              status: 'pending'
            }
          ],
          achievements: [
            {
              id: '1',
              title: 'Perfect Attendance - March',
              date: '2024-03-31',
              type: 'badge',
              description: 'Attended all scheduled classes in March'
            }
          ]
        },
        {
          id: '2',
          inmateId: 'INM001',
          inmateName: 'John Smith',
          inmateNumber: 'A2847',
          programId: '4',
          programName: 'Computer Literacy and Basic IT',
          enrollmentDate: '2024-03-15',
          status: 'active',
          attendance: 95,
          progress: 40,
          grade: 'A',
          performanceNotes: 'Quick learner, helps other students',
          behaviorScore: 92,
          assignments: [],
          achievements: []
        },
        {
          id: '3',
          inmateId: 'INM002',
          inmateName: 'Michael Johnson',
          inmateNumber: 'B3521',
          programId: '2',
          programName: 'Carpentry and Woodworking',
          enrollmentDate: '2024-02-01',
          status: 'active',
          attendance: 88,
          progress: 55,
          performanceNotes: 'Shows natural talent for woodworking',
          behaviorScore: 85,
          assignments: [],
          achievements: [
            {
              id: '2',
              title: 'Best Project - Bookshelf',
              date: '2024-03-15',
              type: 'award',
              description: 'Created the best bookshelf project in class'
            }
          ]
        },
        {
          id: '4',
          inmateId: 'INM003',
          inmateName: 'Robert Williams',
          inmateNumber: 'C1892',
          programId: '3',
          programName: 'Anger Management Therapy',
          enrollmentDate: '2024-03-01',
          status: 'active',
          attendance: 100,
          progress: 30,
          performanceNotes: 'Actively participating in group discussions',
          behaviorScore: 78,
          assignments: [],
          achievements: []
        }
      ];

      const mockProgress: InmateProgress[] = [
        {
          inmateId: 'INM001',
          inmateName: 'John Smith',
          inmateNumber: 'A2847',
          educationLevel: 'Some High School',
          enrolledPrograms: 2,
          completedPrograms: 1,
          totalCredits: 15,
          overallProgress: 68,
          behaviorScore: 90,
          nextMilestone: 'GED Math Test',
          recommendations: ['Consider advanced IT courses', 'Eligible for tutor position']
        },
        {
          inmateId: 'INM002',
          inmateName: 'Michael Johnson',
          inmateNumber: 'B3521',
          educationLevel: 'High School Graduate',
          enrolledPrograms: 1,
          completedPrograms: 0,
          totalCredits: 0,
          overallProgress: 55,
          behaviorScore: 85,
          nextMilestone: 'Complete first carpentry project',
          recommendations: ['Strong candidate for apprenticeship program']
        }
      ];

      setPrograms(mockPrograms);
      setEnrollments(mockEnrollments);
      setInmateProgress(mockProgress);
    } catch (error) {
      console.error('Error loading education data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getProgramTypeIcon = (type: string) => {
    switch (type) {
      case 'education': return <GraduationCap className="h-5 w-5" />;
      case 'vocational': return <Hammer className="h-5 w-5" />;
      case 'therapy': return <Brain className="h-5 w-5" />;
      case 'religious': return <Heart className="h-5 w-5" />;
      case 'recreational': return <Music className="h-5 w-5" />;
      case 'life-skills': return <Target className="h-5 w-5" />;
      default: return <BookOpen className="h-5 w-5" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'default';
      case 'completed': return 'secondary';
      case 'upcoming': return 'outline';
      case 'suspended': case 'dropped': return 'destructive';
      case 'waitlist': return 'outline';
      default: return 'outline';
    }
  };

  const filteredPrograms = programs.filter(program => {
    const matchesSearch = program.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         program.instructor.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || program.type === filterType;
    const matchesStatus = filterStatus === 'all' || program.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  // Statistics
  const stats = {
    totalPrograms: programs.length,
    activePrograms: programs.filter(p => p.status === 'active').length,
    totalEnrolled: enrollments.filter(e => e.status === 'active').length,
    completionRate: Math.round(programs.reduce((acc, p) => acc + p.completionRate, 0) / programs.length),
    certificatesIssued: enrollments.filter(e => e.certificateIssued).length,
    waitlistCount: enrollments.filter(e => e.status === 'waitlist').length
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-medium">Education & Rehabilitation</h1>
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
          <h1 className="text-2xl font-medium mb-2">Education & Rehabilitation Programs</h1>
          <p className="text-muted-foreground">Manage educational, vocational, and therapeutic programs</p>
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
                New Program
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Create New Program</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Program Name</Label>
                  <Input
                    id="name"
                    value={newProgram.name}
                    onChange={(e) => setNewProgram(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="type">Type</Label>
                    <Select value={newProgram.type} onValueChange={(value) => 
                      setNewProgram(prev => ({ ...prev, type: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="education">Education</SelectItem>
                        <SelectItem value="vocational">Vocational</SelectItem>
                        <SelectItem value="therapy">Therapy</SelectItem>
                        <SelectItem value="religious">Religious</SelectItem>
                        <SelectItem value="recreational">Recreational</SelectItem>
                        <SelectItem value="life-skills">Life Skills</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="category">Category</Label>
                    <Input
                      id="category"
                      value={newProgram.category}
                      onChange={(e) => setNewProgram(prev => ({ ...prev, category: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="instructor">Instructor</Label>
                    <Input
                      id="instructor"
                      value={newProgram.instructor}
                      onChange={(e) => setNewProgram(prev => ({ ...prev, instructor: e.target.value }))}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="capacity">Capacity</Label>
                    <Input
                      id="capacity"
                      type="number"
                      value={newProgram.capacity}
                      onChange={(e) => setNewProgram(prev => ({ ...prev, capacity: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={newProgram.location}
                    onChange={(e) => setNewProgram(prev => ({ ...prev, location: e.target.value }))}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={newProgram.description}
                    onChange={(e) => setNewProgram(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={() => {
                  console.log('Creating program:', newProgram);
                  setShowAddDialog(false);
                }}>
                  Create Program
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
              <p className="text-sm text-muted-foreground mb-1">Total Programs</p>
              <p className="text-2xl font-medium">{stats.totalPrograms}</p>
            </div>
            <BookOpen className="h-8 w-8 text-primary opacity-20" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Active</p>
              <p className="text-2xl font-medium">{stats.activePrograms}</p>
            </div>
            <Activity className="h-8 w-8 text-green-500 opacity-20" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Enrolled</p>
              <p className="text-2xl font-medium">{stats.totalEnrolled}</p>
            </div>
            <Users className="h-8 w-8 text-blue-500 opacity-20" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Completion</p>
              <p className="text-2xl font-medium">{stats.completionRate}%</p>
            </div>
            <TrendingUp className="h-8 w-8 text-orange-500 opacity-20" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Certificates</p>
              <p className="text-2xl font-medium">{stats.certificatesIssued}</p>
            </div>
            <Award className="h-8 w-8 text-purple-500 opacity-20" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Waitlist</p>
              <p className="text-2xl font-medium">{stats.waitlistCount}</p>
            </div>
            <Clock className="h-8 w-8 text-red-500 opacity-20" />
          </div>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="programs">Programs</TabsTrigger>
          <TabsTrigger value="enrollments">Enrollments</TabsTrigger>
          <TabsTrigger value="progress">Progress Tracking</TabsTrigger>
          <TabsTrigger value="schedule">Schedule</TabsTrigger>
        </TabsList>

        <TabsContent value="programs" className="space-y-4">
          {/* Filters */}
          <Card className="p-4">
            <div className="flex items-center gap-4">
              <Input
                placeholder="Search programs or instructors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="max-w-sm"
              />
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                  <SelectItem value="vocational">Vocational</SelectItem>
                  <SelectItem value="therapy">Therapy</SelectItem>
                  <SelectItem value="religious">Religious</SelectItem>
                  <SelectItem value="recreational">Recreational</SelectItem>
                  <SelectItem value="life-skills">Life Skills</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                More Filters
              </Button>
            </div>
          </Card>

          {/* Programs Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPrograms.map((program) => (
              <Card key={program.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        {getProgramTypeIcon(program.type)}
                      </div>
                      <div>
                        <CardTitle className="text-lg">{program.name}</CardTitle>
                        <p className="text-sm text-muted-foreground">{program.category}</p>
                      </div>
                    </div>
                    <Badge variant={getStatusColor(program.status)}>
                      {program.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">{program.description}</p>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Instructor</p>
                      <p className="font-medium">{program.instructor}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Schedule</p>
                      <p className="font-medium">{program.schedule.time}</p>
                      <p className="text-xs text-muted-foreground">
                        {program.schedule.days.join(', ')}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Duration</p>
                      <p className="font-medium">{program.duration}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Location</p>
                      <p className="font-medium">{program.location}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Enrollment</span>
                      <span className="font-medium">{program.enrolled}/{program.capacity}</span>
                    </div>
                    <Progress value={(program.enrolled / program.capacity) * 100} />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex gap-3 text-sm">
                      <div className="flex items-center gap-1">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span>{program.completionRate}% completion</span>
                      </div>
                      {program.certificationAvailable && (
                        <div className="flex items-center gap-1">
                          <Award className="h-4 w-4 text-yellow-500" />
                          <span>Certificate</span>
                        </div>
                      )}
                    </div>
                    <Button size="sm" variant="outline" onClick={() => setSelectedProgram(program)}>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="enrollments" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Active Enrollments</CardTitle>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  Enroll Inmate
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {enrollments.filter(e => e.status === 'active').map((enrollment) => (
                  <div key={enrollment.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback>
                          {enrollment.inmateName.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">
                          {enrollment.inmateName} - {enrollment.inmateNumber}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {enrollment.programName}
                        </p>
                        <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                          <span>Enrolled: {enrollment.enrollmentDate}</span>
                          <span>Attendance: {enrollment.attendance}%</span>
                          <span>Progress: {enrollment.progress}%</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        {enrollment.grade && (
                          <p className="text-lg font-medium">{enrollment.grade}</p>
                        )}
                        <div className="flex items-center gap-2 mt-1">
                          <Progress value={enrollment.progress} className="w-20" />
                          <span className="text-sm">{enrollment.progress}%</span>
                        </div>
                      </div>
                      <Badge variant={getStatusColor(enrollment.status)}>
                        {enrollment.status}
                      </Badge>
                      <Button size="sm" variant="outline">
                        View Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="progress" className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            {inmateProgress.map((progress) => (
              <Card key={progress.inmateId}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback>
                          {progress.inmateName.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle className="text-lg">
                          {progress.inmateName} - {progress.inmateNumber}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                          Education Level: {progress.educationLevel}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <p className="text-2xl font-bold">{progress.overallProgress}%</p>
                        <p className="text-xs text-muted-foreground">Overall Progress</p>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Enrolled</p>
                      <p className="text-xl font-medium">{progress.enrolledPrograms}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Completed</p>
                      <p className="text-xl font-medium">{progress.completedPrograms}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Credits</p>
                      <p className="text-xl font-medium">{progress.totalCredits}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Behavior</p>
                      <p className="text-xl font-medium">{progress.behaviorScore}%</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Next Milestone</p>
                      <p className="text-sm font-medium">{progress.nextMilestone}</p>
                    </div>
                  </div>

                  {progress.recommendations.length > 0 && (
                    <Alert>
                      <Trophy className="h-4 w-4" />
                      <AlertTitle>Recommendations</AlertTitle>
                      <AlertDescription>
                        <ul className="list-disc list-inside mt-2">
                          {progress.recommendations.map((rec, index) => (
                            <li key={index}>{rec}</li>
                          ))}
                        </ul>
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="flex justify-end gap-2">
                    <Button size="sm" variant="outline">
                      <FileText className="h-4 w-4 mr-1" />
                      Transcript
                    </Button>
                    <Button size="sm">
                      <ArrowUpRight className="h-4 w-4 mr-1" />
                      View Full Profile
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="schedule" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Weekly Program Schedule</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day) => (
                  <div key={day} className="space-y-2">
                    <h4 className="font-medium text-sm border-b pb-2">{day}</h4>
                    {programs
                      .filter(p => p.schedule.days.includes(day) && p.status === 'active')
                      .sort((a, b) => a.schedule.time.localeCompare(b.schedule.time))
                      .map((program) => (
                        <div key={program.id} className="p-2 bg-muted rounded text-xs space-y-1">
                          <p className="font-medium">{program.name}</p>
                          <p className="text-muted-foreground">{program.schedule.time}</p>
                          <p className="text-muted-foreground">{program.location}</p>
                          <Badge variant="outline" className="text-xs">
                            {program.enrolled}/{program.capacity}
                          </Badge>
                        </div>
                      ))}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
