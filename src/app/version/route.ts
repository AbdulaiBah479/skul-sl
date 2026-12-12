export const dynamic = "force-static";

/** The id of the running build. The app compares this with the id baked into the page it loaded. */
export function GET() {
  return Response.json({ id: process.env.NEXT_PUBLIC_BUILD_ID ?? "dev" });
}
