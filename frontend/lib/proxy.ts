import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:5000";

export async function proxyToBackend(
  request: NextRequest,
  path: string,
  method: string
): Promise<NextResponse> {
  const url = `${BACKEND_URL}${path}`;
  const incomingCookie = request.headers.get("cookie") ?? "";

  const init: RequestInit = {
    method,
    headers: {
      "Content-Type": "application/json",
      cookie: incomingCookie,
    },
  };

  if (method !== "GET") {
    try {
      const body = await request.json();
      init.body = JSON.stringify(body);
    } catch {
    }
  }

  try {
    const backendRes = await fetch(url, init);
    const data = await backendRes.json();

    const response = NextResponse.json(data, { status: backendRes.status });

    const setCookie = backendRes.headers.get("set-cookie");
    if (setCookie) {
      response.headers.set("set-cookie", setCookie);
    }

    return response;
  } catch (err) {
    console.error(`[Proxy] Backend unreachable at ${url}:`, err);
    return NextResponse.json(
      { success: false, message: "Service unavailable. Please try again later." },
      { status: 503 }
    );
  }
}
