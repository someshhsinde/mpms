import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Users,
  UserCheck,
  Home,
  AlertTriangle,
  Heart,
  Calendar,
  TrendingUp,
  FileText,
  Plus,
  Eye
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

const statsCards = [
  {
    id: 'totalInmates',
    icon: Users,
    value: '2,847',
    change: '+12',
    changeType: 'increase',
    color: 'text-blue-600',
    bgColor: 'bg-blue-100'
  },
  {
    id: 'totalStaff',
    icon: UserCheck,
    value: '486',
    change: '+3',
    changeType: 'increase',
    color: 'text-green-600',
    bgColor: 'bg-green-100'
  },
  {
    id: 'occupancyRate',
    icon: TrendingUp,
    value: '87%',
    change: '+2%',
    changeType: 'increase',
    color: 'text-orange-600',
    bgColor: 'bg-orange-100'
  },
  {
    id: 'todayVisitors',
    icon: Home,
    value: '142',
    change: '58 pending',
    changeType: 'neutral',
    color: 'text-purple-600',
    bgColor: 'bg-purple-100'
  },
  {
    id: 'activeIncidents',
    icon: AlertTriangle,
    value: '3',
    change: '2 critical',
    changeType: 'decrease',
    color: 'text-red-600',
    bgColor: 'bg-red-100'
  },
  {
    id: 'medicalCases',
    icon: Heart,
    value: '27',
    change: '5 urgent',
    changeType: 'neutral',
    color: 'text-pink-600',
    bgColor: 'bg-pink-100'
  }
];

const upcomingEvents = [
  { id: 1, type: 'release', inmate: 'राज कुमार', date: '2024-01-15', days: 5 },
  { id: 2, type: 'court', inmate: 'सुरेश पाटील', date: '2024-01-12', days: 2 },
  { id: 3, type: 'visit', inmate: 'अनिल शर्मा', date: '2024-01-11', days: 1 },
  { id: 4, type: 'medical', inmate: 'विजय मोरे', date: '2024-01-13', days: 3 }
];

const recentIncidents = [
  { id: 1, type: 'fight', location: 'Block B', time: '2 hours ago', severity: 'medium' },
  { id: 2, type: 'medical', location: 'Block D', time: '4 hours ago', severity: 'high' },
  { id: 3, type: 'contraband', location: 'Block A', time: '6 hours ago', severity: 'low' }
];

export function PrisonDashboard() {
  const { t } = useTranslation();

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'destructive';
      case 'medium': return 'warning';
      case 'low': return 'secondary';
      default: return 'default';
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">{t('dashboard.title')}</h1>
        <p className="text-muted-foreground mt-1">{t('app.welcome')}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statsCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                    <Icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {stat.change}
                  </Badge>
                </div>
                <div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">
                    {t(`dashboard.${stat.id}`)}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>{t('dashboard.quickActions')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button className="h-auto flex-col gap-2 py-4">
              <Plus className="h-5 w-5" />
              <span className="text-xs">{t('dashboard.addInmate')}</span>
            </Button>
            <Button variant="outline" className="h-auto flex-col gap-2 py-4">
              <Calendar className="h-5 w-5" />
              <span className="text-xs">{t('dashboard.scheduleVisit')}</span>
            </Button>
            <Button variant="outline" className="h-auto flex-col gap-2 py-4">
              <AlertTriangle className="h-5 w-5" />
              <span className="text-xs">{t('dashboard.reportIncident')}</span>
            </Button>
            <Button variant="outline" className="h-auto flex-col gap-2 py-4">
              <FileText className="h-5 w-5" />
              <span className="text-xs">{t('dashboard.viewReports')}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Events */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{t('dashboard.upcomingReleases')} & {t('dashboard.courtDates')}</CardTitle>
            <Button variant="ghost" size="sm">
              <Eye className="h-4 w-4 mr-1" />
              {t('actions.view')}
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingEvents.map((event) => (
                <div key={event.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-3">
                    <Badge variant={event.type === 'release' ? 'default' : 'secondary'}>
                      {event.type === 'release' ? 'Release' : 
                       event.type === 'court' ? 'Court' :
                       event.type === 'visit' ? 'Visit' : 'Medical'}
                    </Badge>
                    <div>
                      <p className="font-medium">{event.inmate}</p>
                      <p className="text-sm text-muted-foreground">{event.date}</p>
                    </div>
                  </div>
                  <Badge variant="outline">{event.days} days</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Incidents */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{t('dashboard.activeIncidents')}</CardTitle>
            <Button variant="ghost" size="sm">
              <Eye className="h-4 w-4 mr-1" />
              {t('actions.view')}
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentIncidents.map((incident) => (
                <div key={incident.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-3">
                    <Badge variant={getSeverityColor(incident.severity)}>
                      {t(`incidents.${incident.type}`)}
                    </Badge>
                    <div>
                      <p className="font-medium">{incident.location}</p>
                      <p className="text-sm text-muted-foreground">{incident.time}</p>
                    </div>
                  </div>
                  <Badge variant="outline">
                    {t(`incidents.${incident.severity}`)}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cell Block Occupancy */}
      <Card>
        <CardHeader>
          <CardTitle>{t('cells.title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {['blockA', 'blockB', 'blockC', 'blockD', 'blockE'].map((block) => (
              <div key={block} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{t(`cells.${block}`)}</span>
                  <span className="text-muted-foreground">
                    {block === 'blockA' ? '245/280' :
                     block === 'blockB' ? '380/400' :
                     block === 'blockC' ? '290/350' :
                     block === 'blockD' ? '180/200' : '95/100'}
                  </span>
                </div>
                <Progress 
                  value={
                    block === 'blockA' ? 87 :
                    block === 'blockB' ? 95 :
                    block === 'blockC' ? 83 :
                    block === 'blockD' ? 90 : 95
                  } 
                  className="h-2"
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
