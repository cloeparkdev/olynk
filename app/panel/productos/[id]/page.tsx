import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductEditor } from "@/components/panel/product-editor";
import { ProductEditorSkeleton } from "@/components/panel/skeletons";
import { fileDisplayName, getPanelProduct } from "@/lib/panel-data";

export const metadata = { title: "Producto · Olynk" };

async function Content({ id }: { id: string }) {
  const product = await getPanelProduct(id);
  if (!product) notFound();
  return <ProductEditor product={product} fileName={fileDisplayName(product.file_path)} />;
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<ProductEditorSkeleton />}>
      {params.then(({ id }) => (
        <Content id={id} />
      ))}
    </Suspense>
  );
}
