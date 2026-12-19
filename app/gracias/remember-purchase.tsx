"use client";

import { useEffect } from "react";
import { rememberPurchase, type StoredPurchase } from "@/lib/purchases";

/** Guarda la compra en este navegador para mostrar "Ya lo compraste" en la página. */
export function RememberPurchase(props: StoredPurchase) {
  const { slug, session, paidAt } = props;
  useEffect(() => {
    rememberPurchase({ slug, session, paidAt });
  }, [slug, session, paidAt]);
  return null;
}
