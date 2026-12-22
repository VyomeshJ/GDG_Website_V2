import { auth } from "@/lib/neon/auth";

const handlers = auth?.handler();
function unavailable() {
  return Response.json(
    { message: "Authentication is not configured." },
    { status: 503 },
  );
}

// Only the endpoints used by the passwordless member flow are proxied.
type Context = { params: Promise<{ path: string[] }> };
export async function GET(request: Request, context: Context) {
  const path = (await context.params).path.join("/");
  if (path !== "get-session") return new Response(null, { status: 404 });
  return handlers ? handlers.GET(request, context) : Response.json(null);
}
export async function POST(request: Request, context: Context) {
  const path = (await context.params).path.join("/");
  if (
    ![
      "email-otp/send-verification-otp",
      "sign-in/email-otp",
      "sign-out",
      "get-session",
    ].includes(path)
  )
    return new Response(null, { status: 404 });
  return handlers ? handlers.POST(request, context) : unavailable();
}
