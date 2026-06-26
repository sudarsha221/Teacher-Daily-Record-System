import { supabase } from "./supabase";
import type { RecordInput, TeachingRecord } from "./types";

export async function listRecords(): Promise<TeachingRecord[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("records")
    .select("*")
    .eq("user_id", user.id)
    .order("record_date", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function getRecord(id: string): Promise<TeachingRecord | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("records")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function createRecord(input: RecordInput): Promise<TeachingRecord> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("records")
    .insert({
      user_id: user.id,
      academic_year: input.academic_year || null,
      pu_year: input.pu_year || null,
      college_name: input.college_name || null,
      lecturer_name: input.lecturer_name || null,
      record_date: input.record_date,
      month: input.month || null,
      subject: input.subject || null,
      hour: input.hour || null,
      topic: input.topic || null,
      chapter_completed: input.chapter_completed || null,
      reason_not_completed: input.reason_not_completed || null,
      remarks: input.remarks || "",
      signature_url: input.signature_url || null,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateRecord(id: string, input: RecordInput): Promise<TeachingRecord> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("records")
    .update({
      academic_year: input.academic_year || null,
      pu_year: input.pu_year || null,
      college_name: input.college_name || null,
      lecturer_name: input.lecturer_name || null,
      record_date: input.record_date,
      month: input.month || null,
      subject: input.subject || null,
      hour: input.hour || null,
      topic: input.topic || null,
      chapter_completed: input.chapter_completed || null,
      reason_not_completed: input.reason_not_completed || null,
      remarks: input.remarks || "",
      signature_url: input.signature_url ?? undefined,
    })
    .eq("id", id)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteRecord(id: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("records")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw error;
}

export async function uploadSignature(file: File): Promise<string> {
  const ext = file.name.split(".").pop();
  const path = `records/${Date.now()}-signature.${ext}`;

  const { error } = await supabase.storage
    .from("signatures")
    .upload(path, file, { cacheControl: "3600", upsert: true });

  if (error) throw error;

  const { data } = supabase.storage.from("signatures").getPublicUrl(path);
  return data.publicUrl;
}
