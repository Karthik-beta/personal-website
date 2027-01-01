import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { after, connection } from "next/server";
import { recordPhotoOpen } from "@/lib/photo-open";

// The photo link for job applications (ADR 0052). Never cached, so every opening reaches the
// server and is counted; the photo is sent first.
export async function GET(request: Request) {
  await connection();
  const photo = await readFile(join(process.cwd(), "assets/photo/karthik-parameshwara-square.jpg"));
  // A HEAD request only checks that the link works.
  if (request.method === "GET") {
    const headers = new Headers(request.headers);
    after(() => recordPhotoOpen(headers, Date.now()));
  }
  return new Response(new Uint8Array(photo), {
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Length": String(photo.length),
      "Cache-Control": "no-store",
    },
  });
}
