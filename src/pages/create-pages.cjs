const fs = require('fs');
const path = require('path');

const pages = [
  'StaffManagement',
  'VisitorManagement', 
  'CellBlockManagement',
  'IncidentManagement',
  'MedicalManagement',
  'RehabilitationPrograms',
  'SecurityManagement',
  'CCTVMonitoring',
  'Settings'
];

const pageTemplate = (name, title) => `import React from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ${name}() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">${title}</h1>
        <p className="text-muted-foreground mt-1">This page is under development</p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Coming Soon</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            The ${title} module will be available soon with full functionality.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
`;

pages.forEach(page => {
  const title = page.replace(/([A-Z])/g, ' $1').trim();
  const content = pageTemplate(page, title);
  const filePath = path.join(__dirname, `${page}.tsx`);
  fs.writeFileSync(filePath, content);
  console.log(`Created ${page}.tsx`);
});

console.log('All pages created successfully!');
