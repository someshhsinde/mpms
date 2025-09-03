import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Checkbox } from './ui/checkbox';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Separator } from './ui/separator';
import { 
  CalendarIcon, 
  AlertCircle, 
  Save, 
  X, 
  Plus, 
  Trash2, 
  Edit3, 
  Copy, 
  Upload, 
  Download,
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  EyeOff
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from './ui/utils';
import { api } from '../utils/api';

interface CustomField {
  id: string;
  name: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'boolean' | 'select' | 'textarea' | 'email' | 'tel';
  module: string;
  required: boolean;
  options?: string[];
  defaultValue?: string;
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
  order: number;
  active: boolean;
}

interface FormData {
  [key: string]: any;
}

interface ValidationErrors {
  [key: string]: string;
}

interface DynamicFormBuilderProps {
  module: string;
  data?: FormData;
  onSave: (data: FormData) => Promise<void>;
  onCancel: () => void;
  title?: string;
  description?: string;
  mode?: 'create' | 'edit' | 'view';
  showBuiltInFields?: boolean;
  builtInFields?: CustomField[];
}

export function DynamicFormBuilder({
  module,
  data = {},
  onSave,
  onCancel,
  title = 'Form',
  description,
  mode = 'create',
  showBuiltInFields = true,
  builtInFields = []
}: DynamicFormBuilderProps) {
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [formData, setFormData] = useState<FormData>(data);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    loadCustomFields();
  }, [module]);

  useEffect(() => {
    // Initialize form data with default values
    const allFields = [...(showBuiltInFields ? builtInFields : []), ...customFields];
    const initialData = { ...data };
    
    allFields.forEach(field => {
      if (!(field.name in initialData) && field.defaultValue) {
        initialData[field.name] = field.defaultValue;
      }
    });
    
    setFormData(initialData);
  }, [customFields, data, showBuiltInFields, builtInFields]);

  const loadCustomFields = async () => {
    try {
      setLoading(true);
      const fields = await api.getCustomFields?.() || [];
      setCustomFields(fields.filter(f => f.module === module && f.active));
    } catch (error) {
      console.error('Error loading custom fields:', error);
      setCustomFields([]);
    } finally {
      setLoading(false);
    }
  };

  const validateField = (field: CustomField, value: any): string | null => {
    // Required field validation
    if (field.required && (!value || (typeof value === 'string' && !value.trim()))) {
      return `${field.label} is required`;
    }

    if (!value) return null;

    // Type-specific validation
    switch (field.type) {
      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          return 'Please enter a valid email address';
        }
        break;

      case 'tel':
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        if (!phoneRegex.test(value.replace(/[-\s]/g, ''))) {
          return 'Please enter a valid phone number';
        }
        break;

      case 'number':
        const numValue = parseFloat(value);
        if (isNaN(numValue)) {
          return 'Please enter a valid number';
        }
        if (field.validation?.min && numValue < field.validation.min) {
          return `Value must be at least ${field.validation.min}`;
        }
        if (field.validation?.max && numValue > field.validation.max) {
          return `Value must not exceed ${field.validation.max}`;
        }
        break;

      case 'text':
      case 'textarea':
        if (field.validation?.min && value.length < field.validation.min) {
          return `Must be at least ${field.validation.min} characters`;
        }
        if (field.validation?.max && value.length > field.validation.max) {
          return `Must not exceed ${field.validation.max} characters`;
        }
        if (field.validation?.pattern) {
          const regex = new RegExp(field.validation.pattern);
          if (!regex.test(value)) {
            return 'Please enter a valid value';
          }
        }
        break;
    }

    return null;
  };

  const validateForm = (): boolean => {
    const allFields = [...(showBuiltInFields ? builtInFields : []), ...customFields];
    const newErrors: ValidationErrors = {};

    allFields.forEach(field => {
      const error = validateField(field, formData[field.name]);
      if (error) {
        newErrors[field.name] = error;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFieldChange = (fieldName: string, value: any) => {
    setFormData(prev => ({ ...prev, [fieldName]: value }));
    
    // Clear error for this field
    if (errors[fieldName]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[fieldName];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      setSaving(true);
      await onSave(formData);
    } catch (error) {
      console.error('Error saving form:', error);
    } finally {
      setSaving(false);
    }
  };

  const renderField = (field: CustomField) => {
    const value = formData[field.name];
    const error = errors[field.name];

    const fieldProps = {
      id: field.name,
      name: field.name,
      disabled: mode === 'view'
    };

    let fieldElement;

    switch (field.type) {
      case 'text':
      case 'email':
      case 'tel':
        fieldElement = (
          <Input
            {...fieldProps}
            type={field.type}
            value={value || ''}
            onChange={(e) => handleFieldChange(field.name, e.target.value)}
            placeholder={`Enter ${field.label.toLowerCase()}`}
            className={error ? 'border-destructive' : ''}
          />
        );
        break;

      case 'number':
        fieldElement = (
          <Input
            {...fieldProps}
            type="number"
            value={value || ''}
            onChange={(e) => handleFieldChange(field.name, parseFloat(e.target.value) || '')}
            min={field.validation?.min}
            max={field.validation?.max}
            placeholder={`Enter ${field.label.toLowerCase()}`}
            className={error ? 'border-destructive' : ''}
          />
        );
        break;

      case 'textarea':
        fieldElement = (
          <Textarea
            {...fieldProps}
            value={value || ''}
            onChange={(e) => handleFieldChange(field.name, e.target.value)}
            placeholder={`Enter ${field.label.toLowerCase()}`}
            rows={3}
            className={error ? 'border-destructive' : ''}
          />
        );
        break;

      case 'select':
        fieldElement = (
          <Select
            value={value || ''}
            onValueChange={(newValue) => handleFieldChange(field.name, newValue)}
            disabled={mode === 'view'}
          >
            <SelectTrigger className={error ? 'border-destructive' : ''}>
              <SelectValue placeholder={`Select ${field.label.toLowerCase()}`} />
            </SelectTrigger>
            <SelectContent>
              {field.options?.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
        break;

      case 'boolean':
        fieldElement = (
          <div className="flex items-center space-x-2">
            <Switch
              {...fieldProps}
              checked={value || false}
              onCheckedChange={(checked) => handleFieldChange(field.name, checked)}
            />
            <Label htmlFor={field.name} className="text-sm">
              {value ? 'Yes' : 'No'}
            </Label>
          </div>
        );
        break;

      case 'date':
        fieldElement = (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left",
                  !value && "text-muted-foreground",
                  error && "border-destructive"
                )}
                disabled={mode === 'view'}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {value ? format(new Date(value), "PPP") : `Pick ${field.label.toLowerCase()}`}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={value ? new Date(value) : undefined}
                onSelect={(date) => handleFieldChange(field.name, date?.toISOString())}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        );
        break;

      default:
        fieldElement = (
          <Input
            {...fieldProps}
            value={value || ''}
            onChange={(e) => handleFieldChange(field.name, e.target.value)}
            className={error ? 'border-destructive' : ''}
          />
        );
    }

    return (
      <div key={field.id} className="space-y-2">
        <Label htmlFor={field.name} className="flex items-center gap-1">
          {field.label}
          {field.required && <span className="text-destructive">*</span>}
          {mode === 'view' && (
            <Badge variant="outline" className="ml-2 text-xs">
              {field.type}
            </Badge>
          )}
        </Label>
        {fieldElement}
        {error && (
          <div className="flex items-center gap-1 text-sm text-destructive">
            <AlertCircle className="h-3 w-3" />
            {error}
          </div>
        )}
        {field.validation && mode !== 'view' && (
          <p className="text-xs text-muted-foreground">
            {field.validation.min && `Min: ${field.validation.min}`}
            {field.validation.max && ` Max: ${field.validation.max}`}
            {field.validation.pattern && ` Pattern: ${field.validation.pattern}`}
          </p>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/4"></div>
            <div className="h-10 bg-muted rounded"></div>
            <div className="h-4 bg-muted rounded w-1/4"></div>
            <div className="h-10 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const allFields = [...(showBuiltInFields ? builtInFields : []), ...customFields]
    .sort((a, b) => a.order - b.order);

  const requiredFields = allFields.filter(f => f.required);
  const optionalFields = allFields.filter(f => !f.required);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              {title}
              {mode === 'view' && <Eye className="h-4 w-4 text-muted-foreground" />}
              {mode === 'edit' && <Edit3 className="h-4 w-4 text-muted-foreground" />}
              {mode === 'create' && <Plus className="h-4 w-4 text-muted-foreground" />}
            </CardTitle>
            {description && <CardDescription>{description}</CardDescription>}
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline">
              {allFields.length} fields
            </Badge>
            {optionalFields.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAdvanced(!showAdvanced)}
              >
                {showAdvanced ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                <span className="ml-1">
                  {showAdvanced ? 'Hide' : 'Show'} Optional ({optionalFields.length})
                </span>
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Required Fields */}
          {requiredFields.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <h3 className="font-medium">Required Information</h3>
                <Badge variant="destructive" className="text-xs">
                  {requiredFields.length} required
                </Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {requiredFields.map(renderField)}
              </div>
            </div>
          )}

          {/* Optional Fields */}
          {optionalFields.length > 0 && (
            <>
              {requiredFields.length > 0 && <Separator />}
              <div className={`space-y-4 ${!showAdvanced ? 'hidden' : ''}`}>
                <div className="flex items-center gap-2">
                  <h3 className="font-medium">Additional Information</h3>
                  <Badge variant="secondary" className="text-xs">
                    Optional
                  </Badge>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {optionalFields.map(renderField)}
                </div>
              </div>
            </>
          )}

          {/* Form Actions */}
          {mode !== 'view' && (
            <>
              <Separator />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={onCancel}>
                  <X className="h-3 w-3 mr-1" />
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-current mr-1"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-3 w-3 mr-1" />
                      {mode === 'create' ? 'Create' : 'Update'}
                    </>
                  )}
                </Button>
              </div>
            </>
          )}

          {/* Validation Summary */}
          {Object.keys(errors).length > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Please fix the following errors:
                <ul className="list-disc list-inside mt-2">
                  {Object.entries(errors).map(([field, error]) => (
                    <li key={field} className="text-sm">{error}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}
        </form>
      </CardContent>
    </Card>
  );
}

// Enhanced Data Table Component with Advanced Features
interface DataTableProps<T> {
  data: T[];
  columns: {
    key: string;
    label: string;
    type?: 'text' | 'number' | 'date' | 'boolean' | 'badge' | 'actions';
    render?: (value: any, row: T) => React.ReactNode;
    sortable?: boolean;
    filterable?: boolean;
  }[];
  onView?: (row: T) => void;
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  onBulkAction?: (action: string, selectedRows: T[]) => void;
  searchable?: boolean;
  exportable?: boolean;
  importable?: boolean;
  customFields?: CustomField[];
}

export function EnhancedDataTable<T extends { id: string }>({
  data,
  columns,
  onView,
  onEdit,
  onDelete,
  onBulkAction,
  searchable = true,
  exportable = true,
  importable = true,
  customFields = []
}: DataTableProps<T>) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [filters, setFilters] = useState<Record<string, string>>({});

  const filteredData = React.useMemo(() => {
    let filtered = [...data];

    // Apply search
    if (searchTerm) {
      filtered = filtered.filter(row =>
        Object.values(row).some(value =>
          String(value).toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    // Apply filters
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        filtered = filtered.filter(row => {
          const rowValue = (row as any)[key];
          return String(rowValue).toLowerCase().includes(value.toLowerCase());
        });
      }
    });

    // Apply sorting
    if (sortConfig) {
      filtered.sort((a, b) => {
        const aValue = (a as any)[sortConfig.key];
        const bValue = (b as any)[sortConfig.key];
        
        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  }, [data, searchTerm, filters, sortConfig]);

  const handleSort = (key: string) => {
    setSortConfig(current => ({
      key,
      direction: current?.key === key && current.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRows(new Set(filteredData.map(row => row.id)));
    } else {
      setSelectedRows(new Set());
    }
  };

  const handleRowSelect = (rowId: string, checked: boolean) => {
    const newSelected = new Set(selectedRows);
    if (checked) {
      newSelected.add(rowId);
    } else {
      newSelected.delete(rowId);
    }
    setSelectedRows(newSelected);
  };

  const handleExport = () => {
    const csv = [
      columns.map(col => col.label).join(','),
      ...filteredData.map(row =>
        columns.map(col => (row as any)[col.key] || '').join(',')
      )
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'export.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Table Toolbar */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 flex-1">
          {searchable && (
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
          )}
          <Button variant="outline" size="sm">
            <Filter className="h-3 w-3 mr-1" />
            Filters ({Object.values(filters).filter(Boolean).length})
          </Button>
        </div>

        <div className="flex items-center gap-2">
          {selectedRows.size > 0 && onBulkAction && (
            <div className="flex items-center gap-2 px-3 py-1 bg-muted rounded-md">
              <span className="text-sm">{selectedRows.size} selected</span>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => onBulkAction('delete', filteredData.filter(row => selectedRows.has(row.id)))}
              >
                <Trash2 className="h-3 w-3 mr-1" />
                Delete
              </Button>
            </div>
          )}
          
          {exportable && (
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-3 w-3 mr-1" />
              Export
            </Button>
          )}
          
          {importable && (
            <Button variant="outline" size="sm">
              <Upload className="h-3 w-3 mr-1" />
              Import
            </Button>
          )}
        </div>
      </div>

      {/* Data Table */}
      <div className="rounded-md border">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="p-3 text-left">
                  <Checkbox
                    checked={selectedRows.size === filteredData.length && filteredData.length > 0}
                    onCheckedChange={handleSelectAll}
                  />
                </th>
                {columns.map((column) => (
                  <th
                    key={column.key}
                    className={`p-3 text-left ${column.sortable ? 'cursor-pointer hover:bg-muted' : ''}`}
                    onClick={column.sortable ? () => handleSort(column.key) : undefined}
                  >
                    <div className="flex items-center gap-1">
                      {column.label}
                      {column.sortable && sortConfig?.key === column.key && (
                        <span className="text-xs">
                          {sortConfig.direction === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
                <th className="p-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 2} className="p-8 text-center text-muted-foreground">
                    No data found
                  </td>
                </tr>
              ) : (
                filteredData.map((row) => (
                  <tr key={row.id} className="hover:bg-muted/50">
                    <td className="p-3">
                      <Checkbox
                        checked={selectedRows.has(row.id)}
                        onCheckedChange={(checked) => handleRowSelect(row.id, checked as boolean)}
                      />
                    </td>
                    {columns.map((column) => (
                      <td key={column.key} className="p-3">
                        {column.render
                          ? column.render((row as any)[column.key], row)
                          : String((row as any)[column.key] || '')
                        }
                      </td>
                    ))}
                    <td className="p-3">
                      <div className="flex items-center gap-1">
                        {onView && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onView(row)}
                          >
                            <Eye className="h-3 w-3" />
                          </Button>
                        )}
                        {onEdit && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onEdit(row)}
                          >
                            <Edit3 className="h-3 w-3" />
                          </Button>
                        )}
                        {onDelete && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onDelete(row)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        )}
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-3 w-3" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Table Footer */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          Showing {filteredData.length} of {data.length} entries
        </span>
        <span>
          {selectedRows.size > 0 && `${selectedRows.size} selected`}
        </span>
      </div>
    </div>
  );
}