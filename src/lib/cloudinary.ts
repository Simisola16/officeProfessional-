import crypto from "crypto";
import { getCloudinaryConfig } from "@/lib/env";

const ALLOWED_MIME = new Set(["image/png", "image/jpeg", "image/webp"]);
const MAX_BYTES = 4 * 1024 * 1024; // 4 MB

export async function uploadImageToCloudinary(file: File): Promise<{
  url: string;
  publicId: string;
}> {
  const cfg = getCloudinaryConfig();
  if (!cfg.enabled || !cfg.cloudName || !cfg.apiKey || !cfg.apiSecret) {
    throw new Error(
      "Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to .env, or paste a verified HTTPS image URL."
    );
  }

  if (!ALLOWED_MIME.has(file.type)) {
    throw new Error("Unsupported image format. Upload PNG, JPEG, or WebP files only.");
  }

  if (file.size <= 0 || file.size > MAX_BYTES) {
    throw new Error("Image file size must be between 1 byte and 4 MB.");
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "office-professionals/products";
  const signPayload = `folder=${folder}&timestamp=${timestamp}${cfg.apiSecret}`;
  const signature = crypto.createHash("sha1").update(signPayload).digest("hex");

  const buffer = Buffer.from(await file.arrayBuffer());
  const base64DataUri = `data:${file.type};base64,${buffer.toString("base64")}`;

  const form = new FormData();
  form.append("file", base64DataUri);
  form.append("api_key", cfg.apiKey);
  form.append("timestamp", String(timestamp));
  form.append("folder", folder);
  form.append("signature", signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/image/upload`,
    {
      method: "POST",
      body: form,
    }
  );

  const json = (await response.json()) as {
    secure_url?: string;
    public_id?: string;
    error?: { message?: string };
  };

  if (!response.ok || !json.secure_url || !json.public_id) {
    throw new Error(json.error?.message || "Cloudinary upload failed.");
  }

  return {
    url: json.secure_url,
    publicId: json.public_id,
  };
}
