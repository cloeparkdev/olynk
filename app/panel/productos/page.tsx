import { Suspense } from "react";
import { ProductsList } from "@/components/panel/products-list";
import { PageHeader } from "@/components/panel/section";
import { ListSkeleton } from "@/components/panel/skeletons";
import { getPanelProducts } from "@/lib/panel-data";

export const metadata = { title: "Productos · Olynk" };

async function Content() {
  const products = await getPanelProducts();
  return <ProductsList products={products} />;
}

export default function Page() {
  return (
    <>
      <PageHeader title="Productos" text="Archivos que vendes una vez: guías, plantillas, presets, cursos." />
      <Suspense fallback={<ListSkeleton thumb />}>
        <Content />
      </Suspense>
    </>
  );
}
