"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { apiFetch, getApiErrorMessage } from "@/lib/api";

function ResetPasswordForm() {
  const params = useSearchParams();
  const router = useRouter();
  const uid = params.get("uid") || "";
  const token = params.get("token") || "";

  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!uid || !token) {
      setError("Lien invalide. Demande un nouveau lien de réinitialisation.");
      return;
    }
    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (password !== passwordConfirm) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    try {
      await apiFetch("/users/password-reset/confirm/", {
        method: "POST",
        body: JSON.stringify({ uid, token, password }),
      });
      router.push("/connexion");
    } catch (err) {
      setError(getApiErrorMessage(err, "Lien expiré ou invalide."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-encre/8 md:p-8">
        <h1 className="font-display text-2xl font-bold">Nouveau mot de passe</h1>
        <p className="mt-1 text-sm text-encre/60">Choisis un mot de passe solide pour ton compte YOUGOU.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Input
            label="Nouveau mot de passe"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />
          <Input
            label="Confirmer le mot de passe"
            type="password"
            value={passwordConfirm}
            onChange={(e) => setPasswordConfirm(e.target.value)}
            minLength={8}
            required
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" fullWidth disabled={loading}>
            {loading ? "Mise à jour..." : "Réinitialiser"}
          </Button>
          <p className="text-center text-sm text-encre/60">
            <Link href="/mot-de-passe-oublie" className="font-semibold text-terracotta hover:underline">
              Demander un nouveau lien
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-encre/50">Chargement...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
