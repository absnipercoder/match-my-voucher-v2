import { NextResponse } from "next/server"
import { toggleAgentActive } from "@/lib/api/agent-profiles"

export async function POST() {
  try {
    const result = await toggleAgentActive()
    return NextResponse.json(result)
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to toggle status" },
      { status: 500 }
    )
  }
}
