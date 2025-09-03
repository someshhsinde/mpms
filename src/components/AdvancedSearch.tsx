import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Calendar } from './ui/calendar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  Search, 
  Filter, 
  X, 
  Plus, 
  Save, 
  Download, 
  Upload,
  CalendarIcon,
  MoreHorizontal,
  Trash2,
  Edit3,
  Copy,
  RefreshCw,
  Settings
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from './ui/utils';

interface CustomField {
  id: string;
  name: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'boolean' | 'select' | 'textarea' | 'email' | 'tel';
  options?: string[];
}

interface SearchFilter {
  id: string;
  field: string;
  operator: 'equals' | 'contains' | 'starts_with' | 'ends_with' | 'greater_than' | 'less_than' | 'between' | 'in' | 'not_in';
  value: any;
  value2?: any; // For 'between' operator
}

interface SavedSearch {
  id: string;
  name: string;
  filters: SearchFilter[];
  createdAt: string;
  global?: boolean;
}

interface AdvancedSearchProps {
  fields: CustomField[];
  onSearch: (filters: SearchFilter[]) => void;
  onSaveSearch?: (search: Omit<SavedSearch, 'id' | 'createdAt'>) => void;
  savedSearches?: SavedSearch[];
  placeholder?: string;
  module?: string;
}

export function AdvancedSearch({ 
  fields, 
  onSearch, 
  onSaveSearch, 
  savedSearches = [], 
  placeholder = "Search...",
  module 
}: AdvancedSearchProps) {
  const [searchMode, setSearchMode] = useState<'simple' | 'advanced'>('simple');
  const [simpleSearch, setSimpleSearch] = useState('');
  const [filters, setFilters] = useState<SearchFilter[]>([]);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [searchName, setSearchName] = useState('');
  const [isGlobalSearch, setIsGlobalSearch] = useState(false);

  useEffect(() => {
    if (searchMode === 'simple') {
      // Convert simple search to filters
      if (simpleSearch.trim()) {
        const searchFilters = fields
          .filter(f => f.type === 'text' || f.type === 'email' || f.type === 'textarea')
          .map(f => ({
            id: Date.now().toString() + f.id,
            field: f.name,
            operator: 'contains' as const,
            value: simpleSearch
          }));
        onSearch(searchFilters);
      } else {
        onSearch([]);
      }
    } else {
      onSearch(filters);
    }
  }, [simpleSearch, filters, searchMode, fields, onSearch]);

  const addFilter = () => {
    const newFilter: SearchFilter = {
      id: Date.now().toString(),
      field: fields[0]?.name || '',
      operator: 'equals',
      value: ''
    };
    setFilters([...filters, newFilter]);
  };

  const updateFilter = (filterId: string, updates: Partial<SearchFilter>) => {
    setFilters(filters.map(filter => 
      filter.id === filterId ? { ...filter, ...updates } : filter
    ));
  };

  const removeFilter = (filterId: string) => {
    setFilters(filters.filter(filter => filter.id !== filterId));
  };

  const clearAllFilters = () => {
    setFilters([]);
    setSimpleSearch('');
  };

  const loadSavedSearch = (savedSearch: SavedSearch) => {
    setFilters(savedSearch.filters);
    setSearchMode('advanced');
  };

  const saveCurrentSearch = () => {
    if (!onSaveSearch || !searchName.trim()) return;

    onSaveSearch({
      name: searchName,
      filters: filters,
      global: isGlobalSearch
    });

    setShowSaveDialog(false);
    setSearchName('');
    setIsGlobalSearch(false);
  };

  const getOperatorsForField = (field: CustomField) => {
    const baseOperators = [
      { value: 'equals', label: 'Equals' },
      { value: 'contains', label: 'Contains' }
    ];

    switch (field.type) {
      case 'text':
      case 'email':
      case 'textarea':
        return [
          ...baseOperators,
          { value: 'starts_with', label: 'Starts with' },
          { value: 'ends_with', label: 'Ends with' }
        ];
      case 'number':
      case 'date':
        return [
          ...baseOperators,
          { value: 'greater_than', label: 'Greater than' },
          { value: 'less_than', label: 'Less than' },
          { value: 'between', label: 'Between' }
        ];
      case 'select':
        return [
          ...baseOperators,
          { value: 'in', label: 'In' },
          { value: 'not_in', label: 'Not in' }
        ];
      case 'boolean':
        return [{ value: 'equals', label: 'Equals' }];
      default:
        return baseOperators;
    }
  };

  const renderFilterValue = (filter: SearchFilter, field: CustomField) => {
    const updateValue = (value: any) => updateFilter(filter.id, { value });
    const updateValue2 = (value2: any) => updateFilter(filter.id, { value2 });

    switch (field.type) {
      case 'select':
        if (filter.operator === 'in' || filter.operator === 'not_in') {
          return (
            <div className="space-y-2">
              <Label>Values (comma-separated)</Label>
              <Input
                value={filter.value || ''}
                onChange={(e) => updateValue(e.target.value)}
                placeholder="option1, option2, option3"
              />
            </div>
          );
        }
        return (
          <Select value={filter.value || ''} onValueChange={updateValue}>
            <SelectTrigger>
              <SelectValue placeholder="Select value" />
            </SelectTrigger>
            <SelectContent>
              {field.options?.map(option => (
                <SelectItem key={option} value={option}>{option}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case 'boolean':
        return (
          <Select value={filter.value?.toString() || ''} onValueChange={(v) => updateValue(v === 'true')}>
            <SelectTrigger>
              <SelectValue placeholder="Select value" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="true">Yes</SelectItem>
              <SelectItem value="false">No</SelectItem>
            </SelectContent>
          </Select>
        );

      case 'date':
        if (filter.operator === 'between') {
          return (
            <div className="grid grid-cols-2 gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="justify-start">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {filter.value ? format(new Date(filter.value), "PPP") : "From date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={filter.value ? new Date(filter.value) : undefined}
                    onSelect={(date) => updateValue(date?.toISOString())}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="justify-start">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {filter.value2 ? format(new Date(filter.value2), "PPP") : "To date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={filter.value2 ? new Date(filter.value2) : undefined}
                    onSelect={(date) => updateValue2(date?.toISOString())}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          );
        }
        return (
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="justify-start">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {filter.value ? format(new Date(filter.value), "PPP") : "Pick a date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={filter.value ? new Date(filter.value) : undefined}
                onSelect={(date) => updateValue(date?.toISOString())}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        );

      case 'number':
        if (filter.operator === 'between') {
          return (
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                value={filter.value || ''}
                onChange={(e) => updateValue(parseFloat(e.target.value))}
                placeholder="From"
              />
              <Input
                type="number"
                value={filter.value2 || ''}
                onChange={(e) => updateValue2(parseFloat(e.target.value))}
                placeholder="To"
              />
            </div>
          );
        }
        return (
          <Input
            type="number"
            value={filter.value || ''}
            onChange={(e) => updateValue(parseFloat(e.target.value))}
            placeholder="Enter number"
          />
        );

      default:
        return (
          <Input
            value={filter.value || ''}
            onChange={(e) => updateValue(e.target.value)}
            placeholder="Enter value"
          />
        );
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Advanced Search
              {filters.length > 0 && (
                <Badge variant="secondary">{filters.length} filter{filters.length !== 1 ? 's' : ''}</Badge>
              )}
            </CardTitle>
            <CardDescription>Search and filter records using custom criteria</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {(filters.length > 0 || simpleSearch) && (
              <Button variant="outline" size="sm" onClick={clearAllFilters}>
                <X className="h-3 w-3 mr-1" />
                Clear
              </Button>
            )}
            {filters.length > 0 && onSaveSearch && (
              <Button variant="outline" size="sm" onClick={() => setShowSaveDialog(true)}>
                <Save className="h-3 w-3 mr-1" />
                Save
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs value={searchMode} onValueChange={(value) => setSearchMode(value as any)}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="simple">Simple Search</TabsTrigger>
            <TabsTrigger value="advanced">Advanced Filters</TabsTrigger>
          </TabsList>

          <TabsContent value="simple" className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                value={simpleSearch}
                onChange={(e) => setSimpleSearch(e.target.value)}
                placeholder={placeholder}
                className="pl-9"
              />
            </div>
            <p className="text-sm text-muted-foreground">
              Search across all text fields. Use Advanced Filters for more precise control.
            </p>
          </TabsContent>

          <TabsContent value="advanced" className="space-y-4">
            {/* Saved Searches */}
            {savedSearches.length > 0 && (
              <div className="space-y-2">
                <Label>Saved Searches</Label>
                <div className="flex flex-wrap gap-2">
                  {savedSearches.map(search => (
                    <Button
                      key={search.id}
                      variant="outline"
                      size="sm"
                      onClick={() => loadSavedSearch(search)}
                      className="justify-start"
                    >
                      <Search className="h-3 w-3 mr-1" />
                      {search.name}
                      {search.global && <Badge variant="secondary" className="ml-1 text-xs">Global</Badge>}
                    </Button>
                  ))}
                </div>
                <Separator />
              </div>
            )}

            {/* Filters */}
            <div className="space-y-4">
              {filters.length > 0 && (
                <div className="space-y-3">
                  {filters.map((filter, index) => {
                    const field = fields.find(f => f.name === filter.field);
                    if (!field) return null;

                    return (
                      <Card key={filter.id} className="p-4">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                          {/* Field Selection */}
                          <div className="space-y-2">
                            <Label>Field</Label>
                            <Select 
                              value={filter.field} 
                              onValueChange={(value) => updateFilter(filter.id, { field: value })}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {fields.map(field => (
                                  <SelectItem key={field.id} value={field.name}>
                                    {field.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          {/* Operator Selection */}
                          <div className="space-y-2">
                            <Label>Operator</Label>
                            <Select 
                              value={filter.operator} 
                              onValueChange={(value) => updateFilter(filter.id, { operator: value as any })}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {getOperatorsForField(field).map(op => (
                                  <SelectItem key={op.value} value={op.value}>
                                    {op.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          {/* Value Input */}
                          <div className="space-y-2">
                            <Label>Value</Label>
                            {renderFilterValue(filter, field)}
                          </div>

                          {/* Actions */}
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeFilter(filter.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                            {index > 0 && (
                              <Badge variant="outline" className="text-xs">
                                AND
                              </Badge>
                            )}
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}

              <Button variant="outline" onClick={addFilter} className="w-full">
                <Plus className="h-3 w-3 mr-1" />
                Add Filter
              </Button>
            </div>
          </TabsContent>
        </Tabs>

        {/* Save Search Dialog */}
        {showSaveDialog && (
          <Card className="p-4 border-primary">
            <div className="space-y-3">
              <Label>Save Search</Label>
              <Input
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                placeholder="Enter search name"
              />
              <div className="flex items-center space-x-2">
                <Switch
                  id="global-search"
                  checked={isGlobalSearch}
                  onCheckedChange={setIsGlobalSearch}
                />
                <Label htmlFor="global-search" className="text-sm">
                  Make this search available to all users
                </Label>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={saveCurrentSearch} disabled={!searchName.trim()}>
                  <Save className="h-3 w-3 mr-1" />
                  Save
                </Button>
                <Button variant="outline" size="sm" onClick={() => setShowSaveDialog(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </Card>
        )}
      </CardContent>
    </Card>
  );
}

// Quick Search Component for inline usage
interface QuickSearchProps {
  fields: CustomField[];
  onSearch: (query: string, filters: SearchFilter[]) => void;
  placeholder?: string;
  showFilters?: boolean;
}

export function QuickSearch({ 
  fields, 
  onSearch, 
  placeholder = "Search...", 
  showFilters = false 
}: QuickSearchProps) {
  const [query, setQuery] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [quickFilters, setQuickFilters] = useState<Record<string, string>>({});

  const handleSearch = (searchQuery: string) => {
    setQuery(searchQuery);
    
    // Convert quick filters to SearchFilter format
    const filters: SearchFilter[] = Object.entries(quickFilters)
      .filter(([_, value]) => value)
      .map(([field, value]) => ({
        id: Date.now().toString() + field,
        field,
        operator: 'contains' as const,
        value
      }));

    onSearch(searchQuery, filters);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder={placeholder}
            className="pl-9"
          />
        </div>
        {showFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAdvanced(!showAdvanced)}
          >
            <Filter className="h-3 w-3 mr-1" />
            Filters
          </Button>
        )}
      </div>

      {showAdvanced && showFilters && (
        <Card className="p-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {fields.filter(f => f.type === 'text' || f.type === 'select').slice(0, 6).map(field => (
              <div key={field.id} className="space-y-1">
                <Label className="text-xs">{field.label}</Label>
                {field.type === 'select' ? (
                  <Select
                    value={quickFilters[field.name] || ''}
                    onValueChange={(value) => {
                      setQuickFilters(prev => ({ ...prev, [field.name]: value }));
                      handleSearch(query);
                    }}
                  >
                    <SelectTrigger className="h-8">
                      <SelectValue placeholder="Any" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Any</SelectItem>
                      {field.options?.map(option => (
                        <SelectItem key={option} value={option}>{option}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    value={quickFilters[field.name] || ''}
                    onChange={(e) => {
                      setQuickFilters(prev => ({ ...prev, [field.name]: e.target.value }));
                      handleSearch(query);
                    }}
                    placeholder="Any"
                    className="h-8"
                  />
                )}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}