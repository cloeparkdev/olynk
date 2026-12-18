"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  removeAvatar,
  updateProfile,
  uploadAvatar,
  type ActionState,
} from "@/app/panel/actions";
import type { Profile, Social } from "@/lib/types";
import { initials } from "@/lib/utils";
import { Field, StatusText } from "./section";

const idle: ActionState = { status: "idle", message: "", at: 0 };

const networkOptions: { value: Social["network"]; label: string }[] = [
  { value: "instagram", label: "Instagram" },
  { value: "tiktok", label: "TikTok" },
  { value: "youtube", label: "YouTube" },
  { value: "x", label: "X" },
  { value: "github", label: "GitHub" },
  { value: "web", label: "Sitio web" },
];

type Row = Social & { key: number };

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, action, pending] = useActionState(updateProfile, idle);
  const [bio, setBio] = useState(profile.bio);
  const [rows, setRows] = useState<Row[]>(
    profile.socials.map((social, key) => ({ ...social, key })),
  );
  const nextKey = useRef(rows.length);

  const addRow = () =>
    setRows((current) => [...current, { key: nextKey.current++, network: "instagram", url: "" }]);
  const removeRow = (key: number) => setRows((current) => current.filter((row) => row.key !== key));

  return (
    <div className="flex flex-col gap-6">
      <AvatarField profile={profile} />

      <form action={action} className="rounded-xl border bg-card">
        <Field label="Nombre" help="Así te verán en tu página." htmlFor="display_name">
          <Input
            id="display_name"
            name="display_name"
            defaultValue={profile.display_name}
            maxLength={60}
            required
          />
        </Field>

        <Field label="Bio" help="Una o dos frases sobre lo que haces." htmlFor="bio">
          <Textarea
            id="bio"
            name="bio"
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            maxLength={280}
          />
          <p className="mt-1.5 text-right font-mono text-[11px] text-muted-foreground">
            {bio.length}/280
          </p>
        </Field>

        <Field label="Redes" help="Aparecen como íconos debajo de tu bio.">
          <div className="flex flex-col gap-2">
            {rows.map((row, index) => (
              <div key={row.key} className="flex gap-2">
                <select
                  name="social_network"
                  aria-label={`Red ${index + 1}`}
                  defaultValue={row.network}
                  className="h-9 rounded-md border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  {networkOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <Input
                  name="social_url"
                  aria-label={`Dirección de la red ${index + 1}`}
                  defaultValue={row.url}
                  placeholder="instagram.com/tu-usuario"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Quitar red"
                  onClick={() => removeRow(row.key)}
                >
                  <X />
                </Button>
              </div>
            ))}
            {rows.length < 8 && (
              <Button type="button" variant="outline" size="sm" className="self-start" onClick={addRow}>
                <Plus /> Agregar red
              </Button>
            )}
          </div>
        </Field>

        <div className="flex items-center justify-end gap-4 border-t bg-muted/40 px-5 py-3">
          <StatusText key={state.at} status={state.status} message={state.message} />
          <Button type="submit" disabled={pending}>
            {pending ? "Guardando…" : "Guardar cambios"}
          </Button>
        </div>
      </form>
    </div>
  );
}

function AvatarField({ profile }: { profile: Profile }) {
  const [state, action, pending] = useActionState(uploadAvatar, idle);
  const [removeState, setRemoveState] = useState<ActionState>(idle);
  const [removing, startRemove] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const shown = removeState.at > state.at ? removeState : state;

  return (
    <form ref={formRef} action={action} className="rounded-xl border bg-card">
      <Field label="Foto de perfil" help="JPG, PNG o WebP. Máximo 2 MB." htmlFor="avatar">
        <div className="flex flex-wrap items-center gap-4">
          {profile.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.avatar_url} alt="" className="size-16 rounded-full object-cover ring-1 ring-border" />
          ) : (
            <div className="flex size-16 items-center justify-center rounded-full bg-foreground text-lg font-semibold text-background">
              {initials(profile.display_name)}
            </div>
          )}
          <label
            htmlFor="avatar"
            className="inline-flex h-9 cursor-pointer items-center rounded-md border px-4 text-sm font-medium transition-colors hover:bg-accent focus-within:ring-1 focus-within:ring-ring"
          >
            {pending ? "Subiendo…" : "Cambiar foto"}
            <input
              id="avatar"
              name="avatar"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={pending}
              onChange={() => formRef.current?.requestSubmit()}
            />
          </label>
          {profile.avatar_url && (
            <Button
              type="button"
              variant="ghost"
              disabled={removing}
              onClick={() => startRemove(async () => setRemoveState(await removeAvatar()))}
            >
              Quitar
            </Button>
          )}
          <StatusText key={shown.at} status={shown.status} message={shown.message} />
        </div>
      </Field>
    </form>
  );
}
