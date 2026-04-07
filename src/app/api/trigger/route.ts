import { NextResponse } from "next/server";
import { ingestYoutubeData } from "@/app/actions";

export async function GET(request: Request) {
  try {
    const result = await ingestYoutubeData("https://www.youtube.com/watch?v=mBHRPeg8zPU");
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
