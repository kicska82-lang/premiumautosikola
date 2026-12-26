"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { parseBookingLimits, type BookingLimits } from "@/lib/booking-limits";

const quota = z.object({ hours: z.number().int().min(1).max(28), sessions: z.number().int().min(1).max(28) });
const schema = z.object({ standard: quota, intensive: quota });

export async function saveBookingLimits(raw: BookingLimits): Promise<{ limits: BookingLimits; error: null } | { limits: null; error: string }> {
  const { supabase } = await requireAdmin();
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { limits: null, error: "A heti tanóra és alkalom kerete 1–28 közötti egész szám legyen." };
  const { standard, intensive } = parsed.data;
  const { data, error } = await supabase.rpc("booking_update_limits", {
    p_standard_hours: standard.hours,
    p_standard_sessions: standard.sessions,
    p_intensive_hours: intensive.hours,
    p_intensive_sessions: intensive.sessions,
  });
  if (error) return { limits: null, error: error.message };
  const limits = parseBookingLimits(data);
  if (!limits) return { limits: null, error: "A mentés eredménye nem ellenőrizhető. Frissítsd az oldalt." };
  revalidatePath("/admin/foglalasi-beallitasok");
  revalidatePath("/admin/mobilapp");
  return { limits, error: null };
}
