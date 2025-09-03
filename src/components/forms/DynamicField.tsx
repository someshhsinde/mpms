import React, { useMemo, useCallback } from 'react';
import { FieldDefinition, FieldType, FormData, FormErrors } from '@/types/field-system.types';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { cn } from '@/components/ui/utils';
import { format } from 'date-fns';
import { CalendarIcon, Upload, X } from 'lucide-react';

interface DynamicFieldProps {
  field: FieldDefinition;
  value: any;
  onChange: (value: any) => void;
  onBlur?: () => void;
  error?: string | string[];
  formData?: FormData;
  disabled?: boolean;
  readOnly?: boolean;
}

export const DynamicField: React.FC<DynamicFieldProps> = ({
  field,
  value,
  onChange,
  onBlur,
  error,
  formData,
  disabled: propDisabled,
  readOnly: propReadOnly,
}) => {
  // Check field dependencies
  const shouldShow = useMemo(() => {
    if (!field.dependencies || field.dependencies.length === 0) return true;
    
    return field.dependencies.every(dep => {
      const depValue = formData?.[dep.field];
      
      switch (dep.condition) {
        case 'equals':
          return depValue === dep.value;
        case 'not_equals':
          return depValue !== dep.value;
        case 'contains':
          return String(depValue).includes(String(dep.value));
        case 'greater_than':
          return Number(depValue) > Number(dep.value);
        case 'less_than':
          return Number(depValue) < Number(dep.value);
        case 'custom':
          return dep.customCondition ? dep.customCondition(depValue, formData || {}) : true;
        default:
          return true;
      }
    });
  }, [field.dependencies, formData]);

  const isDisabled = useMemo(() => {
    if (propDisabled || field.disabled) return true;
    
    return field.dependencies?.some(dep => 
      dep.action === 'disable' && shouldShow
    ) || false;
  }, [field, propDisabled, shouldShow]);

  const isReadOnly = propReadOnly || field.readOnly;
  const isRequired = field.required || field.dependencies?.some(dep => 
    dep.action === 'required' && shouldShow
  );

  const errorMessage = Array.isArray(error) ? error.join(', ') : error;

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    
    if (field.multiple) {
      onChange(Array.from(files));
    } else {
      onChange(files[0]);
    }
  }, [field.multiple, onChange]);

  const renderField = () => {
    switch (field.type) {
      case FieldType.TEXT:
      case FieldType.EMAIL:
      case FieldType.PASSWORD:
      case FieldType.PHONE:
      case FieldType.URL:
        return (
          <Input
            type={field.type}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            placeholder={field.placeholder}
            disabled={isDisabled}
            readOnly={isReadOnly}
            className={cn(errorMessage && 'border-red-500', field.className)}
          />
        );

      case FieldType.NUMBER:
      case FieldType.CURRENCY:
      case FieldType.PERCENTAGE:
        return (
          <Input
            type="number"
            value={value || ''}
            onChange={(e) => onChange(e.target.valueAsNumber)}
            onBlur={onBlur}
            placeholder={field.placeholder}
            disabled={isDisabled}
            readOnly={isReadOnly}
            min={field.minValue}
            max={field.maxValue}
            step={field.step}
            className={cn(errorMessage && 'border-red-500', field.className)}
          />
        );

      case FieldType.TEXTAREA:
      case FieldType.MARKDOWN:
        return (
          <Textarea
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            placeholder={field.placeholder}
            disabled={isDisabled}
            readOnly={isReadOnly}
            rows={field.rows || 4}
            className={cn(errorMessage && 'border-red-500', field.className)}
          />
        );

      case FieldType.SELECT:
        return (
          <Select
            value={value}
            onValueChange={onChange}
            disabled={isDisabled}
          >
            <SelectTrigger className={cn(errorMessage && 'border-red-500', field.className)}>
              <SelectValue placeholder={field.placeholder || 'Select an option'} />
            </SelectTrigger>
            <SelectContent>
              {field.options?.map((option) => (
                <SelectItem
                  key={option.value}
                  value={String(option.value)}
                  disabled={option.disabled}
                >
                  {option.icon && <span className="mr-2">{option.icon}</span>}
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case FieldType.MULTI_SELECT:
        return (
          <div className="space-y-2">
            {field.options?.map((option) => (
              <div key={option.value} className="flex items-center space-x-2">
                <Checkbox
                  id={`${field.id}-${option.value}`}
                  checked={Array.isArray(value) && value.includes(option.value)}
                  onCheckedChange={(checked) => {
                    const currentValues = Array.isArray(value) ? value : [];
                    if (checked) {
                      onChange([...currentValues, option.value]);
                    } else {
                      onChange(currentValues.filter(v => v !== option.value));
                    }
                  }}
                  disabled={isDisabled || option.disabled}
                />
                <Label
                  htmlFor={`${field.id}-${option.value}`}
                  className={cn(
                    'text-sm font-normal cursor-pointer',
                    (isDisabled || option.disabled) && 'opacity-50 cursor-not-allowed'
                  )}
                >
                  {option.icon && <span className="mr-2">{option.icon}</span>}
                  {option.label}
                </Label>
              </div>
            ))}
          </div>
        );

      case FieldType.CHECKBOX:
        return (
          <div className="flex items-center space-x-2">
            <Checkbox
              id={field.id}
              checked={!!value}
              onCheckedChange={onChange}
              disabled={isDisabled}
            />
            {field.label && (
              <Label
                htmlFor={field.id}
                className={cn(
                  'text-sm font-normal cursor-pointer',
                  isDisabled && 'opacity-50 cursor-not-allowed'
                )}
              >
                {field.label}
              </Label>
            )}
          </div>
        );

      case FieldType.RADIO:
        return (
          <RadioGroup
            value={value}
            onValueChange={onChange}
            disabled={isDisabled}
            className={field.className}
          >
            {field.options?.map((option) => (
              <div key={option.value} className="flex items-center space-x-2">
                <RadioGroupItem
                  value={String(option.value)}
                  id={`${field.id}-${option.value}`}
                  disabled={option.disabled}
                />
                <Label
                  htmlFor={`${field.id}-${option.value}`}
                  className={cn(
                    'text-sm font-normal cursor-pointer',
                    option.disabled && 'opacity-50 cursor-not-allowed'
                  )}
                >
                  {option.icon && <span className="mr-2">{option.icon}</span>}
                  {option.label}
                </Label>
              </div>
            ))}
          </RadioGroup>
        );

      case FieldType.SWITCH:
        return (
          <div className="flex items-center space-x-2">
            <Switch
              id={field.id}
              checked={!!value}
              onCheckedChange={onChange}
              disabled={isDisabled}
            />
            {field.label && (
              <Label
                htmlFor={field.id}
                className={cn(
                  'text-sm font-normal cursor-pointer',
                  isDisabled && 'opacity-50 cursor-not-allowed'
                )}
              >
                {field.label}
              </Label>
            )}
          </div>
        );

      case FieldType.DATE:
      case FieldType.DATETIME:
        return (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  'w-full justify-start text-left font-normal',
                  !value && 'text-muted-foreground',
                  errorMessage && 'border-red-500',
                  field.className
                )}
                disabled={isDisabled}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {value ? format(new Date(value), 'PPP') : field.placeholder || 'Pick a date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={value ? new Date(value) : undefined}
                onSelect={(date) => onChange(date?.toISOString())}
                disabled={(date) => {
                  if (field.minDate && date < new Date(field.minDate)) return true;
                  if (field.maxDate && date > new Date(field.maxDate)) return true;
                  return false;
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        );

      case FieldType.TIME:
        return (
          <Input
            type="time"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            disabled={isDisabled}
            readOnly={isReadOnly}
            className={cn(errorMessage && 'border-red-500', field.className)}
          />
        );

      case FieldType.RANGE:
      case FieldType.RATING:
        return (
          <div className="space-y-2">
            <Slider
              value={[value || field.minValue || 0]}
              onValueChange={([val]) => onChange(val)}
              min={field.minValue || 0}
              max={field.maxValue || 100}
              step={field.step || 1}
              disabled={isDisabled}
              className={field.className}
            />
            <div className="text-sm text-muted-foreground text-center">
              {value || field.minValue || 0}
            </div>
          </div>
        );

      case FieldType.COLOR:
        return (
          <div className="flex items-center space-x-2">
            <Input
              type="color"
              value={value || '#000000'}
              onChange={(e) => onChange(e.target.value)}
              disabled={isDisabled}
              readOnly={isReadOnly}
              className="w-20 h-10"
            />
            <Input
              type="text"
              value={value || '#000000'}
              onChange={(e) => onChange(e.target.value)}
              onBlur={onBlur}
              placeholder="#000000"
              disabled={isDisabled}
              readOnly={isReadOnly}
              className={cn('flex-1', errorMessage && 'border-red-500')}
            />
          </div>
        );

      case FieldType.FILE:
      case FieldType.IMAGE:
        return (
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Input
                type="file"
                onChange={handleFileChange}
                accept={field.accept || (field.type === FieldType.IMAGE ? 'image/*' : undefined)}
                multiple={field.multiple}
                disabled={isDisabled}
                className="hidden"
                id={`file-${field.id}`}
              />
              <Label
                htmlFor={`file-${field.id}`}
                className={cn(
                  'cursor-pointer inline-flex items-center px-4 py-2 border rounded-md',
                  'bg-background hover:bg-accent hover:text-accent-foreground',
                  isDisabled && 'opacity-50 cursor-not-allowed'
                )}
              >
                <Upload className="mr-2 h-4 w-4" />
                Choose {field.multiple ? 'Files' : 'File'}
              </Label>
            </div>
            {value && (
              <div className="space-y-1">
                {Array.isArray(value) ? (
                  value.map((file, index) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <span>{file.name}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          const newFiles = value.filter((_, i) => i !== index);
                          onChange(newFiles.length > 0 ? newFiles : null);
                        }}
                        disabled={isDisabled}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))
                ) : (
                  <div className="flex items-center justify-between text-sm">
                    <span>{value.name}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onChange(null)}
                      disabled={isDisabled}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        );

      case FieldType.JSON:
        return (
          <Textarea
            value={typeof value === 'string' ? value : JSON.stringify(value, null, 2)}
            onChange={(e) => {
              try {
                const parsed = JSON.parse(e.target.value);
                onChange(parsed);
              } catch {
                onChange(e.target.value);
              }
            }}
            onBlur={onBlur}
            placeholder={field.placeholder || '{}'}
            disabled={isDisabled}
            readOnly={isReadOnly}
            rows={field.rows || 6}
            className={cn('font-mono text-xs', errorMessage && 'border-red-500', field.className)}
          />
        );

      default:
        return (
          <Input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            placeholder={field.placeholder}
            disabled={isDisabled}
            readOnly={isReadOnly}
            className={cn(errorMessage && 'border-red-500', field.className)}
          />
        );
    }
  };

  if (!shouldShow || field.hidden) {
    return null;
  }

  return (
    <div className="space-y-2">
      {field.label && field.type !== FieldType.CHECKBOX && field.type !== FieldType.SWITCH && (
        <Label htmlFor={field.id} className="text-sm font-medium">
          {field.label}
          {isRequired && <span className="text-red-500 ml-1">*</span>}
        </Label>
      )}
      {field.description && (
        <p className="text-sm text-muted-foreground">{field.description}</p>
      )}
      {renderField()}
      {errorMessage && (
        <p className="text-sm text-red-500">{errorMessage}</p>
      )}
    </div>
  );
};
