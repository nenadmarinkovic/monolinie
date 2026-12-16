"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

export function ProfileForm({ user }: { user: { name: string; email: string; company: string | null } }) {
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
      toast.error(error.message ?? "Couldn’t save your profile.");
      return;
    }
    toast.success("Profile saved");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="name">Name</FieldLabel>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
        </Field>
        <Field>
          <FieldLabel htmlFor="company">Company</FieldLabel>
          <Input
            id="company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            autoComplete="organization"
            placeholder="Optional"
          />
          <FieldDescription>Shown on your projects and invoices.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input id="email" value={user.email} disabled />
          <FieldDescription>The address you sign in with. Ask the studio if it needs to change.</FieldDescription>
        </Field>
        <div>
          <Button type="submit" disabled={!changed || pending || !name.trim()}>
            {pending ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
