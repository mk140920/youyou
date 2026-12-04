"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { resolvePostAuthPath, safeNextPath } from "@/lib/auth-redirect";
import { useAuth } from "@/lib/auth";
import { safeRouterReplace } from "@/lib/safe-router";

function LoginForm() {
  const { user, loading: authLoading, login } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNextPath(params.get("next"));

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      setRedirecting(true);
      safeRouterReplace(router, resolvePostAuthPath(user, next));
    }
  }, [authLoading, user, next, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const profile = await login(username, password);
      setRedirecting(true);
      safeRouterReplace(router, resolvePostAuthPath(profile, next));
    } catch {
      setError("Identifiants incorrects. Réessaie.");
      setRedirecting(false);
    } finally {
      setSubmitting(false);
    }
  }

  if (authLoading) {
    return <div className="py-20 text-center text-encre/50">Chargement...</div>;
  }

  if (redirecting || user) {
    return <div className="py-20 text-center text-encre/50">Redirection...</div>;
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-encre/8 md:p-8">
        <h1 className="font-display text-2xl font-bold">Bon retour sur YOUGOU</h1>
        <p className="mt-1 text-sm text-encre/60">Connecte-toi pour fouiller, vendre et briller.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Input
            label="Nom d'utilisateur"
            name="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <Input
            label="Mot de passe"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <p className="text-right text-sm">
            <Link href="/mot-de-passe-oublie" className="font-semibold text-terracotta hover:underline">
              Mot de passe oublié ?
            </Link>
          </p>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" fullWidth disabled={submitting}>
            {submitting ? "Connexion..." : "Se connecter"}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-encre/60">
          Pas encore de compte ?{" "}
          <Link
            href={next !== "/" ? `/inscription?next=${encodeURIComponent(next)}` : "/inscription"}
            className="font-semibold text-terracotta hover:underline"
          >
            Inscription
          </Link>
        </p>

        <div className="mt-6 rounded-xl bg-ivoire p-3 text-xs text-encre/70">
          <p className="font-semibold">Comptes démo :</p>
          <p>friperie_abidjan / demo1234 (vendeur pro)</p>
          <p>acheteur_demo / demo1234 (acheteur)</p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-encre/50">Chargement...</div>}>
      <LoginForm />
    </Suspense>
  );
}
