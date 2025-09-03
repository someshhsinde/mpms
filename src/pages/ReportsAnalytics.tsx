import React from 'react';
import { ReportsAnalytics as ReportsAnalyticsComponent } from '../components/ReportsAnalytics';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AdvancedAnalyticsDashboard } from '@/components/AdvancedAnalyticsDashboard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileBarChart, TrendingUp, FileText, BarChart3 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const ReportsAnalytics: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <FileBarChart className="h-8 w-8" />
          {t('reports.title', 'Reports & Analytics')}
        </h1>
      </div>

      <Tabs defaultValue="reports" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="reports" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            System Reports
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Advanced Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="reports">
          <ReportsAnalyticsComponent />
        </TabsContent>

        <TabsContent value="analytics">
          <AdvancedAnalyticsDashboard />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ReportsAnalytics;
