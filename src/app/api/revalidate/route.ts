import { timingSafeEqual } from "crypto";
import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

const unauthorized = () => new NextResponse(null, { status: 401 });

function secretsEqual(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) {
    return false;
  }
  return timingSafeEqual(a, b);
}

async function providedSecret(request: NextRequest): Promise<string | null> {
  const headerSecret = request.headers.get("x-revalidate-secret");
  if (headerSecret) {
    return headerSecret;
  }

  try {
    const body = await request.json();
    if (body && typeof body.secret === "string") {
      return body.secret;
    }
  } catch {
    // Missing or non-JSON body is fine when a header secret is not present.
  }

  return null;
}

export async function POST(request: NextRequest) {
  const expected = process.env.REVALIDATE_SECRET;
  if (!expected) {
    return unauthorized();
  }

  const provided = await providedSecret(request);
  if (!provided || !secretsEqual(provided, expected)) {
    return unauthorized();
  }

  revalidateTag("prismic");

  return NextResponse.json({ revalidated: true, now: Date.now() });
}
