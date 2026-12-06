
import { NextRequest, NextResponse } from "next/server"

const META_PIXEL_ID = process.env.META_PIXEL_ID
const META_ACCESS_TOKEN = process.env.META_CAPI_ACCESS_TOKEN

const ALLOWED_EVENTS = [
  "ViewContent",
  "AddToCart",
  "InitiateCheckout",
  "Search",
]

export async function POST(request: NextRequest) {
  try {
    if (!META_PIXEL_ID || !META_ACCESS_TOKEN) {
      return NextResponse.json(
        { error: "Meta CAPI environment variables are missing" },
        { status: 500 }
      )
    }

    const body = await request.json()

    const {
      event_name,
      event_id,
      event_source_url,
      user_data = {},
      custom_data,
    } = body

       let validEventSourceUrl = false

    if (typeof event_source_url === "string") {
      try {
        const url = new URL(event_source_url)

        if (process.env.NODE_ENV === "development") {
          validEventSourceUrl =
            ["localhost", "127.0.0.1"].includes(url.hostname) &&
            ["http:", "https:"].includes(url.protocol)
        } else {
          validEventSourceUrl =
            ["www.khojclothings.com", "khojclothings.com"].includes(
              url.hostname
            ) && url.protocol === "https:"
        }
      } catch {
        validEventSourceUrl = false
      }
    }

    if (
      !ALLOWED_EVENTS.includes(event_name) ||
      typeof event_id !== "string" ||
      !event_id.trim() ||
      !validEventSourceUrl
    ) {
      return NextResponse.json(
        { error: "Invalid event data" },
        { status: 400 }
      )
    }

    const headers = request.headers

    const event = {
      event_name,
      event_time: Math.floor(Date.now() / 1000),
      event_id,
      action_source: "website",
      event_source_url,
      user_data: {
        ...user_data,
        client_user_agent: headers.get("user-agent") || undefined,
        client_ip_address:
          headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
          undefined,
      },
      ...(custom_data ? { custom_data } : {}),
    }

    const payload: Record<string, unknown> = {
      data: [event],
    }

    if (process.env.META_TEST_EVENT_CODE) {
      payload.test_event_code = process.env.META_TEST_EVENT_CODE
    }

    const response = await fetch(
      `https://graph.facebook.com/v27.0/${META_PIXEL_ID}/events?access_token=${encodeURIComponent(META_ACCESS_TOKEN)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    )

    const result = await response.json()
// console.log("META CAPI RESPONSE:", JSON.stringify(result, null, 2))
    if (!response.ok) {
      console.error("Meta CAPI error:", result)

      return NextResponse.json(
        { error: "Meta rejected the event" },
        { status: 502 }
      )
    }

    return NextResponse.json({
      success: true,
      events_received: result.events_received,
    })
  } catch (error) {
    console.error("CAPI route error:", error)

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
