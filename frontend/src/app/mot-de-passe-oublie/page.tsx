"use client";

import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { apiFetch, getApiErrorMessage } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await apiFetch("/users/password-reset/", {
        method: "POST",
        body: JSON.stringify({ email: email.trim() }),
      });
      setSent(true);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-encre/8 md:p-8">
        <h1 className="font-display text-2xl font-bold">Mot de passe oublié</h1>
        <p className="mt-1 text-sm text-encre/60">
          Entre l&apos;email de ton compte. On t&apos;envoie un lien de réinitialisation.
        </p>

        {sent ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-xl bg-vert-wax/10 p-4 text-sm text-vert-wax">
              Si un compte existe avec cet email, un lien a été envoyé. Vérifie ta boîte mail (ou la console backend en mode dev).
            </div>
            <Link href="/connexion">
              <Button variant="outline" fullWidth>
                Retour à la connexion
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="toi@example.com"
              required
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" fullWidth disabled={loading}>
              {loading ? "Envoi..." : "Envoyer le lien"}
            </Button>
            <p className="text-center text-sm text-encre/60">
              <Link href="/connexion" className="font-semibold text-terracotta hover:underline">
                ← Retour connexion
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
