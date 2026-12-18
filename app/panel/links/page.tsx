import { Suspense } from "react";
import { LinksManager } from "@/components/panel/links-manager";
import { PageHeader } from "@/components/panel/section";
import { ListSkeleton } from "@/components/panel/skeletons";
import { getPanelData } from "@/lib/panel-data";

export const metadata = { title: "Links · Olynk" };

async function Content() {
  const { links } = await getPanelData();
  return <LinksManager links={links} />;
}

export default function Page() {
  return (
    <>
      <PageHeader title="Links" text="Aparecen en tu página en este mismo orden." />
      <Suspense fallback={<ListSkeleton />}>
        <Content />
      </Suspense>
    </>
  );
}
