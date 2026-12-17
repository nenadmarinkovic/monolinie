"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useText } from "@/components/lang-provider";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { SETTINGS } from "@/text/settings";

export function ProfileForm({ user }: { user: { name: string; email: string; company: string | null } }) {
  const s = useText(SETTINGS);
  const t = s.profile;
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [company, setCompany] = useState(user.company ?? "");
  const [pending, setPending] = useState(false);
  const changed = name.trim() !== user.name || company.trim() !== (user.company ?? "");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    const { error } = await authClient.updateUser({ name: name.trim(), company: company.trim() });
    setPending(false);
    if (error) {
      toast.error(t.failed);
      return;
    }
    toast.success(t.saved);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="name">{t.name}</FieldLabel>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
        </Field>
        <Field>
          <FieldLabel htmlFor="company">{t.company}</FieldLabel>
          <Input
            id="company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            autoComplete="organization"
            placeholder={t.optional}
          />
          <FieldDescription>{t.companyHint}</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="email">{t.email}</FieldLabel>
          <Input id="email" value={user.email} disabled />
          <FieldDescription>{t.emailHint}</FieldDescription>
        </Field>
        <div>
          <Button type="submit" disabled={!changed || pending || !name.trim()}>
            {pending ? s.saving : t.save}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
