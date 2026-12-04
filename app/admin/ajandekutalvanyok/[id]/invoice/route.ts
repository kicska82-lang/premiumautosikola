import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

const invoiceBucket = "gift-voucher-invoices";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const orderId = z.string().uuid().safeParse(id);
  if (!orderId.success) return new NextResponse("A számla nem található.", { status: 404 });

  const { supabase } = await requireAdmin();
  const { data: order, error } = await supabase.from("gift_voucher_orders")
    .select("invoice_file_path,invoice_file_name")
    .eq("id", orderId.data)
    .maybeSingle();
  if (error || !order?.invoice_file_path) return new NextResponse("A számla nem található.", { status: 404 });

  const { data, error: signingError } = await createAdminClient().storage
    .from(invoiceBucket)
    .createSignedUrl(order.invoice_file_path, 60, { download: order.invoice_file_name || "szamla.pdf" });
  if (signingError || !data?.signedUrl) return new NextResponse("A számla most nem érhető el.", { status: 500 });
  const response = NextResponse.redirect(data.signedUrl);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
