"use client";

import { useEffect, useState } from "react";
import { RELATIONSHIP_OPTIONS, type ParentRegisterInput } from "@/lib/parent-account";
import { ParentRegisterWizard } from "@/components/ParentRegisterWizard";

type AuthTab = "entrar" | "criar-conta";
type EntrarMode = "conta" | "pin";

const REGISTER_DEFAULTS: ParentRegisterInput = {
  fullName: "",
  email: "",
  phone: "",
  cpf: "",
  birthDate: "",
  city: "",
  state: "SP",
  relationship: RELATIONSHIP_OPTIONS[0],
  childrenCount: 1,
  childAgeBand: "4-6",
  password: "",
  passwordConfirm: "",
  pin: "",
  acceptTerms: false,
};

export function ParentAuthGate({
  hasAccount,
  onSuccess,
}: {
  hasAccount: boolean;
  onSuccess: () => Promise<void>;
}) {
  const [tab, setTab] = useState<AuthTab>("entrar");
  const [entrarMode, setEntrarMode] = useState<EntrarMode>("pin");

  useEffect(() => {
    setEntrarMode(hasAccount ? "conta" : "pin");
  }, [hasAccount]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [pin, setPin] = useState("");
  const [nextPin, setNextPin] = useState("");

  const [form, setForm] = useState<ParentRegisterInput>(REGISTER_DEFAULTS);
  const [registerSession, setRegisterSession] = useState(0);

  function patchRegister<K extends keyof ParentRegisterInput>(key: K, value: ParentRegisterInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submitLogin() {
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/parent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "login", email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Não foi possível entrar.");
        return;
      }
      setLoginPassword("");
      await onSuccess();
    } finally {
      setBusy(false);
    }
  }

  async function submitPin() {
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/parent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "pin", pin, nextPin: nextPin || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Não foi possível entrar.");
        return;
      }
      setPin("");
      setNextPin("");
      await onSuccess();
    } finally {
      setBusy(false);
    }
  }

  async function submitRegister() {
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/parent/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Não foi possível criar a conta.");
        return;
      }
      setForm(REGISTER_DEFAULTS);
      setRegisterSession((n) => n + 1);
      await onSuccess();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg kid-card p-6">
      <h1 className="display text-3xl">Área do responsável</h1>
      <p className="mt-2 text-muted">
        Conta protegida para configurar curadoria, tempo de tela e revisão. A criança não precisa
        fazer login.
      </p>

      <div
        className="mt-5 flex gap-1 border-b border-black/8"
        role="tablist"
        aria-label="Entrar ou criar conta"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "entrar"}
          className="segment-tab"
          onClick={() => {
            setTab("entrar");
            setError("");
          }}
        >
          Entrar
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "criar-conta"}
          className="segment-tab"
          onClick={() => {
            setTab("criar-conta");
            setError("");
          }}
        >
          Criar conta
        </button>
      </div>

      {tab === "entrar" ? (
        <div className="mt-5 space-y-4" role="tabpanel">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="choice-toggle"
              aria-pressed={entrarMode === "conta"}
              onClick={() => setEntrarMode("conta")}
            >
              E-mail e senha
            </button>
            <button
              type="button"
              className="choice-toggle"
              aria-pressed={entrarMode === "pin"}
              onClick={() => setEntrarMode("pin")}
            >
              PIN deste aparelho
            </button>
          </div>

          {entrarMode === "conta" ? (
            <form
              className="space-y-1"
              onSubmit={(event) => {
                event.preventDefault();
                void submitLogin();
              }}
            >
              <label className="field-label" htmlFor="login-email">
                E-mail
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                value={loginEmail}
                onChange={(event) => setLoginEmail(event.target.value)}
                className="field-input mt-1"
                required
              />
              <label className="field-label" htmlFor="login-password">
                Senha
              </label>
              <input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={loginPassword}
                onChange={(event) => setLoginPassword(event.target.value)}
                className="field-input mt-1"
                required
              />
              <p className="field-hint">
                Esqueceu a senha? Nesta versão local, refaça o cadastro só se ainda não houver conta;
                depois use o PIN para entrar e ajuste a senha em uma próxima atualização.
              </p>
              <button type="submit" className="btn-primary mt-5 w-full" disabled={busy}>
                {busy ? "Entrando…" : "Entrar"}
              </button>
            </form>
          ) : (
            <form
              className="space-y-1"
              onSubmit={(event) => {
                event.preventDefault();
                void submitPin();
              }}
            >
              <p className="text-sm text-muted">
                Use o PIN numérico definido no cadastro ou o padrão <strong>2468</strong> na primeira
                configuração deste aparelho.
              </p>
              <label className="field-label" htmlFor="parent-pin">
                PIN
              </label>
              <input
                id="parent-pin"
                name="parent-pin"
                value={pin}
                onChange={(event) => setPin(event.target.value)}
                inputMode="numeric"
                autoComplete="off"
                className="field-input mt-1"
                required
              />
              <label className="field-label" htmlFor="parent-next-pin">
                Novo PIN (opcional)
              </label>
              <input
                id="parent-next-pin"
                name="parent-next-pin"
                value={nextPin}
                onChange={(event) => setNextPin(event.target.value)}
                inputMode="numeric"
                autoComplete="off"
                className="field-input mt-1"
              />
              <button type="submit" className="btn-primary mt-5 w-full" disabled={busy}>
                {busy ? "Entrando…" : "Entrar com PIN"}
              </button>
            </form>
          )}
        </div>
      ) : (
        <ParentRegisterWizard
          key={registerSession}
          form={form}
          onPatch={patchRegister}
          onSubmit={submitRegister}
          busy={busy}
          error={error}
          onErrorClear={() => setError("")}
          onValidationError={setError}
        />
      )}

      {tab === "entrar" && error ? (
        <p className="mt-3 font-bold text-coral" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}