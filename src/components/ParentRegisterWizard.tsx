"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BRAZIL_UFS,
  REGISTER_JOURNEY_STEPS,
  REGISTER_STEP_COUNT,
  RELATIONSHIP_OPTIONS,
  validateRegisterStep,
  type ParentRegisterInput,
} from "@/lib/parent-account";
import type { AgeBand } from "@/lib/types";

const AGE_BAND_OPTIONS: { value: AgeBand; label: string }[] = [
  { value: "2-4", label: "2 a 4 anos" },
  { value: "4-6", label: "4 a 6 anos" },
  { value: "6-9", label: "6 a 9 anos" },
  { value: "9-12", label: "9 a 12 anos" },
];

const STEP_META = REGISTER_JOURNEY_STEPS;

export function ParentRegisterWizard({
  form,
  onPatch,
  onSubmit,
  busy,
  error,
  onErrorClear,
  onValidationError,
}: {
  form: ParentRegisterInput;
  onPatch: <K extends keyof ParentRegisterInput>(key: K, value: ParentRegisterInput[K]) => void;
  onSubmit: () => Promise<void>;
  busy: boolean;
  error: string;
  onErrorClear: () => void;
  onValidationError: (message: string) => void;
}) {
  const [step, setStep] = useState(0);
  const meta = STEP_META[step];
  const progress = ((step + 1) / REGISTER_STEP_COUNT) * 100;

  function patch<K extends keyof ParentRegisterInput>(key: K, value: ParentRegisterInput[K]) {
    onErrorClear();
    onPatch(key, value);
  }

  function advanceIfValid() {
    const validationError = validateRegisterStep(step, form);
    if (validationError) {
      onValidationError(validationError);
      return false;
    }
    onErrorClear();
    return true;
  }

  function goNext() {
    if (!advanceIfValid()) return;
    setStep((current) => Math.min(current + 1, REGISTER_STEP_COUNT - 1));
  }

  function goBack() {
    onErrorClear();
    setStep((current) => Math.max(current - 1, 0));
  }

  return (
    <div className="mt-5" role="tabpanel">
      <div aria-live="polite">
        <WizardStepHeader
          step={step}
          total={REGISTER_STEP_COUNT}
          progress={progress}
          title={meta.title}
          lead={meta.lead}
        />
      </div>

      <form
        className="mt-4 space-y-1"
        onSubmit={(event) => {
          event.preventDefault();
          if (step < REGISTER_STEP_COUNT - 1) {
            goNext();
            return;
          }
          if (!advanceIfValid()) return;
          void onSubmit();
        }}
      >
        {step === 0 ? (
          <StepContact form={form} patch={patch} />
        ) : null}
        {step === 1 ? <StepIdentity form={form} patch={patch} /> : null}
        {step === 2 ? <StepChildren form={form} patch={patch} /> : null}
        {step === 3 ? <StepSecurity form={form} patch={patch} /> : null}
        {step === 4 ? <StepReview form={form} patch={patch} /> : null}

        {error ? (
          <p className="mt-3 font-bold text-coral" role="alert">
            {error}
          </p>
        ) : null}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
          <button
            type="button"
            className="rounded-full border-2 border-ink/15 bg-white px-5 py-3 font-extrabold text-ink disabled:opacity-40"
            onClick={goBack}
            disabled={step === 0 || busy}
          >
            Voltar
          </button>
          {step < REGISTER_STEP_COUNT - 1 ? (
            <button type="submit" className="btn-primary sm:min-w-[10rem]" disabled={busy}>
              Continuar
            </button>
          ) : (
            <button type="submit" className="btn-primary sm:min-w-[10rem]" disabled={busy}>
              {busy ? "Criando conta…" : "Criar conta"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

function WizardStepHeader({
  step,
  total,
  progress,
  title,
  lead,
}: {
  step: number;
  total: number;
  progress: number;
  title: string;
  lead: string;
}) {
  return (
    <header>
      <p className="text-xs font-extrabold uppercase tracking-wide text-muted">
        Etapa {step + 1} de {total}
      </p>
      <h2 className="display mt-1 text-2xl text-ink">{title}</h2>
      <p className="mt-1 text-sm text-muted">{lead}</p>
      <div
        className="mt-4 h-2.5 overflow-hidden rounded-full bg-paper"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
        aria-label={`Progresso do cadastro: etapa ${step + 1} de ${total}`}
      >
        <div
          className="h-full rounded-full bg-mint transition-[width] duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      <ol className="mt-3 flex flex-wrap gap-1.5" aria-hidden>
        {STEP_META.map((item, index) => (
          <li
            key={item.id}
            className={`wizard-step-label px-1 ${index === step ? "is-current" : ""}`}
          >
            {item.title}
          </li>
        ))}
      </ol>
    </header>
  );
}

function StepContact({
  form,
  patch,
}: {
  form: ParentRegisterInput;
  patch: <K extends keyof ParentRegisterInput>(key: K, value: ParentRegisterInput[K]) => void;
}) {
  return (
    <fieldset className="space-y-1 border-0 p-0">
      <legend className="sr-only">Contato do responsável</legend>
      <label className="field-label" htmlFor="reg-name">
        Nome completo
      </label>
      <input
        id="reg-name"
        name="fullName"
        autoComplete="name"
        value={form.fullName}
        onChange={(event) => patch("fullName", event.target.value)}
        className="field-input mt-1"
        required
      />
      <label className="field-label" htmlFor="reg-email">
        E-mail
      </label>
      <input
        id="reg-email"
        name="email"
        type="email"
        autoComplete="email"
        value={form.email}
        onChange={(event) => patch("email", event.target.value)}
        className="field-input mt-1"
        required
      />
      <label className="field-label" htmlFor="reg-phone">
        Celular (com DDD)
      </label>
      <input
        id="reg-phone"
        name="phone"
        type="tel"
        autoComplete="tel"
        placeholder="(11) 99999-9999"
        value={form.phone}
        onChange={(event) => patch("phone", event.target.value)}
        className="field-input mt-1"
        required
      />
    </fieldset>
  );
}

function StepIdentity({
  form,
  patch,
}: {
  form: ParentRegisterInput;
  patch: <K extends keyof ParentRegisterInput>(key: K, value: ParentRegisterInput[K]) => void;
}) {
  return (
    <fieldset className="space-y-1 border-0 p-0">
      <legend className="sr-only">Identidade e localização</legend>
      <label className="field-label" htmlFor="reg-cpf">
        CPF
      </label>
      <input
        id="reg-cpf"
        name="cpf"
        inputMode="numeric"
        autoComplete="off"
        placeholder="000.000.000-00"
        value={form.cpf}
        onChange={(event) => patch("cpf", event.target.value)}
        className="field-input mt-1"
        required
      />
      <label className="field-label" htmlFor="reg-birth">
        Data de nascimento
      </label>
      <input
        id="reg-birth"
        name="birthDate"
        type="date"
        autoComplete="bday"
        value={form.birthDate}
        onChange={(event) => patch("birthDate", event.target.value)}
        className="field-input mt-1"
        required
      />
      <p className="field-hint">Só maiores de 18 anos podem criar a conta.</p>
      <div className="grid gap-1 sm:grid-cols-[1fr_5rem]">
        <div>
          <label className="field-label" htmlFor="reg-city">
            Cidade
          </label>
          <input
            id="reg-city"
            name="city"
            autoComplete="address-level2"
            value={form.city}
            onChange={(event) => patch("city", event.target.value)}
            className="field-input mt-1"
            required
          />
        </div>
        <div>
          <label className="field-label" htmlFor="reg-state">
            UF
          </label>
          <select
            id="reg-state"
            name="state"
            value={form.state}
            onChange={(event) => patch("state", event.target.value)}
            className="field-input mt-1"
            required
          >
            {BRAZIL_UFS.map((uf) => (
              <option key={uf} value={uf}>
                {uf}
              </option>
            ))}
          </select>
        </div>
      </div>
    </fieldset>
  );
}

function StepChildren({
  form,
  patch,
}: {
  form: ParentRegisterInput;
  patch: <K extends keyof ParentRegisterInput>(key: K, value: ParentRegisterInput[K]) => void;
}) {
  return (
    <fieldset className="space-y-1 border-0 p-0">
      <legend className="sr-only">Perfil das crianças</legend>
      <label className="field-label" htmlFor="reg-relationship">
        Sua relação com a criança
      </label>
      <select
        id="reg-relationship"
        name="relationship"
        value={form.relationship}
        onChange={(event) => patch("relationship", event.target.value)}
        className="field-input mt-1"
        required
      >
        {RELATIONSHIP_OPTIONS.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      <label className="field-label" htmlFor="reg-children-count">
        Quantas crianças usam o app
      </label>
      <input
        id="reg-children-count"
        name="childrenCount"
        type="number"
        min={1}
        max={10}
        value={form.childrenCount}
        onChange={(event) => patch("childrenCount", Number(event.target.value))}
        className="field-input mt-1"
        required
      />
      <label className="field-label" htmlFor="reg-child-age">
        Faixa etária principal
      </label>
      <select
        id="reg-child-age"
        name="childAgeBand"
        value={form.childAgeBand}
        onChange={(event) => patch("childAgeBand", event.target.value as AgeBand)}
        className="field-input mt-1"
        required
      >
        {AGE_BAND_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </fieldset>
  );
}

function StepSecurity({
  form,
  patch,
}: {
  form: ParentRegisterInput;
  patch: <K extends keyof ParentRegisterInput>(key: K, value: ParentRegisterInput[K]) => void;
}) {
  return (
    <fieldset className="space-y-1 border-0 p-0">
      <legend className="sr-only">Senha e PIN</legend>
      <label className="field-label" htmlFor="reg-password">
        Senha da conta
      </label>
      <input
        id="reg-password"
        name="password"
        type="password"
        autoComplete="new-password"
        value={form.password}
        onChange={(event) => patch("password", event.target.value)}
        className="field-input mt-1"
        minLength={8}
        required
      />
      <p className="field-hint">Mínimo de 8 caracteres.</p>
      <label className="field-label" htmlFor="reg-password-confirm">
        Confirmar senha
      </label>
      <input
        id="reg-password-confirm"
        name="passwordConfirm"
        type="password"
        autoComplete="new-password"
        value={form.passwordConfirm}
        onChange={(event) => patch("passwordConfirm", event.target.value)}
        className="field-input mt-1"
        required
      />
      <label className="field-label" htmlFor="reg-pin">
        PIN de proteção (4 a 8 números)
      </label>
      <input
        id="reg-pin"
        name="pin"
        inputMode="numeric"
        autoComplete="off"
        value={form.pin}
        onChange={(event) => patch("pin", event.target.value)}
        className="field-input mt-1"
        required
      />
      <p className="field-hint">
        Use este PIN para entrar rápido e impedir que a criança abra a área dos pais neste aparelho.
      </p>
    </fieldset>
  );
}

function StepReview({
  form,
  patch,
}: {
  form: ParentRegisterInput;
  patch: <K extends keyof ParentRegisterInput>(key: K, value: ParentRegisterInput[K]) => void;
}) {
  const ageLabel =
    AGE_BAND_OPTIONS.find((opt) => opt.value === form.childAgeBand)?.label ?? form.childAgeBand;

  return (
    <div className="space-y-4">
      <dl className="space-y-2 rounded-2xl bg-paper p-4 text-sm">
        <div>
          <dt className="font-extrabold text-muted">Responsável</dt>
          <dd className="font-bold">{form.fullName || "—"}</dd>
          <dd className="text-muted">{form.email || "—"}</dd>
        </div>
        <div>
          <dt className="font-extrabold text-muted">Local</dt>
          <dd>
            {form.city || "—"}, {form.state}
          </dd>
        </div>
        <div>
          <dt className="font-extrabold text-muted">Crianças</dt>
          <dd>
            {form.relationship} · {form.childrenCount} criança(s) · faixa {ageLabel}
          </dd>
        </div>
      </dl>

      <label className="flex items-start gap-2 text-sm font-semibold leading-snug">
        <input
          type="checkbox"
          className="mt-1 h-5 w-5 shrink-0 rounded border-2 border-ink/20"
          checked={form.acceptTerms}
          onChange={(event) => patch("acceptTerms", event.target.checked)}
          required
        />
        <span>
          Li e aceito a{" "}
          <Link href="/privacidade" className="underline" target="_blank">
            política de privacidade
          </Link>{" "}
          e confirmo ser o responsável legal pela criança.
        </span>
      </label>
    </div>
  );
}