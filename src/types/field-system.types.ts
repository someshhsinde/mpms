export enum FieldType {
  TEXT = 'text',
  NUMBER = 'number',
  EMAIL = 'email',
  PASSWORD = 'password',
  TEXTAREA = 'textarea',
  SELECT = 'select',
  MULTI_SELECT = 'multi_select',
  CHECKBOX = 'checkbox',
  RADIO = 'radio',
  DATE = 'date',
  DATETIME = 'datetime',
  TIME = 'time',
  FILE = 'file',
  IMAGE = 'image',
  COLOR = 'color',
  RANGE = 'range',
  RATING = 'rating',
  SWITCH = 'switch',
  JSON = 'json',
  MARKDOWN = 'markdown',
  RICH_TEXT = 'rich_text',
  PHONE = 'phone',
  URL = 'url',
  CURRENCY = 'currency',
  PERCENTAGE = 'percentage',
  CUSTOM = 'custom'
}

export enum ValidationRuleType {
  REQUIRED = 'required',
  MIN_LENGTH = 'min_length',
  MAX_LENGTH = 'max_length',
  MIN_VALUE = 'min_value',
  MAX_VALUE = 'max_value',
  PATTERN = 'pattern',
  EMAIL = 'email',
  URL = 'url',
  PHONE = 'phone',
  CUSTOM = 'custom',
  UNIQUE = 'unique',
  COMPARE = 'compare',
  DATE_RANGE = 'date_range',
  FILE_SIZE = 'file_size',
  FILE_TYPE = 'file_type'
}

export interface ValidationRule {
  type: ValidationRuleType;
  value?: any;
  message: string;
  validator?: (value: any, formData?: any) => boolean | Promise<boolean>;
}

export interface FieldOption {
  label: string;
  value: string | number;
  icon?: string;
  color?: string;
  disabled?: boolean;
  metadata?: Record<string, any>;
}

export interface FieldDependency {
  field: string;
  condition: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than' | 'custom';
  value?: any;
  action: 'show' | 'hide' | 'enable' | 'disable' | 'required' | 'optional';
  customCondition?: (value: any, formData: any) => boolean;
}

export interface FieldDefinition {
  id: string;
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  description?: string;
  defaultValue?: any;
  options?: FieldOption[];
  validation?: ValidationRule[];
  dependencies?: FieldDependency[];
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  hidden?: boolean;
  multiple?: boolean;
  searchable?: boolean;
  clearable?: boolean;
  minDate?: Date | string;
  maxDate?: Date | string;
  minValue?: number;
  maxValue?: number;
  step?: number;
  rows?: number;
  cols?: number;
  accept?: string; // For file inputs
  maxFileSize?: number; // In bytes
  customComponent?: string;
  metadata?: Record<string, any>;
  order?: number;
  group?: string;
  className?: string;
  style?: Record<string, any>;
}

export interface FieldGroup {
  id: string;
  name: string;
  label: string;
  description?: string;
  fields: FieldDefinition[];
  order?: number;
  collapsible?: boolean;
  collapsed?: boolean;
  hidden?: boolean;
  className?: string;
}

export interface FormSection {
  id: string;
  title: string;
  description?: string;
  groups: FieldGroup[];
  order?: number;
  hidden?: boolean;
  className?: string;
}

export interface FormSchema {
  id: string;
  name: string;
  title: string;
  description?: string;
  version: string;
  sections?: FormSection[];
  fields?: FieldDefinition[];
  submitButtonText?: string;
  cancelButtonText?: string;
  resetButtonText?: string;
  showReset?: boolean;
  showCancel?: boolean;
  layout?: 'vertical' | 'horizontal' | 'inline';
  className?: string;
  metadata?: Record<string, any>;
}

export interface FormData {
  [key: string]: any;
}

export interface FormErrors {
  [key: string]: string | string[];
}

export interface FormState {
  data: FormData;
  errors: FormErrors;
  touched: Record<string, boolean>;
  isDirty: boolean;
  isSubmitting: boolean;
  isValidating: boolean;
  isValid: boolean;
}

export interface FieldMasterConfig {
  id: string;
  name: string;
  description: string;
  fields: FieldDefinition[];
  forms: FormSchema[];
  templates: FormTemplate[];
  version: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}

export interface FormTemplate {
  id: string;
  name: string;
  description: string;
  schema: FormSchema;
  category: string;
  tags: string[];
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}
