import React from "react";
import { getCurrentUser } from "@/lib/auth";
import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { LandingPage } from "@/components/landing/LandingPage";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user.isAuthenticated) {
    return <LandingPage />;
  }
  return <DashboardClient />;
}
