import { Suspense } from "react";
import { OrdersList } from "@/components/panel/orders-list";
import { PageHeader } from "@/components/panel/section";
import { OrdersSkeleton } from "@/components/panel/skeletons";
import { getPanelOrders } from "@/lib/panel-data";

export const metadata = { title: "Pedidos · Olynk" };

async function Content() {
  const orders = await getPanelOrders();
  return <OrdersList orders={orders} />;
}

export default function Page() {
  return (
    <>
      <PageHeader title="Pedidos" text="Quién compró, cuánto pagó y en qué estado va." />
      <Suspense fallback={<OrdersSkeleton />}>
        <Content />
      </Suspense>
    </>
  );
}
