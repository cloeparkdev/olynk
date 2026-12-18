import { Suspense } from "react";
import { PageHeader } from "@/components/panel/section";
import { ProfileForm } from "@/components/panel/profile-form";
import { ProfileSkeleton } from "@/components/panel/skeletons";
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
      <Suspense fallback={<ProfileSkeleton />}>
        <Content />
      </Suspense>
    </>
  );
}
