import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const { user_id, items, total_amount, payment_method, demo_mode, shipping_address, notes } = await request.json()

    // Verify user authentication
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Validate input
    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Invalid items data" }, { status: 400 })
    }

    if (!total_amount || total_amount <= 0) {
      return NextResponse.json({ error: "Invalid total amount" }, { status: 400 })
    }

    if (!payment_method) {
      return NextResponse.json({ error: "Payment method is required" }, { status: 400 })
    }

    // Sanitize shipping address
    const sanitizedAddress =
      typeof shipping_address === "string"
        ? shipping_address.trim().substring(0, 500)
        : JSON.stringify(shipping_address).substring(0, 500)

    // Sanitize notes
    const sanitizedNotes = notes ? notes.trim().substring(0, 1000) : null

    // Demo payment logic
    let orderStatus = "pending"
    let isPaid = false
    let paymentId = null

    if (demo_mode) {
      switch (payment_method) {
        case "demo_success":
        case "demo_card":
        case "demo_upi":
          orderStatus = "paid"
          isPaid = true
          paymentId = `demo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
          break
        case "demo_pending":
        case "demo_cod":
          orderStatus = "pending"
          isPaid = false
          paymentId = `demo_pending_${Date.now()}`
          break
        case "demo_fail":
          return NextResponse.json(
            {
              success: false,
              error: "Demo payment failed",
              order_id: null,
              status: "failed",
            },
            { status: 400 },
          )
        default:
          orderStatus = "pending"
          isPaid = false
      }
    } else {
      // Real payment mode - check if REAL_PAYMENT is enabled
      const realPaymentEnabled = process.env.REAL_PAYMENT === "true"

      if (!realPaymentEnabled) {
        return NextResponse.json(
          {
            error: "Real payment is not enabled. Set REAL_PAYMENT=true to enable live payments.",
          },
          { status: 400 },
        )
      }

      // For real payments, redirect to existing Razorpay flow
      return NextResponse.json(
        {
          error: "Real payment flow not implemented in this demo. Use demo_mode=true for SIH demo.",
        },
        { status: 501 },
      )
    }

    // Create order in database
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: user.id,
        total_amount: Number.parseFloat(total_amount.toString()),
        status: orderStatus,
        paid: isPaid,
        shipping_address: sanitizedAddress,
        payment_id: paymentId,
        payment_method: payment_method,
        notes: sanitizedNotes,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (orderError) {
      console.error("Order creation error:", orderError)
      throw new Error(`Failed to create order: ${orderError.message}`)
    }

    // Create order items with validation
    const validatedItems = items.map((item: any) => {
      if (!item.product_id || !item.quantity || !item.price) {
        throw new Error("Invalid item data: missing product_id, quantity, or price")
      }

      return {
        order_id: order.id,
        product_id: item.product_id,
        quantity: Number.parseInt(item.quantity.toString()),
        price: Number.parseFloat(item.price.toString()),
        created_at: new Date().toISOString(),
      }
    })

    const { error: itemsError } = await supabase.from("order_items").insert(validatedItems)

    if (itemsError) {
      console.error("Order items creation error:", itemsError)
      // Rollback order creation
      await supabase.from("orders").delete().eq("id", order.id)
      throw new Error(`Failed to create order items: ${itemsError.message}`)
    }

    // Clear user's cart only on successful payment
    if (isPaid) {
      const { error: clearCartError } = await supabase.from("cart_items").delete().eq("user_id", user.id)

      if (clearCartError) {
        console.error("Cart clearing error:", clearCartError)
        // Don't fail the order for cart clearing issues
      }
    }

    return NextResponse.json({
      success: true,
      order_id: order.id,
      status: orderStatus,
      paid: isPaid,
      payment_id: paymentId,
      message: isPaid ? "Demo payment successful! Order created." : "Order created successfully. Payment pending.",
    })
  } catch (error) {
    console.error("Demo checkout error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Checkout failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
