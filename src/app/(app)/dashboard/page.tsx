import { requireAuth } from "@/lib/auth/require";

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const user = await requireAuth();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Welcome back! 👋</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: "Total Clicks", value: "0" },
          { label: "Conversions", value: "0" },
          { label: "Earnings", value: "₹0.00" },
          { label: "Active Offers", value: "0" },
        ].map((stat, i) => (
          <div key={i} className="card p-6">
            <div className="text-sm text-text-secondary mb-1">{stat.label}</div>
            <div className="text-2xl font-bold">{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="card p-6">
        <h2 className="font-semibold mb-4">Recent Activity</h2>
        <div className="text-center py-10 text-text-secondary text-sm">
          Abhi koi activity nahi hai. Jab aap offers add karenge, data yahan dikhega.
        </div>
      </div>
    </div>
  );
}
