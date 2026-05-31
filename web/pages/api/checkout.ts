import type { NextApiRequest, NextApiResponse } from "next";

const STRIPE_SECRET = process.env.STRIPE_SECRET_KEY || "";
const PRICES: Record<string, string> = {
  price_pro_monthly: process.env.STRIPE_PRO_PRICE_ID || "price_placeholder_pro",
  price_team_monthly: process.env.STRIPE_TEAM_PRICE_ID || "price_placeholder_team",
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { priceId } = req.body;
  if (!priceId || !PRICES[priceId]) return res.status(400).json({ error: "Invalid price" });

  try {
    const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${STRIPE_SECRET}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        mode: "subscription",
        "line_items[0][price]": PRICES[priceId],
        "line_items[0][quantity]": "1",
        success_url: `${req.headers.origin}/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${req.headers.origin}/`,
      }),
    });

    const session = await stripeRes.json();
    if (session.url) return res.json({ url: session.url });
    return res.status(500).json({ error: "Failed to create session" });
  } catch (e) {
    return res.status(500).json({ error: "Internal error" });
  }
}
