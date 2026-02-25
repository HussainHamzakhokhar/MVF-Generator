export interface FieldOption {
  value: string;
  label_en: string;
  label_ur: string;
}

export interface FieldDefinition {
  key: string;
  label_en: string;
  label_ur: string;
  type: "text" | "textarea" | "cnic" | "currency" | "date" | "select" | "number";
  required: boolean;
  bilingual?: boolean;
  voice_enabled?: boolean;
  pattern?: string;
  min?: number;
  max?: number;
  options?: FieldOption[];
  placeholder_en?: string;
  placeholder_ur?: string;
}

export interface FormStep {
  step: number;
  title_en: string;
  title_ur: string;
  fields: FieldDefinition[];
}

export interface TemplateListItem {
  id: number;
  slug: string;
  name_en: string;
  name_ur: string;
  description_en?: string;
  description_ur?: string;
  category: string;
  stamp_value_pkr: number;
}

export interface TemplateDetail extends TemplateListItem {
  field_schema: FormStep[];
}

export interface DocumentItem {
  id: number;
  template_id: number;
  language: string;
  title: string;
  status: "draft" | "finalized";
  form_data: Record<string, any>;
  created_at: string;
  updated_at?: string;
}

export interface DocumentCreateRequest {
  template_slug: string;
  language: string;
  form_data: Record<string, any>;
}
