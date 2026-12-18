import type { Metadata } from "next";
import { ProfileDashboard } from "@/components/profile/profile-dashboard";

export const metadata: Metadata = { title: "আমার প্রোফাইল | SUMU SHOP" };

export default function ProfilePage() {
  return <ProfileDashboard />;
}
