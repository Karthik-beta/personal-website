import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

// Turns draft mode off (ADR 0033). The draft bar links here; POST does the same for forms.
async function exit() {
  (await draftMode()).disable();
  redirect("/notes");
}

export const GET = exit;
export const POST = exit;
