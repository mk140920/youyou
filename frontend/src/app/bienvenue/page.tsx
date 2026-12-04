"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import { AuthGate } from "@/components/auth/AuthGate";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { MediaImage } from "@/components/ui/MediaImage";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import { resolveOnboardingDestination, safeNextPath } from "@/lib/auth-redirect";
import { CITIES } from "@/lib/constants";
import { useRequireAuth } from "@/lib/hooks/useRequireAuth";
import { safeRouterReplace } from "@/lib/safe-router";
import { useToast } from "@/lib/toast";
import type { User } from "@/lib/types";

type Step = "welcome" | "profile" | "next";

const STEP_ORDER: Step[] = ["welcome", "profile", "next"];

function StepIndicator({ step }: { step: Step }) {
  const index = STEP_ORDER.indexOf(step);
  return (
    <p className="mb-4 text-center text-xs font-semibold uppercase tracking-widest text-encre/40">
      Étape {index + 1} / {STEP_ORDER.length}
    </p>
  );
}

export default function WelcomePage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-encre/50">Chargement...</div>}>
      <AuthGate loadingLabel="Préparation de ton accueil...">
        <WelcomeContent />
      </AuthGate>
    </Suspense>
  );
}

function WelcomeContent() {
  const { user, refreshUser } = useRequireAuth();
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");
  const [step, setStep] = useState<Step>("welcome");
  const [bio, setBio] = useState("");
  const [city, setCity] = useState("abidjan");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user?.onboarding_completed) {
      safeRouterReplace(router, safeNextPath(nextParam, "/profil"));
    }
  }, [user, router, nextParam]);

  useEffect(() => {
    if (user?.bio) setBio(user.bio);
    if (user?.city) setCity(user.city);
  }, [user]);

  async function markOnboardingComplete() {
    await apiFetch<User>("/users/me/", {
      method: "PATCH",
      body: JSON.stringify({ onboarding_completed: true }),
    });
    await refreshUser();
  }

  function destinationAfterOnboarding() {
    if (!user) return "/";
    return resolveOnboardingDestination(user, nextParam);
  }

  async function finish() {
    setSaving(true);
    try {
      await markOnboardingComplete();
      router.push(destinationAfterOnboarding());
    } catch (err) {
      toast(getApiErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  }

  async function skipOnboarding() {
    setSaving(true);
    try {
      await markOnboardingComplete();
      router.push(destinationAfterOnboarding());
    } catch (err) {
      toast(getApiErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  }

  async function saveBio() {
    if (!user) return;
    setSaving(true);
    try {
      await apiFetch<User>("/users/me/", {
        method: "PATCH",
        body: JSON.stringify({ bio: bio.trim(), city }),
      });
      await refreshUser();
      toast("Profil complété !", "success");
      setStep("next");
    } catch (err) {
      toast(getApiErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  }

  async function uploadAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setSaving(true);
    const body = new FormData();
    body.append("avatar", file);
    try {
      await apiFetch<User>("/users/me/", { method: "PATCH", body });
      await refreshUser();
      toast("Photo ajoutée !", "success");
    } catch (err) {
      toast(getApiErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  }

  if (!user) {
    return null;
  }

  const finishLabel =
    safeNextPath(nextParam, "/") !== "/" && !nextParam?.startsWith("/bienvenue")
      ? "Continuer"
      : user.user_type === "vendeur_pro"
        ? "Publier une annonce"
        : "Explorer le feed";

  return (
    <div className="mx-auto max-w-lg">
      <div className="rounded-2xl bg-white p-6 ring-1 ring-encre/8 md:p-8">
        <StepIndicator step={step} />
        {step === "welcome" && (
          <div className="space-y-6 text-center">
            <p className="text-5xl">✨</p>
            <div>
              <h1 className="font-display text-3xl font-bold">Bienvenue, {user.first_name || user.display_name} !</h1>
              <p className="mt-2 text-sm text-encre/60">
                Tu es sur YOUGOU — la friperie digitale d&apos;Abidjan. Fouille, trouve, brille.
              </p>
            </div>
            <div className="rounded-xl bg-ivoire p-4 text-left text-sm text-encre/80">
              <p className="font-semibold">Ton compte</p>
              <p className="mt-1">@{user.username}</p>
              <p className="mt-1">
                {user.user_type === "vendeur_pro"
                  ? "Vendeur pro — tu peux publier et gérer tes ventes."
                  : "Acheteur — explore le feed et sauvegarde tes coups de cœur."}
              </p>
            </div>
            <Button fullWidth onClick={() => setStep("profile")}>
              Configurer mon profil
            </Button>
            <button
              type="button"
              onClick={skipOnboarding}
              disabled={saving}
              className="text-sm font-semibold text-encre/50 hover:text-terracotta"
            >
              Passer pour l&apos;instant
            </button>
          </div>
        )}

        {step === "profile" && (
          <div className="space-y-5">
            <div>
              <h1 className="font-display text-2xl font-bold">Personnalise ton profil</h1>
              <p className="mt-1 text-sm text-encre/60">Une photo et une bio inspirent confiance aux acheteurs.</p>
            </div>

            <div className="flex items-center gap-4">
              <label className="relative h-20 w-20 shrink-0 cursor-pointer overflow-hidden rounded-2xl bg-terracotta/10">
                {user.avatar ? (
                  <MediaImage src={user.avatar} alt="" fill className="object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-3xl">👤</div>
                )}
                <input type="file" accept="image/*" className="hidden" onChange={uploadAvatar} disabled={saving} />
                <span className="absolute inset-x-0 bottom-0 bg-encre/60 py-0.5 text-center text-[10px] text-white">
                  {saving ? "..." : "Photo"}
                </span>
              </label>
              <p className="text-sm text-encre/60">Clique pour ajouter ta photo de profil.</p>
            </div>

            <Select label="Ville" options={CITIES} value={city} onChange={(e) => setCity(e.target.value)} />

            <Input
              label="Bio (optionnel)"
              placeholder="Ex: Friperie Treichville depuis 2018, pièces wax & vintage..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />

            <div className="flex flex-col gap-2">
              <Button fullWidth onClick={saveBio} disabled={saving}>
                {saving ? "Enregistrement..." : "Continuer"}
              </Button>
              <Button variant="outline" fullWidth onClick={() => setStep("next")}>
                Passer cette étape
              </Button>
            </div>
          </div>
        )}

        {step === "next" && (
          <div className="space-y-6 text-center">
            <p className="text-4xl">{user.user_type === "vendeur_pro" ? "👗" : "🔍"}</p>
            <div>
              <h1 className="font-display text-2xl font-bold">C&apos;est parti !</h1>
              <p className="mt-2 text-sm text-encre/60">
                {user.user_type === "vendeur_pro"
                  ? "Publie ta première pièce et touche la communauté YOUGOU."
                  : "Explore le feed et trouve ta prochaine pépite."}
              </p>
            </div>
            <Button fullWidth onClick={finish} disabled={saving}>
              {saving ? "Finalisation..." : finishLabel}
            </Button>
            <Link href="/profil" className="block text-sm font-semibold text-terracotta hover:underline">
              Aller à mon profil
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
