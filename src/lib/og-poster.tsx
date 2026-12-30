import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import sharp from "sharp";
import { card, Picture, white } from "@/lib/og";
import { lit, night } from "@/lib/motion/palette";

/**
 * About: Karthik in front of the sun. A JPEG: as a PNG the photo is over WhatsApp's limit. In its own
 * file, so the other images' functions don't carry sharp and the photo. Cached, so the build makes
 * it once instead of the server making it for each request.
 */
export async function posterCard({ title, role }: { title: string; role: string }) {
  "use cache";
  cacheLife("max");
  const photo = await readFile(join(process.cwd(), "assets/photo/about/hello-poster.jpg"));
  const png = await card({
    ground: night,
    ink: white,
    title,
    size: 132,
    width: 520,
    below: (
      <span style={{ marginTop: 28, fontSize: 44, fontWeight: 500, lineHeight: 1.1, color: lit }}>
        {role}
      </span>
    ),
    behind: (
      <Picture
        src={`data:image/jpeg;base64,${photo.toString("base64")}`}
        width={640}
        height={763}
        left={560}
        top={-86}
      />
    ),
  }).arrayBuffer();
  return new Uint8Array(await sharp(png).jpeg({ quality: 86 }).toBuffer());
}
