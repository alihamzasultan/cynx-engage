import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: { message: "ANTHROPIC_API_KEY not set in environment" } }, { status: 500 });
  }

  const { system, ...rest } = await req.json();

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      ...rest,
      ...(system ? { system } : {}),
    }),
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
