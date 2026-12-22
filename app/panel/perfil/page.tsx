import { Suspense } from "react";
import { PageHeader } from "@/components/panel/section";
import { ProfileForm } from "@/components/panel/profile-form";
import { ProfileSkeleton } from "@/components/panel/skeletons";
import { StyleForm } from "@/components/panel/style-form";
import { getPanelData } from "@/lib/panel-data";

export const metadata = { title: "Perfil · Olynk" };

async function Content() {
  const { profile } = await getPanelData();
  return (
    <div className="flex flex-col gap-6">
      <ProfileForm profile={profile} />
      <div className="flex flex-col gap-3">
        <h2 className="px-1 text-sm font-semibold">Estilo</h2>
        <StyleForm profile={profile} />
      </div>
    </div>
  );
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
