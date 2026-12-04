import { NextResponse } from "next/server";
import { ADMIN_ROLES, requireApiAdmin } from "@/lib/auth";
import { uploadImageToCloudinary } from "@/lib/cloudinary";
import { verifySameOrigin } from "@/lib/security";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const auth = await requireApiAdmin(ADMIN_ROLES);
  if (auth.error) return auth.error;

  const formData = await req.formData().catch(() => null);
  const file = formData?.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "No image file provided." }, { status: 400 });
  }

  try {
    const result = await uploadImageToCloudinary(file);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed.";
    const isUnconfigured = message.includes("not configured");
    return NextResponse.json(
      { error: message },
      { status: isUnconfigured ? 503 : 400 }
    );
  }
}
