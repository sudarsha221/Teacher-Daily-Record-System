export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  employee_id: string | null;
  department: string | null;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface TeachingRecord {
  id: string;
  user_id: string;
  teacher_name: string | null;
  academic_year: string | null;
  pu_year: string | null;
  college_name: string | null;
  lecturer_name: string | null;
  record_date: string;
  month: string | null;
  subject: string | null;
  hour: string | null;
  topic: string | null;
  chapter_completed: string | null;
  reason_not_completed: string | null;
  remarks: string | null;
  signature_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface RecordInput {
  academic_year: string;
  pu_year: string;
  college_name: string;
  lecturer_name: string;
  record_date: string;
  month: string;
  subject: string;
  hour: string;
  topic: string;
  chapter_completed: string;
  reason_not_completed: string;
  remarks: string;
  signature_url?: string | null;
}
