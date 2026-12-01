import { NextRequest } from "next/server";
import { eq, desc, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { requireAuth, HttpError } from "@/lib/auth/require";
import { audit } from "@/lib/audit/log";
import { errorResponse, json } from "@/lib/api/errors";
import { z } from "zod";

const CreateOfferSchema = z.object({
  name: z.string().min(2).max(160),
  advertiser: z.string().max(120).optional(),
  originalUrl: z.string().url(),
  trackingUrl: z.string().url(),
  postbackUrl: z.string().url().optional().or(z.literal("")),
  originalPayout: z.number().positive(),
  countries: z.array(z.string()).default([]),
  description: z.string().optional(),
});

// 1. GET: List Offers (based on role)
export async function GET(req: NextRequest) {
  try {
    const me = await requireAuth();
    
    // Owner aur Admin saare offers dekh sakte hain (apne scope ke)
    // Baaki roles ko sirf assigned offers dikhenge (filhal hum sabko dikha rahe hain testing ke liye)
    
    // Agar Owner/Admin hai, toh saare offers dekho
    if (me.role === "owner" || me.role === "admin") {
      const offers = await db
        .select()
        .from(schema.offers)
        .orderBy(desc(schema.offers.createdAt));
      return json({ offers });
    }

    // Baaki roles (Employee, Publisher, Affiliate) ke liye
    // Filhal ke liye sab dikha rahe hain, par baad me yahan JOIN lagega offer_assignments ke saath
    const offers = await db
      .select()
      .from(schema.offers)
      .where(eq(schema.offers.status, "active"))
      .orderBy(desc(schema.offers.createdAt));

    return json({ offers });
  } catch (e) {
    return errorResponse(e);
  }
}

// 2. POST: Create Offer (Only Owner and Admin)
export async function POST(req: NextRequest) {
  try {
    const me = await requireAuth();
    
    if (me.role !== "owner" && me.role !== "admin") {
      throw new HttpError(403, "Only Owner and Admin can create offers");
    }

    const body = CreateOfferSchema.parse(await req.json());

    // Offer Number generate karo (Max + 1)
    const [maxNum] = await db
      .select({ max: sql<number>`MAX(${schema.offers.offerNumber})` })
      .from(schema.offers);
    const nextNumber = (maxNum?.max || 0) + 1;

    const [newOffer] = await db
      .insert(schema.offers)
      .values({
        offerNumber: nextNumber,
        name: body.name,
        advertiser: body.advertiser || null,
        originalUrl: body.originalUrl,
        trackingUrl: body.trackingUrl,
        postbackUrl: body.postbackUrl || null,
        originalPayout: body.originalPayout.toString(),
        countries: body.countries,
        description: body.description || null,
        status: "active",       // Active kar rahe hain testing ke liye
        approvalStatus: "approved",
        createdById: me.id,
        ownerScopeId: me.id,
      })
      .returning({ id: schema.offers.id, name: schema.offers.name });

    await audit({
      actorId: me.id,
      action: "offer.create",
      targetType: "offer",
      targetId: newOffer.id,
      context: { name: newOffer.name },
    });

    return json({ ok: true, offer: newOffer }, 201);
  } catch (e) {
    return errorResponse(e);
  }
}
