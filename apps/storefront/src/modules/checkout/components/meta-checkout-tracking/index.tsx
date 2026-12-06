
"use client"

import { useEffect, useRef } from "react"
import { HttpTypes } from "@medusajs/types"

declare global {
  interface Window {
    fbq?: (...args: any[]) => void
  }
}

export default function MetaCheckoutTracking({
  cart,
}: {
  cart: HttpTypes.StoreCart
}) {
  const sentRef = useRef(false)

  useEffect(() => {
    if (sentRef.current || !cart?.id || !cart.items?.length) {
      return
    }

    const storageKey = `meta-initiate-checkout-${cart.id}`

    if (sessionStorage.getItem(storageKey)) {
      return
    }

    sentRef.current = true

    const eventId = `initiatecheckout-${cart.id}-${crypto.randomUUID()}`

    const items = cart.items ?? []

    const contents = items.flatMap((item) => {
      const id = item.product_id || item.product?.id || item.variant_id

      if (!id) return []

      return [
        {
          id,
          quantity: item.quantity,
          item_price: item.unit_price,
        },
      ]
    })

    const contentIds = Array.from(
      new Set(contents.map((item) => item.id))
    )

    const customData = {
      content_ids: contentIds,
      content_type: "product",
      contents,
      currency: cart.currency_code.toUpperCase(),
      value: cart.total ?? 0,
      num_items: items.reduce(
        (total, item) => total + item.quantity,
        0
      ),
    }

    // Browser Pixel
    window.fbq?.("track", "InitiateCheckout", customData, {
      eventID: eventId,
    })

    // Server-side Conversions API
    fetch("/api/meta/events", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        event_name: "InitiateCheckout",
        event_id: eventId,
        event_source_url: window.location.href,
        user_data: {},
        custom_data: customData,
      }),
    }).catch((error) => {
      console.error("Meta InitiateCheckout CAPI error:", error)
    })

    sessionStorage.setItem(storageKey, eventId)
  }, [cart])

  return null
}


// top on is perfect but without capi 


// import { retrieveCart } from "@lib/data/cart"
// import { retrieveCustomer } from "@lib/data/customer"
// import PaymentWrapper from "@modules/checkout/components/payment-wrapper"
// import MetaCheckoutEvent from "@modules/checkout/components/meta-checkout-event"
// import CheckoutForm from "@modules/checkout/templates/checkout-form"
// import CheckoutSummary from "@modules/checkout/templates/checkout-summary"
// import { Metadata } from "next"
// import { notFound } from "next/navigation"

// export const metadata: Metadata = {
//   title: "Checkout",
// }

// export default async function Checkout() {
//   const cart = await retrieveCart()

//   if (!cart) {
//     return notFound()
//   }

//   const customer = await retrieveCustomer()

//   const metaItems = (cart.items ?? [])
//     .filter((item) => item.product_id && item.variant_id)
//     .map((item) => ({
//       productId: item.product_id!,
//       variantId: item.variant_id!,
//       quantity: item.quantity,
//     }))

//   return (
//     <>
//       <MetaCheckoutEvent
//         cartId={cart.id}
//         value={cart.total ?? 0}
//         currency={cart.currency_code}
//         items={metaItems}
//       />

//       <div className="grid grid-cols-1 small:grid-cols-[1fr_416px] content-container gap-x-40 py-12">
//         <PaymentWrapper cart={cart}>
//           <CheckoutForm cart={cart} customer={customer} />
//         </PaymentWrapper>
//         <CheckoutSummary cart={cart} />
//       </div>
//     </>
//   )
// }
