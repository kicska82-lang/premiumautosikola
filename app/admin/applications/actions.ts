"use server";
import { requireAdmin } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";
export async function updateCallbackStatus(formData:FormData){
  const parsed=z.object({id:z.string().uuid(),status:z.enum(["new","contacted","closed"])}).safeParse(Object.fromEntries(formData.entries()));
  if(!parsed.success)throw new Error("Érvénytelen kérés.");
  const {supabase}=await requireAdmin();
  const {error}=await supabase.from("applications").update({status:parsed.data.status}).eq("id",parsed.data.id).contains("application_data",{kind:"callback"});
  if(error)throw new Error("Az állapot módosítása sikertelen.");
  revalidatePath("/admin/applications");
}
export async function deleteClosedCallback(formData:FormData){
  const id=z.string().uuid().safeParse(formData.get("id"));
  if(!id.success)throw new Error("Érvénytelen azonosító.");
  const {supabase}=await requireAdmin();
  const {error}=await supabase.from("applications").delete().eq("id",id.data).eq("status","closed").contains("application_data",{kind:"callback"});
  if(error)throw new Error("A lezárt érdeklődés törlése sikertelen.");
  revalidatePath("/admin/applications");
}
