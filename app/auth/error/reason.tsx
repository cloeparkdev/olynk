"use client";

import { useSearchParams } from "next/navigation";

const hints: Record<string, string> = {
  otp_expired:
    "El link expiró o ya se usó. Solo sirve el último que pediste y una sola vez.",
  flow_state_not_found:
    "Abriste el link en un navegador distinto al que lo pidió. Pide uno nuevo y ábrelo en el mismo navegador.",
  bad_code_verifier:
    "Abriste el link en un navegador distinto al que lo pidió. Pide uno nuevo y ábrelo en el mismo navegador.",
  pkce_code_verifier_not_found:
    "Abriste el link en un navegador distinto al que lo pidió (o borraste las cookies). Pide uno nuevo y ábrelo en el mismo navegador.",
  flow_state_expired: "El link tardó demasiado en abrirse. Pide uno nuevo.",
  access_denied: "Supabase rechazó el link. Pide uno nuevo.",
  sin_codigo: "El link llegó incompleto. Pide uno nuevo.",
};

export function Reason() {
  const reason = useSearchParams().get("motivo") ?? "";
  const hint =
    hints[reason] ??
    "Puede que haya expirado o que ya lo hayas usado. Pide uno nuevo y ábrelo en este mismo navegador.";

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-muted-foreground">{hint}</p>
      {reason && (
        <p className="font-mono text-[11px] text-muted-foreground">motivo: {reason}</p>
      )}
    </div>
  );
}
