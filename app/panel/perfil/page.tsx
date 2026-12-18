import { Suspense } from "react";
import { PageHeader } from "@/components/panel/section";
import { ProfileForm } from "@/components/panel/profile-form";
import { getPanelData } from "@/lib/panel-data";

export const metadata = { title: "Perfil · Olynk" };

async function Content() {
  const { profile } = await getPanelData();
  return <ProfileForm profile={profile} />;
}

export default function Page() {
  return (
    <>
      <PageHeader title="Perfil" text="Lo primero que ve quien entra a tu página." />
      <Suspense fallback={<div className="h-96 rounded-xl border bg-muted/40" />}>
        <Content />
      </Suspense>
    </>
  );
}
