"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { register, getApiFieldErrors, getApiErrorMessage } from "@/lib/api";
import { resolvePostAuthPath, safeNextPath } from "@/lib/auth-redirect";
import { useAuth } from "@/lib/auth";
import { safeRouterReplace } from "@/lib/safe-router";
import { CITIES, USER_TYPES } from "@/lib/constants";

function RegisterForm() {
  const { user, loading: authLoading, login: authLogin } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNextPath(params.get("next"), "/bienvenue");
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    password_confirm: "",
    first_name: "",
    last_name: "",
    user_type: "particulier",
    city: "abidjan",
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      setRedirecting(true);
      safeRouterReplace(router, resolvePostAuthPath(user, next));
    }
  }, [authLoading, user, next, router]);

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setFieldErrors({});
    try {
      await register(form);
      const profile = await authLogin(form.username, form.password);
      setRedirecting(true);
      safeRouterReplace(router, resolvePostAuthPath(profile, next));
    } catch (err: unknown) {
      setFieldErrors(getApiFieldErrors(err));
      setError(getApiErrorMessage(err, "Impossible de créer le compte."));
    } finally {
      setLoading(false);
    }
  }

  if (authLoading) {
    return <div className="py-20 text-center text-encre/50">Chargement...</div>;
  }

  if (redirecting || user) {
    return <div className="py-20 text-center text-encre/50">Redirection...</div>;
  }

  return (
    <div className="mx-auto max-w-lg">
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-encre/8 md:p-8">
        <h1 className="font-display text-2xl font-bold">Rejoins le yougou-yougou</h1>
        <p className="mt-1 text-sm text-encre/60">Particulier ou vendeur pro — c&apos;est toi qui choisis.</p>

        <form onSubmit={handleSubmit} className="mt-6 grid gap-4 md:grid-cols-2">
          <Input label="Prénom" value={form.first_name} onChange={(e) => update("first_name", e.target.value)} error={fieldErrors.first_name} required />
          <Input label="Nom" value={form.last_name} onChange={(e) => update("last_name", e.target.value)} error={fieldErrors.last_name} required />
          <Input label="Nom d'utilisateur" value={form.username} onChange={(e) => update("username", e.target.value)} error={fieldErrors.username} required className="md:col-span-2" />
          <Input label="Email" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} error={fieldErrors.email} required className="md:col-span-2" />
          <Select label="Type de compte" options={USER_TYPES} value={form.user_type} onChange={(e) => update("user_type", e.target.value)} />
          <Select label="Ville" options={CITIES} value={form.city} onChange={(e) => update("city", e.target.value)} />
          <Input label="Mot de passe" type="password" value={form.password} onChange={(e) => update("password", e.target.value)} error={fieldErrors.password} required />
          <Input label="Confirmer" type="password" value={form.password_confirm} onChange={(e) => update("password_confirm", e.target.value)} error={fieldErrors.password_confirm} required />
          {error && <p className="text-sm text-red-600 md:col-span-2">{error}</p>}
          <div className="md:col-span-2">
            <Button type="submit" fullWidth disabled={loading}>
              {loading ? "Création..." : "Créer mon compte"}
            </Button>
          </div>
        </form>

        <p className="mt-4 text-center text-sm text-encre/60">
          Déjà inscrit ?{" "}
          <Link
            href={next !== "/bienvenue" ? `/connexion?next=${encodeURIComponent(next)}` : "/connexion"}
            className="font-semibold text-terracotta hover:underline"
          >
            Connexion
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-encre/50">Chargement...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
