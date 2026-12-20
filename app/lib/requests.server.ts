export function requireSameOriginPost(request: Request) {
  if (request.method !== "POST") {
    throw new Response("Method Not Allowed", {
      status: 405,
      headers: { Allow: "POST" },
    });
  }

  if (request.headers.get("Origin") !== new URL(request.url).origin) {
    throw new Response("Forbidden", { status: 403 });
  }
}

export function isResourceId(value: unknown): value is string {
  return typeof value === "string" && /^[\w~-][\w.~-]*$/.test(value);
}
