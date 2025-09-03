import React from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function RehabilitationPrograms() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">Rehabilitation Programs</h1>
        <p className="text-muted-foreground mt-1">This page is under development</p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Coming Soon</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            The Rehabilitation Programs module will be available soon with full functionality.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
