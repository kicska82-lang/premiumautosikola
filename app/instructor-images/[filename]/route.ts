import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { INSTRUCTOR_IMAGE_BUCKET, INSTRUCTOR_IMAGE_PREFIX, instructorImageMime, isInstructorImageFilename } from "@/lib/instructor-images";

export async function GET(_request: Request, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params;
  if (!isInstructorImageFilename(filename)) return new Response(null, { status: 404 });

  const image = INSTRUCTOR_IMAGE_PREFIX + filename;
  const adminClient = createAdminClient();
  const { data: published, error } = await adminClient.from("instructors")
    .select("id").eq("image", image).eq("status", "published").limit(1).maybeSingle();
  if (error) return new Response(null, { status: 503 });
  if (!published) {
    // Draft photos may only be previewed by a signed-in administrator.
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return new Response(null, { status: 404, headers: { "Cache-Control": "private, no-store" } });
    const { data: admin } = await supabase.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
    if (!admin) return new Response(null, { status: 404, headers: { "Cache-Control": "private, no-store" } });
    const { data: attached, error: attachedError } = await adminClient.from("instructors")
      .select("id").eq("image", image).limit(1).maybeSingle();
    if (attachedError || !attached) return new Response(null, { status: 404 });
  }

  const { data: file, error: fileError } = await adminClient.storage.from(INSTRUCTOR_IMAGE_BUCKET).download(filename);
  if (fileError || !file) return new Response(null, { status: 404 });
  return new Response(file, {
    headers: {
      "Content-Type": instructorImageMime(filename),
      "Content-Disposition": "inline",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": published ? "public, max-age=300" : "private, no-store",
    },
  });
}
