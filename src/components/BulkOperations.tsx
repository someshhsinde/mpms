import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Progress } from './ui/progress';
import { Separator } from './ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  Upload, 
  Download, 
  Trash2, 
  Edit3, 
  Copy, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  FileText, 
  Settings, 
  Play,
  Pause,
  RotateCcw,
  Archive,
  Send,
  Tag,
  UserCheck,
  Calendar
} from 'lucide-react';

interface BulkOperation {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  type: 'update' | 'delete' | 'archive' | 'export' | 'assign' | 'tag' | 'custom';
  requiresInput?: boolean;
  confirmationRequired?: boolean;
  fields?: {
    name: string;
    label: string;
    type: 'text' | 'select' | 'date' | 'boolean';
    options?: string[];
    required?: boolean;
  }[];
}

interface BulkOperationProgress {
  total: number;
  completed: number;
  errors: number;
  status: 'running' | 'completed' | 'paused' | 'failed';
  results?: {
    id: string;
    status: 'success' | 'error';
    message?: string;
  }[];
}

interface BulkOperationsProps {
  selectedItems: any[];
  operations: BulkOperation[];
  onExecute: (operationId: string, items: any[], params?: Record<string, any>) => Promise<void>;
  onImport?: (file: File, options?: Record<string, any>) => Promise<void>;
  onExport?: (items: any[], format?: string) => Promise<void>;
  module?: string;
}

export function BulkOperations({
  selectedItems,
  operations,
  onExecute,
  onImport,
  onExport,
  module
}: BulkOperationsProps) {
  const [selectedOperation, setSelectedOperation] = useState<BulkOperation | null>(null);
  const [operationParams, setOperationParams] = useState<Record<string, any>>({});
  const [progress, setProgress] = useState<BulkOperationProgress | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importOptions, setImportOptions] = useState<Record<string, any>>({});
  const [exportFormat, setExportFormat] = useState('csv');

  const defaultOperations: BulkOperation[] = [
    {
      id: 'delete',
      name: 'Delete Selected',
      description: 'Permanently delete selected records',
      icon: <Trash2 className="h-4 w-4" />,
      type: 'delete',
      confirmationRequired: true
    },
    {
      id: 'archive',
      name: 'Archive Selected',
      description: 'Move selected records to archive',
      icon: <Archive className="h-4 w-4" />,
      type: 'archive',
      confirmationRequired: true
    },
    {
      id: 'export',
      name: 'Export Selected',
      description: 'Export selected records to file',
      icon: <Download className="h-4 w-4" />,
      type: 'export',
      requiresInput: true,
      fields: [
        {
          name: 'format',
          label: 'Export Format',
          type: 'select',
          options: ['CSV', 'Excel', 'JSON', 'PDF'],
          required: true
        }
      ]
    },
    {
      id: 'assign',
      name: 'Assign to User',
      description: 'Assign selected records to a user',
      icon: <UserCheck className="h-4 w-4" />,
      type: 'assign',
      requiresInput: true,
      fields: [
        {
          name: 'assignee',
          label: 'Assign to',
          type: 'select',
          options: ['Admin User', 'Security Officer', 'Supervisor'],
          required: true
        }
      ]
    },
    {
      id: 'update_status',
      name: 'Update Status',
      description: 'Change status of selected records',
      icon: <Edit3 className="h-4 w-4" />,
      type: 'update',
      requiresInput: true,
      fields: [
        {
          name: 'status',
          label: 'New Status',
          type: 'select',
          options: ['Active', 'Inactive', 'Pending', 'Completed'],
          required: true
        }
      ]
    },
    {
      id: 'add_tags',
      name: 'Add Tags',
      description: 'Add tags to selected records',
      icon: <Tag className="h-4 w-4" />,
      type: 'tag',
      requiresInput: true,
      fields: [
        {
          name: 'tags',
          label: 'Tags (comma-separated)',
          type: 'text',
          required: true
        }
      ]
    }
  ];

  const allOperations = [...defaultOperations, ...operations];

  const executeOperation = async (operation: BulkOperation) => {
    if (operation.confirmationRequired) {
      setSelectedOperation(operation);
      setShowConfirmation(true);
      return;
    }

    if (operation.requiresInput && operation.fields) {
      setSelectedOperation(operation);
      return;
    }

    await performOperation(operation);
  };

  const performOperation = async (operation: BulkOperation) => {
    try {
      setProgress({
        total: selectedItems.length,
        completed: 0,
        errors: 0,
        status: 'running',
        results: []
      });

      if (operation.type === 'export' && onExport) {
        await onExport(selectedItems, operationParams.format || exportFormat);
      } else {
        await onExecute(operation.id, selectedItems, operationParams);
      }

      setProgress(prev => prev ? { ...prev, status: 'completed' } : null);
    } catch (error) {
      setProgress(prev => prev ? { ...prev, status: 'failed' } : null);
      console.error('Bulk operation failed:', error);
    }
  };

  const handleImport = async () => {
    if (!importFile || !onImport) return;

    try {
      await onImport(importFile, importOptions);
      setShowImportDialog(false);
      setImportFile(null);
      setImportOptions({});
    } catch (error) {
      console.error('Import failed:', error);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImportFile(file);
    }
  };

  return (
    <div className="space-y-4">
      {/* Bulk Operations Toolbar */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Bulk Operations
                {selectedItems.length > 0 && (
                  <Badge variant="secondary">{selectedItems.length} selected</Badge>
                )}
              </CardTitle>
              <CardDescription>
                Perform actions on multiple records at once
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {onImport && (
                <Button variant="outline" size="sm" onClick={() => setShowImportDialog(true)}>
                  <Upload className="h-3 w-3 mr-1" />
                  Import
                </Button>
              )}
              {onExport && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => onExport(selectedItems, exportFormat)}
                  disabled={selectedItems.length === 0}
                >
                  <Download className="h-3 w-3 mr-1" />
                  Export All
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        
        {selectedItems.length > 0 && (
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
              {allOperations.map((operation) => (
                <Button
                  key={operation.id}
                  variant="outline"
                  size="sm"
                  onClick={() => executeOperation(operation)}
                  className="justify-start h-auto p-3"
                  disabled={selectedItems.length === 0}
                >
                  <div className="flex items-center gap-2">
                    {operation.icon}
                    <div className="text-left">
                      <div className="font-medium text-sm">{operation.name}</div>
                      <div className="text-xs text-muted-foreground">{operation.description}</div>
                    </div>
                  </div>
                </Button>
              ))}
            </div>
          </CardContent>
        )}
      </Card>

      {/* Operation Progress */}
      {progress && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                {progress.status === 'running' && <Play className="h-4 w-4 animate-pulse" />}
                {progress.status === 'completed' && <CheckCircle className="h-4 w-4 text-green-500" />}
                {progress.status === 'failed' && <XCircle className="h-4 w-4 text-red-500" />}
                Operation Progress
              </CardTitle>
              <Badge variant={
                progress.status === 'completed' ? 'secondary' :
                progress.status === 'failed' ? 'destructive' : 'default'
              }>
                {progress.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress</span>
                <span>{progress.completed} / {progress.total}</span>
              </div>
              <Progress value={(progress.completed / progress.total) * 100} />
            </div>

            {progress.errors > 0 && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  {progress.errors} operation(s) failed. Check the results below for details.
                </AlertDescription>
              </Alert>
            )}

            {progress.results && progress.results.length > 0 && (
              <div className="space-y-2">
                <Label>Operation Results</Label>
                <div className="max-h-40 overflow-y-auto space-y-1">
                  {progress.results.map((result, index) => (
                    <div key={index} className={`text-sm p-2 rounded flex items-center gap-2 ${
                      result.status === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                    }`}>
                      {result.status === 'success' ? 
                        <CheckCircle className="h-3 w-3" /> : 
                        <XCircle className="h-3 w-3" />
                      }
                      <span>Record {result.id}: {result.message || result.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {progress.status === 'completed' && (
              <Button variant="outline" size="sm" onClick={() => setProgress(null)}>
                Close
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Operation Input Dialog */}
      {selectedOperation && selectedOperation.requiresInput && (
        <Dialog open={!!selectedOperation} onOpenChange={() => setSelectedOperation(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {selectedOperation.icon}
                {selectedOperation.name}
              </DialogTitle>
              <DialogDescription>
                {selectedOperation.description || 'Configure parameters for this operation'}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              {selectedOperation.fields?.map((field) => (
                <div key={field.name} className="space-y-2">
                  <Label htmlFor={field.name}>
                    {field.label}
                    {field.required && <span className="text-destructive">*</span>}
                  </Label>
                  
                  {field.type === 'select' ? (
                    <Select 
                      value={operationParams[field.name] || ''} 
                      onValueChange={(value) => setOperationParams(prev => ({ ...prev, [field.name]: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={`Select ${field.label.toLowerCase()}`} />
                      </SelectTrigger>
                      <SelectContent>
                        {field.options?.map((option) => (
                          <SelectItem key={option} value={option.toLowerCase()}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      id={field.name}
                      type={field.type}
                      value={operationParams[field.name] || ''}
                      onChange={(e) => setOperationParams(prev => ({ ...prev, [field.name]: e.target.value }))}
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                    />
                  )}
                </div>
              ))}
              
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setSelectedOperation(null)}>
                  Cancel
                </Button>
                <Button onClick={() => {
                  performOperation(selectedOperation);
                  setSelectedOperation(null);
                }}>
                  Execute Operation
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmation} onOpenChange={setShowConfirmation}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              Confirm Operation
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to {selectedOperation?.name.toLowerCase() || 'perform this operation on'} {selectedItems.length} record(s)?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => {
              setShowConfirmation(false);
              setSelectedOperation(null);
            }}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={() => {
              if (selectedOperation) {
                performOperation(selectedOperation);
              }
              setShowConfirmation(false);
              setSelectedOperation(null);
            }}>
              Confirm
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Import Dialog */}
      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Import Records
            </DialogTitle>
            <DialogDescription>
              Upload a file to import multiple records at once. Supported formats include CSV, Excel, and JSON.
            </DialogDescription>
          </DialogHeader>
          
          <Tabs defaultValue="upload" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="upload">Upload File</TabsTrigger>
              <TabsTrigger value="options">Import Options</TabsTrigger>
            </TabsList>

            <TabsContent value="upload" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="import-file">Select File</Label>
                <Input
                  id="import-file"
                  type="file"
                  accept=".csv,.xlsx,.json"
                  onChange={handleFileChange}
                />
                <p className="text-sm text-muted-foreground">
                  Supported formats: CSV, Excel (.xlsx), JSON
                </p>
              </div>

              {importFile && (
                <div className="p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    <span className="text-sm font-medium">{importFile.name}</span>
                    <Badge variant="outline">{(importFile.size / 1024).toFixed(1)} KB</Badge>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="options" className="space-y-4">
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label>Import Mode</Label>
                  <Select 
                    value={importOptions.mode || 'create'} 
                    onValueChange={(value) => setImportOptions(prev => ({ ...prev, mode: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="create">Create new records only</SelectItem>
                      <SelectItem value="update">Update existing records only</SelectItem>
                      <SelectItem value="upsert">Create new or update existing</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Duplicate Handling</Label>
                  <Select 
                    value={importOptions.duplicates || 'skip'} 
                    onValueChange={(value) => setImportOptions(prev => ({ ...prev, duplicates: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="skip">Skip duplicates</SelectItem>
                      <SelectItem value="overwrite">Overwrite duplicates</SelectItem>
                      <SelectItem value="error">Error on duplicates</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>
          </Tabs>
          
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowImportDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleImport} disabled={!importFile}>
              <Upload className="h-3 w-3 mr-1" />
              Import
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}