import { requireAuth } from "@/lib/auth/require";
import { db, schema } from "@/lib/db";
import { desc } from "drizzle-orm";
import { CreateOfferModal } from "@/components/offers/CreateOfferModal";
import { Copy, Tag } from "lucide-react";

export const dynamic = 'force-dynamic';
export default async function OffersPage() {
  const user = await requireAuth();
  
  // Filhal saare offers fetch kar rahe hain
  const offers = await db
    .select()
    .from(schema.offers)
    .orderBy(desc(schema.offers.createdAt));

  const canCreate = user.role === "owner" || user.role === "admin";

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Offers Management</h1>
          <p className="text-sm text-text-secondary mt-1">Manage your advertiser offers and payouts.</p>
        </div>
        {canCreate && <CreateOfferModal />}
      </div>

      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#fafafa] border-b border-border">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-text-secondary">#</th>
                <th className="text-left px-4 py-3 font-medium text-text-secondary">Offer Name</th>
                <th className="text-left px-4 py-3 font-medium text-text-secondary">Advertiser</th>
                <th className="text-left px-4 py-3 font-medium text-text-secondary">Payout</th>
                <th className="text-left px-4 py-3 font-medium text-text-secondary">Country</th>
                <th className="text-left px-4 py-3 font-medium text-text-secondary">Status</th>
                <th className="text-right px-4 py-3 font-medium text-text-secondary">Actions</th>
              </tr>
            </thead>
            <tbody>
              {offers.map((offer) => (
                <tr key={offer.id} className="border-b border-border hover:bg-[#fafafa]">
                  <td className="px-4 py-3 text-text-secondary">#{offer.offerNumber}</td>
                  <td className="px-4 py-3 font-medium">{offer.name}</td>
                  <td className="px-4 py-3 text-text-secondary">{offer.advertiser || "—"}</td>
                  <td className="px-4 py-3 font-semibold text-primary">₹{offer.originalPayout}</td>
                  <td className="px-4 py-3 text-text-secondary">{offer.countries.join(", ") || "Global"}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs font-semibold capitalize
                      ${offer.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                      {offer.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button className="btn-secondary text-xs px-3 py-1.5 inline-flex items-center gap-1">
                      <Copy size={12} /> Copy Link
                    </button>
                  </td>
                </tr>
              ))}
              {offers.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-16 text-center">
                    <div className="flex flex-col items-center justify-center text-text-secondary">
                      <Tag size={40} className="mb-3 opacity-20" />
                      <p>No offers found. Create your first offer!</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
