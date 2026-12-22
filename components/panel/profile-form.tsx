"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import { AddIcon, CloseIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  removeAvatar,
  removeProfileCover,
  updateProfile,
  uploadAvatar,
  uploadProfileCover,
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
      <div className="overflow-hidden rounded-2xl bg-card">
        <CoverField profile={profile} />
        <AvatarField profile={profile} />
      </div>

      <form action={action} className="rounded-2xl bg-card">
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
          <p className="mt-1.5 text-right text-xs tabular-nums text-muted-foreground">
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
                  className="h-10 rounded-lg bg-secondary px-3 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                  <CloseIcon />
                </Button>
              </div>
            ))}
            {rows.length < 8 && (
              <Button type="button" variant="outline" size="sm" className="self-start" onClick={addRow}>
                <AddIcon /> Agregar red
              </Button>
            )}
          </div>
        </Field>

        <div className="flex items-center justify-end gap-4 border-t px-5 py-3">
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
    <form ref={formRef} action={action}>
      <Field label="Foto de perfil" help="JPG, PNG o WebP. Máximo 2 MB." htmlFor="avatar">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {profile.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.avatar_url} alt="" className="size-16 rounded-full object-cover" />
          ) : (
            <div className="flex size-16 items-center justify-center rounded-full bg-foreground text-lg font-semibold text-background">
              {initials(profile.display_name)}
            </div>
          )}
          <label
            htmlFor="avatar"
            className="inline-flex h-10 cursor-pointer items-center rounded-lg bg-secondary px-4 sm:px-5 text-[15px] font-medium transition-[background-color,transform] duration-150 hover:bg-accent active:scale-[0.97] focus-within:ring-2 focus-within:ring-ring"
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
              variant="ghost" className="px-3 sm:px-5"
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

function CoverField({ profile }: { profile: Profile }) {
  const [state, action, pending] = useActionState(uploadProfileCover, idle);
  const [removeState, setRemoveState] = useState<ActionState>(idle);
  const [removing, startRemove] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const shown = removeState.at > state.at ? removeState : state;

  return (
    <form ref={formRef} action={action}>
      <Field label="Portada" help="Imagen ancha arriba de tu página. Ideal 1500 × 500. Máximo 4 MB." htmlFor="cover">
        <div className="flex flex-col gap-3">
          <div className="relative aspect-[3/1] w-full max-w-md overflow-hidden rounded-xl bg-secondary">
            {profile.cover_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.cover_url} alt="" className="size-full object-cover" />
            ) : (
              <div className="size-full bg-[radial-gradient(120%_120%_at_20%_0%,hsl(var(--brand)/0.45),transparent_60%)]" />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="cover"
              className="inline-flex h-10 cursor-pointer items-center rounded-lg bg-secondary px-5 text-[15px] font-medium transition-[background-color,transform] duration-150 hover:bg-accent active:scale-[0.97] focus-within:ring-2 focus-within:ring-ring"
            >
              {pending ? "Subiendo…" : profile.cover_url ? "Cambiar portada" : "Subir portada"}
              <input
                id="cover"
                name="cover"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={pending}
                onChange={() => formRef.current?.requestSubmit()}
              />
            </label>
            {profile.cover_url && (
              <Button
                type="button"
                variant="ghost"
                disabled={removing}
                onClick={() => startRemove(async () => setRemoveState(await removeProfileCover()))}
              >
                Quitar
              </Button>
            )}
            <StatusText key={shown.at} status={shown.status} message={shown.message} />
          </div>
        </div>
      </Field>
    </form>
  );
}
