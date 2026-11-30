import path from "node:path";
import { access, mkdir, unlink, writeFile } from "node:fs/promises";
import { deleteDocument, uploadDocument } from "./cloudinary";
import { deleteDriveFile, ensureDriveFolder, isDriveConfigured, uploadAbstractToDrive } from "./drive";

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "document"
  );
}

async function uniqueName(dir: string, base: string, ext: string) {
  let name = `${base}.${ext}`;
  for (let i = 2; ; i += 1) {
    try {
      await access(path.join(dir, name));
      name = `${base}-${i}.${ext}`;
    } catch {
      return name;
    }
  }
}

// Faculty documents live beside the imported archive in public/faculty-documents/<year>/.
// The production (Vercel) filesystem is read-only, so there uploads go to Drive instead —
// Cloudinary is the last resort because it refuses to deliver PDFs (401).
export async function storeFacultyDocument(
  buffer: Buffer,
  fileName: string,
  mimeType: string,
  year: number,
  title?: string
) {
  const ext = (fileName.split(".").pop() ?? "bin").toLowerCase();
  try {
    const dir = path.join(process.cwd(), "public", "faculty-documents", String(year));
    await mkdir(dir, { recursive: true });
    const name = await uniqueName(dir, slugify(title || fileName), ext);
    await writeFile(path.join(dir, name), buffer);
    const url = `/faculty-documents/${year}/${encodeURIComponent(name)}`;
    return { url, publicId: `local:${url}`, resourceType: "raw" as const };
  } catch (err) {
    console.error("Local faculty document storage is not writable; using Google Drive.", err);
  }

  if (isDriveConfigured()) {
    try {
      const root = await ensureDriveFolder("Faculty Documents", "root");
      const yearFolder = await ensureDriveFolder(String(year), root);
      return await uploadAbstractToDrive(buffer, fileName, mimeType, yearFolder);
    } catch (err) {
      console.error("Google Drive upload failed; using Cloudinary.", err);
    }
  }

  const uploaded = await uploadDocument(buffer, fileName, mimeType);
  return { url: uploaded.url, publicId: uploaded.publicId, resourceType: uploaded.resourceType };
}

export async function deleteFacultyDocument(publicId: string, resourceType: "image" | "raw") {
  if (publicId.startsWith("drive:")) {
    await deleteDriveFile(publicId.slice("drive:".length));
    return;
  }
  if (publicId.startsWith("local:")) {
    const rel = decodeURIComponent(publicId.slice("local:".length));
    await unlink(path.join(process.cwd(), "public", rel)).catch(() => {});
    return;
  }
  await deleteDocument(publicId, resourceType);
}
