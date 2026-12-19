import Link from "next/link";
import { requireAdmin } from "@admin/lib/admin-auth";
import { signOut } from "@admin/auth";
import { AdminNavigation } from "@admin/components/navigation";

export default async function AdminWorkspaceLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const admin = await requireAdmin();

  async function logout() {
    "use server";
    await signOut({ redirectTo: "/login" });
  }

  return <div className="admin-frame">
    <aside className="admin-sidebar">
      <Link href="/" className="admin-brand" aria-label="SUMU SHOP Admin dashboard">
        <span className="admin-brand__mark" aria-hidden="true">SU</span>
        <span><span className="admin-brand__title">SUMU SHOP</span><span className="admin-brand__caption">Admin workspace</span></span>
      </Link>
      <AdminNavigation />
      <div className="admin-sidebar__bottom">
        <p className="admin-operator"><strong>{admin.name || "Administrator"}</strong>{admin.email}</p>
        <form action={logout}><button className="admin-signout" type="submit">অ্যাডমিন লগআউট</button></form>
      </div>
    </aside>
    <div className="admin-workspace">
      <header className="admin-topbar"><span className="admin-topbar__title">STORE OPERATIONS</span><span className="admin-topbar__status"><span className="admin-topbar__dot" /> নিরাপদ অ্যাডমিন সেশন</span></header>
      <main className="admin-main">{children}</main>
    </div>
  </div>;
}
