import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
  Filter,
  X,
  MoreHorizontal,
  Search,
  Settings2,
  Eye,
  EyeOff,
  Loader2,
  FileDown,
  FileSpreadsheet,
  FileText,
} from 'lucide-react';
import { cn } from '@/components/ui/utils';

export interface ColumnDef<T = any> {
  id: string;
  header: string | React.ReactNode;
  accessor?: string | ((row: T) => any);
  cell?: (info: { row: T; value: any; index: number }) => React.ReactNode;
  sortable?: boolean;
  filterable?: boolean;
  filterType?: 'text' | 'select' | 'date' | 'number' | 'boolean';
  filterOptions?: Array<{ label: string; value: any }>;
  width?: number | string;
  minWidth?: number;
  maxWidth?: number;
  hidden?: boolean;
  sticky?: 'left' | 'right';
  className?: string;
  headerClassName?: string;
  cellClassName?: string | ((row: T) => string);
}

export interface DataTableProps<T = any> {
  data: T[];
  columns: ColumnDef<T>[];
  loading?: boolean;
  error?: string | null;
  // Pagination
  pagination?: boolean;
  pageSize?: number;
  pageSizeOptions?: number[];
  currentPage?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  // Sorting
  sortable?: boolean;
  defaultSort?: { column: string; direction: 'asc' | 'desc' };
  onSort?: (column: string, direction: 'asc' | 'desc' | null) => void;
  // Filtering
  filterable?: boolean;
  globalFilter?: boolean;
  onFilter?: (filters: Record<string, any>) => void;
  onGlobalFilter?: (value: string) => void;
  // Selection
  selectable?: boolean;
  selectedRows?: T[];
  onSelectionChange?: (rows: T[]) => void;
  getRowId?: (row: T) => string | number;
  // Export
  exportable?: boolean;
  exportFilename?: string;
  onExport?: (format: 'csv' | 'json' | 'excel') => void;
  // Actions
  actions?: (row: T) => React.ReactNode;
  bulkActions?: Array<{
    label: string;
    icon?: React.ReactNode;
    action: (rows: T[]) => void;
    variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  }>;
  // Customization
  title?: string;
  description?: string;
  emptyMessage?: string;
  className?: string;
  striped?: boolean;
  bordered?: boolean;
  hoverable?: boolean;
  compact?: boolean;
  responsive?: boolean;
  virtualized?: boolean;
  height?: number | string;
}

export function DataTable<T = any>({
  data,
  columns,
  loading = false,
  error = null,
  // Pagination
  pagination = true,
  pageSize: initialPageSize = 10,
  pageSizeOptions = [10, 25, 50, 100],
  currentPage: externalPage,
  totalCount,
  onPageChange,
  onPageSizeChange,
  // Sorting
  sortable = true,
  defaultSort,
  onSort,
  // Filtering
  filterable = true,
  globalFilter = true,
  onFilter,
  onGlobalFilter,
  // Selection
  selectable = false,
  selectedRows = [],
  onSelectionChange,
  getRowId = (row: any) => row.id,
  // Export
  exportable = true,
  exportFilename = 'data-export',
  onExport,
  // Actions
  actions,
  bulkActions = [],
  // Customization
  title,
  description,
  emptyMessage = 'No data available',
  className,
  striped = true,
  bordered = true,
  hoverable = true,
  compact = false,
  responsive = true,
  virtualized = false,
  height,
}: DataTableProps<T>) {
  // State
  const [internalPage, setInternalPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [sortColumn, setSortColumn] = useState<string | null>(defaultSort?.column || null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc' | null>(defaultSort?.direction || null);
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [globalFilterValue, setGlobalFilterValue] = useState('');
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string | number>>(new Set());
  const [visibleColumns, setVisibleColumns] = useState<Set<string>>(
    new Set(columns.filter(col => !col.hidden).map(col => col.id))
  );
  const [isExporting, setIsExporting] = useState(false);

  const currentPage = externalPage || internalPage;
  const totalPages = totalCount ? Math.ceil(totalCount / pageSize) : Math.ceil(data.length / pageSize);

  // Memoized calculations
  const processedData = useMemo(() => {
    let result = [...data];

    // Apply filters
    if (globalFilterValue && !onGlobalFilter) {
      result = result.filter(row => {
        return columns.some(col => {
          const value = col.accessor
            ? typeof col.accessor === 'string'
              ? (row as any)[col.accessor]
              : col.accessor(row)
            : null;
          return String(value).toLowerCase().includes(globalFilterValue.toLowerCase());
        });
      });
    }

    Object.entries(filters).forEach(([columnId, filterValue]) => {
      if (filterValue !== undefined && filterValue !== null && filterValue !== '') {
        const column = columns.find(col => col.id === columnId);
        if (column) {
          result = result.filter(row => {
            const value = column.accessor
              ? typeof column.accessor === 'string'
                ? (row as any)[column.accessor]
                : column.accessor(row)
              : null;
            
            if (column.filterType === 'select') {
              return value === filterValue;
            }
            return String(value).toLowerCase().includes(String(filterValue).toLowerCase());
          });
        }
      }
    });

    // Apply sorting
    if (sortColumn && sortDirection && !onSort) {
      const column = columns.find(col => col.id === sortColumn);
      if (column) {
        result.sort((a, b) => {
          const aValue = column.accessor
            ? typeof column.accessor === 'string'
              ? (a as any)[column.accessor]
              : column.accessor(a)
            : null;
          const bValue = column.accessor
            ? typeof column.accessor === 'string'
              ? (b as any)[column.accessor]
              : column.accessor(b)
            : null;

          if (aValue === null || aValue === undefined) return 1;
          if (bValue === null || bValue === undefined) return -1;

          if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
          if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
          return 0;
        });
      }
    }

    return result;
  }, [data, filters, globalFilterValue, sortColumn, sortDirection, columns, onGlobalFilter, onSort]);

  const paginatedData = useMemo(() => {
    if (!pagination || onPageChange) return processedData;
    const startIndex = (currentPage - 1) * pageSize;
    return processedData.slice(startIndex, startIndex + pageSize);
  }, [processedData, currentPage, pageSize, pagination, onPageChange]);

  // Handlers
  const handleSort = useCallback((columnId: string) => {
    if (!sortable) return;

    if (onSort) {
      const newDirection = 
        sortColumn === columnId
          ? sortDirection === 'asc'
            ? 'desc'
            : sortDirection === 'desc'
            ? null
            : 'asc'
          : 'asc';
      onSort(columnId, newDirection);
    } else {
      setSortColumn(prev => {
        if (prev === columnId) {
          setSortDirection(dir => 
            dir === 'asc' ? 'desc' : dir === 'desc' ? null : 'asc'
          );
          return dir === 'desc' ? null : columnId;
        }
        setSortDirection('asc');
        return columnId;
      });
    }
  }, [sortable, sortColumn, sortDirection, onSort]);

  const handleFilter = useCallback((columnId: string, value: any) => {
    if (onFilter) {
      onFilter({ ...filters, [columnId]: value });
    } else {
      setFilters(prev => ({ ...prev, [columnId]: value }));
    }
  }, [filters, onFilter]);

  const handleGlobalFilter = useCallback((value: string) => {
    if (onGlobalFilter) {
      onGlobalFilter(value);
    } else {
      setGlobalFilterValue(value);
    }
  }, [onGlobalFilter]);

  const handlePageChange = useCallback((page: number) => {
    if (onPageChange) {
      onPageChange(page);
    } else {
      setInternalPage(page);
    }
  }, [onPageChange]);

  const handlePageSizeChange = useCallback((size: number) => {
    setPageSize(size);
    if (onPageSizeChange) {
      onPageSizeChange(size);
    }
    handlePageChange(1);
  }, [onPageSizeChange, handlePageChange]);

  const handleRowSelection = useCallback((row: T) => {
    const rowId = getRowId(row);
    const newSelectedIds = new Set(selectedRowIds);
    
    if (newSelectedIds.has(rowId)) {
      newSelectedIds.delete(rowId);
    } else {
      newSelectedIds.add(rowId);
    }
    
    setSelectedRowIds(newSelectedIds);
    
    if (onSelectionChange) {
      const selectedData = data.filter(r => newSelectedIds.has(getRowId(r)));
      onSelectionChange(selectedData);
    }
  }, [selectedRowIds, data, getRowId, onSelectionChange]);

  const handleSelectAll = useCallback(() => {
    const allSelected = paginatedData.every(row => selectedRowIds.has(getRowId(row)));
    
    if (allSelected) {
      const newSelectedIds = new Set(selectedRowIds);
      paginatedData.forEach(row => newSelectedIds.delete(getRowId(row)));
      setSelectedRowIds(newSelectedIds);
      
      if (onSelectionChange) {
        const selectedData = data.filter(r => newSelectedIds.has(getRowId(r)));
        onSelectionChange(selectedData);
      }
    } else {
      const newSelectedIds = new Set(selectedRowIds);
      paginatedData.forEach(row => newSelectedIds.add(getRowId(row)));
      setSelectedRowIds(newSelectedIds);
      
      if (onSelectionChange) {
        const selectedData = data.filter(r => newSelectedIds.has(getRowId(r)));
        onSelectionChange(selectedData);
      }
    }
  }, [paginatedData, selectedRowIds, data, getRowId, onSelectionChange]);

  const exportToCSV = useCallback(() => {
    const visibleCols = columns.filter(col => visibleColumns.has(col.id));
    const headers = visibleCols.map(col => 
      typeof col.header === 'string' ? col.header : col.id
    ).join(',');
    
    const rows = processedData.map(row => {
      return visibleCols.map(col => {
        const value = col.accessor
          ? typeof col.accessor === 'string'
            ? (row as any)[col.accessor]
            : col.accessor(row)
          : '';
        return `"${String(value).replace(/"/g, '""')}"`;
      }).join(',');
    }).join('\n');
    
    const csv = `${headers}\n${rows}`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${exportFilename}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }, [columns, processedData, visibleColumns, exportFilename]);

  const exportToJSON = useCallback(() => {
    const json = JSON.stringify(processedData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${exportFilename}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }, [processedData, exportFilename]);

  const handleExport = useCallback(async (format: 'csv' | 'json' | 'excel') => {
    setIsExporting(true);
    try {
      if (onExport) {
        await onExport(format);
      } else {
        switch (format) {
          case 'csv':
            exportToCSV();
            break;
          case 'json':
            exportToJSON();
            break;
          case 'excel':
            // For Excel export, you would typically use a library like xlsx
            console.warn('Excel export requires additional library');
            break;
        }
      }
    } finally {
      setIsExporting(false);
    }
  }, [onExport, exportToCSV, exportToJSON]);

  // Render helpers
  const renderSortIcon = (columnId: string) => {
    if (sortColumn !== columnId) {
      return <ArrowUpDown className="ml-2 h-4 w-4 opacity-50" />;
    }
    return sortDirection === 'asc' 
      ? <ArrowUp className="ml-2 h-4 w-4" />
      : <ArrowDown className="ml-2 h-4 w-4" />;
  };

  const renderCell = (column: ColumnDef<T>, row: T, rowIndex: number) => {
    const value = column.accessor
      ? typeof column.accessor === 'string'
        ? (row as any)[column.accessor]
        : column.accessor(row)
      : null;

    if (column.cell) {
      return column.cell({ row, value, index: rowIndex });
    }

    return value;
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          {title && <Skeleton className="h-6 w-48" />}
          {description && <Skeleton className="h-4 w-64 mt-2" />}
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <CardContent className="py-10">
          <div className="text-center text-red-500">
            <p>Error: {error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn('overflow-hidden', className)}>
      {(title || description || exportable || globalFilter) && (
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              {title && <h3 className="text-lg font-semibold">{title}</h3>}
              {description && <p className="text-sm text-muted-foreground">{description}</p>}
            </div>
            <div className="flex items-center gap-2">
              {globalFilter && (
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search..."
                    value={globalFilterValue}
                    onChange={(e) => handleGlobalFilter(e.target.value)}
                    className="pl-8 w-64"
                  />
                </div>
              )}
              {exportable && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" disabled={isExporting}>
                      {isExporting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Download className="h-4 w-4" />
                      )}
                      <span className="ml-2">Export</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => handleExport('csv')}>
                      <FileText className="h-4 w-4 mr-2" />
                      Export as CSV
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleExport('json')}>
                      <FileDown className="h-4 w-4 mr-2" />
                      Export as JSON
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleExport('excel')}>
                      <FileSpreadsheet className="h-4 w-4 mr-2" />
                      Export as Excel
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Settings2 className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56">
                  <DropdownMenuLabel>Visible Columns</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {columns.map(column => (
                    <DropdownMenuItem
                      key={column.id}
                      onSelect={(e) => e.preventDefault()}
                    >
                      <Checkbox
                        checked={visibleColumns.has(column.id)}
                        onCheckedChange={(checked) => {
                          const newVisible = new Set(visibleColumns);
                          if (checked) {
                            newVisible.add(column.id);
                          } else {
                            newVisible.delete(column.id);
                          }
                          setVisibleColumns(newVisible);
                        }}
                        className="mr-2"
                      />
                      <span className="flex-1">
                        {typeof column.header === 'string' ? column.header : column.id}
                      </span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>
      )}

      {bulkActions.length > 0 && selectedRowIds.size > 0 && (
        <div className="px-6 py-3 bg-muted/50 border-b flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            {selectedRowIds.size} row(s) selected
          </span>
          {bulkActions.map((action, index) => (
            <Button
              key={index}
              variant={action.variant || 'outline'}
              size="sm"
              onClick={() => {
                const selectedData = data.filter(r => selectedRowIds.has(getRowId(r)));
                action.action(selectedData);
                setSelectedRowIds(new Set());
              }}
            >
              {action.icon}
              {action.label}
            </Button>
          ))}
        </div>
      )}

      <CardContent className="p-0">
        <ScrollArea className={height ? `h-[${height}]` : undefined}>
          <Table className={cn(bordered && 'border')}>
            <TableHeader>
              <TableRow>
                {selectable && (
                  <TableHead className="w-12">
                    <Checkbox
                      checked={
                        paginatedData.length > 0 &&
                        paginatedData.every(row => selectedRowIds.has(getRowId(row)))
                      }
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                )}
                {columns
                  .filter(col => visibleColumns.has(col.id))
                  .map(column => (
                    <TableHead
                      key={column.id}
                      className={cn(
                        column.headerClassName,
                        column.sortable !== false && sortable && 'cursor-pointer select-none',
                        column.sticky === 'left' && 'sticky left-0 z-10 bg-background',
                        column.sticky === 'right' && 'sticky right-0 z-10 bg-background'
                      )}
                      style={{
                        width: column.width,
                        minWidth: column.minWidth,
                        maxWidth: column.maxWidth,
                      }}
                      onClick={() => column.sortable !== false && handleSort(column.id)}
                    >
                      <div className="flex items-center">
                        {column.header}
                        {column.sortable !== false && sortable && renderSortIcon(column.id)}
                      </div>
                    </TableHead>
                  ))}
                {actions && <TableHead className="w-12"></TableHead>}
              </TableRow>
              {filterable && (
                <TableRow>
                  {selectable && <TableHead />}
                  {columns
                    .filter(col => visibleColumns.has(col.id))
                    .map(column => (
                      <TableHead key={`filter-${column.id}`} className="p-2">
                        {column.filterable !== false && (
                          column.filterType === 'select' ? (
                            <Select
                              value={filters[column.id] || ''}
                              onValueChange={(value) => handleFilter(column.id, value)}
                            >
                              <SelectTrigger className="h-8">
                                <SelectValue placeholder="All" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="">All</SelectItem>
                                {column.filterOptions?.map(option => (
                                  <SelectItem key={option.value} value={option.value}>
                                    {option.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          ) : (
                            <Input
                              placeholder="Filter..."
                              value={filters[column.id] || ''}
                              onChange={(e) => handleFilter(column.id, e.target.value)}
                              className="h-8"
                            />
                          )
                        )}
                      </TableHead>
                    ))}
                  {actions && <TableHead />}
                </TableRow>
              )}
            </TableHeader>
            <TableBody>
              {paginatedData.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.filter(col => visibleColumns.has(col.id)).length + (selectable ? 1 : 0) + (actions ? 1 : 0)}
                    className="text-center py-10 text-muted-foreground"
                  >
                    {emptyMessage}
                  </TableCell>
                </TableRow>
              ) : (
                paginatedData.map((row, rowIndex) => {
                  const rowId = getRowId(row);
                  const isSelected = selectedRowIds.has(rowId);
                  
                  return (
                    <TableRow
                      key={rowId}
                      className={cn(
                        striped && rowIndex % 2 === 0 && 'bg-muted/30',
                        hoverable && 'hover:bg-muted/50',
                        isSelected && 'bg-primary/10'
                      )}
                    >
                      {selectable && (
                        <TableCell>
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={() => handleRowSelection(row)}
                          />
                        </TableCell>
                      )}
                      {columns
                        .filter(col => visibleColumns.has(col.id))
                        .map(column => (
                          <TableCell
                            key={column.id}
                            className={cn(
                              column.cellClassName,
                              typeof column.cellClassName === 'function' && column.cellClassName(row),
                              column.sticky === 'left' && 'sticky left-0 z-10 bg-background',
                              column.sticky === 'right' && 'sticky right-0 z-10 bg-background',
                              compact && 'py-2'
                            )}
                          >
                            {renderCell(column, row, rowIndex)}
                          </TableCell>
                        ))}
                      {actions && (
                        <TableCell>
                          {actions(row)}
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </CardContent>

      {pagination && (
        <CardFooter className="flex items-center justify-between py-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              Showing {((currentPage - 1) * pageSize) + 1} to{' '}
              {Math.min(currentPage * pageSize, totalCount || processedData.length)} of{' '}
              {totalCount || processedData.length} entries
            </span>
            <Select
              value={String(pageSize)}
              onValueChange={(value) => handlePageSizeChange(Number(value))}
            >
              <SelectTrigger className="h-8 w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {pageSizeOptions.map(size => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(1)}
              disabled={currentPage === 1}
            >
              <ChevronsLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="px-3 text-sm">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(totalPages)}
              disabled={currentPage === totalPages}
            >
              <ChevronsRight className="h-4 w-4" />
            </Button>
          </div>
        </CardFooter>
      )}
    </Card>
  );
}
