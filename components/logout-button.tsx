"use client";

import { useRouter } from "next/navigation";
import { LogoutIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export function LogoutButton() {
  const router = useRouter();

  const logout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
    router.refresh();
  };

  return (
    <Button variant="ghost" className="w-full justify-start gap-3 px-3 text-muted-foreground hover:text-foreground" onClick={logout}>
      <LogoutIcon aria-hidden />
      Cerrar sesión
    </Button>
  );
}
