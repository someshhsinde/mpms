import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Search, Filter, Download, Eye, Edit, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const mockInmates = [
  { id: 'INM001', name: 'राज कुमार', age: 32, crime: 'Theft', sentence: '2 years', cell: 'A-102', status: 'active', risk: 'low' },
  { id: 'INM002', name: 'सुरेश पाटील', age: 45, crime: 'Fraud', sentence: '5 years', cell: 'B-205', status: 'active', risk: 'medium' },
  { id: 'INM003', name: 'अनिल शर्मा', age: 28, crime: 'Assault', sentence: '3 years', cell: 'C-301', status: 'active', risk: 'high' },
  { id: 'INM004', name: 'विजय मोरे', age: 38, crime: 'Robbery', sentence: '7 years', cell: 'A-115', status: 'active', risk: 'high' },
  { id: 'INM005', name: 'महेश जाधव', age: 52, crime: 'Murder', sentence: 'Life', cell: 'D-401', status: 'active', risk: 'critical' },
];

export default function InmateManagement() {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const getRiskBadgeVariant = (risk: string) => {
    switch (risk) {
      case 'low': return 'secondary';
      case 'medium': return 'warning';
      case 'high': return 'destructive';
      case 'critical': return 'destructive';
      default: return 'default';
    }
  };

  const filteredInmates = mockInmates.filter(inmate => {
    const matchesSearch = inmate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         inmate.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || inmate.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">{t('inmates.title')}</h1>
          <p className="text-muted-foreground mt-1">Manage and monitor all inmates</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          {t('inmates.addNew')}
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t('inmates.searchPlaceholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="released">Released</SelectItem>
                <SelectItem value="transferred">Transferred</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="gap-2">
              <Filter className="h-4 w-4" />
              More Filters
            </Button>
            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Export
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">2,847</div>
            <p className="text-sm text-muted-foreground">Total Inmates</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">342</div>
            <p className="text-sm text-muted-foreground">New This Month</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">87</div>
            <p className="text-sm text-muted-foreground">Releases Pending</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">15</div>
            <p className="text-sm text-muted-foreground">High Risk</p>
          </CardContent>
        </Card>
      </div>

      {/* Inmates Table */}
      <Card>
        <CardHeader>
          <CardTitle>{t('inmates.list')}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('inmates.id')}</TableHead>
                <TableHead>{t('inmates.name')}</TableHead>
                <TableHead>{t('inmates.age')}</TableHead>
                <TableHead>{t('inmates.crime')}</TableHead>
                <TableHead>{t('inmates.sentence')}</TableHead>
                <TableHead>{t('inmates.cellNumber')}</TableHead>
                <TableHead>{t('inmates.riskLevel')}</TableHead>
                <TableHead>{t('inmates.status')}</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInmates.map((inmate) => (
                <TableRow key={inmate.id}>
                  <TableCell className="font-medium">{inmate.id}</TableCell>
                  <TableCell>{inmate.name}</TableCell>
                  <TableCell>{inmate.age}</TableCell>
                  <TableCell>{inmate.crime}</TableCell>
                  <TableCell>{inmate.sentence}</TableCell>
                  <TableCell>{inmate.cell}</TableCell>
                  <TableCell>
                    <Badge variant={getRiskBadgeVariant(inmate.risk)}>
                      {inmate.risk.toUpperCase()}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{inmate.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
