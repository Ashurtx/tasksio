import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { requireAuth, HttpError } from "@/lib/auth/require";
import { audit } from "@/lib/audit/log";
import { errorResponse, json } from "@/lib/api/errors";
import { z } from "zod";

const UpdateOfferSchema = z.object({
  name: z.string().min(2).max(160).optional(),
  advertiser: z.string().max(120).optional(),
  originalPayout: z.number().positive().optional(),
  originalUrl: z.string().url().optional(),
  trackingUrl: z.string().url().optional(),
  status: z.enum(["active", "paused", "disabled"]).optional(),
});

// Edit Offer
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const me = await requireAuth();
    if (me.role !== "owner" && me.role !== "admin") throw new HttpError(403, "Forbidden");

    const body = UpdateOfferSchema.parse(await req.json());

    await db.update(schema.offers)
      .set({
        ...body,
        originalPayout: body.originalPayout ? body.originalPayout.toString() : undefined,
        updatedAt: new Date()
      })
      .where(eq(schema.offers.id, params.id));

    await audit({ actorId: me.id, action: "offer.update", targetType: "offer", targetId: params.id });
    return json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}

// Delete Offer
// Delete Offer
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const me = await requireAuth();
    
    // Only Owner and Admin can delete
    if (me.role !== "owner" && me.role !== "admin") {
      throw new HttpError(403, "Only Owner and Admin can delete offers");
    }

    // 1. Pehle saari assignments delete karo jo is offer se judi hain
    // (Warna foreign key error aayega)
    await db.delete(schema.offerAssignments).where(eq(schema.offerAssignments.offerId, params.id));
    
    // 2. Ab offer ko delete karo
    const deleted = await db.delete(schema.offers).where(eq(schema.offers.id, params.id)).returning();

    if (deleted.length === 0) {
      throw new HttpError(404, "Offer not found");
    }

    await audit({ actorId: me.id, action: "offer.delete", targetType: "offer", targetId: params.id });
    return json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
