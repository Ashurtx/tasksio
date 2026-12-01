import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { Sidebar } from "@/components/layout/Sidebar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  
  // Agar login nahi hai, toh wapas login bhej do
  if (!session) redirect("/login");

  return (
    <div className="min-h-screen bg-bg">
      <Sidebar role={session.role} />
      <main className="md:ml-64 p-4 md:p-8">
        {children}
      </main>
    </div>
  );
}
