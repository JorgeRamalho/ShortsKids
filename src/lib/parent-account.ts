import type { AgeBand } from "./types";

export const BRAZIL_UFS = [
  "AC",
  "AL",
  "AP",
  "AM",
  "BA",
  "CE",
  "DF",
  "ES",
  "GO",
  "MA",
  "MT",
  "MS",
  "MG",
  "PA",
  "PB",
  "PR",
  "PE",
  "PI",
  "RJ",
  "RN",
  "RS",
  "RO",
  "RR",
  "SC",
  "SP",
  "SE",
  "TO",
] as const;

export const RELATIONSHIP_OPTIONS = [
  "Pai",
  "Mãe",
  "Avô ou avó",
  "Tio ou tia",
  "Tutor legal",
  "Outro responsável",
] as const;

export type RelationshipOption = (typeof RELATIONSHIP_OPTIONS)[number];

export interface ParentRegisterInput {
  fullName: string;
  email: string;
  phone: string;
  cpf: string;
  birthDate: string;
  city: string;
  state: string;
  relationship: string;
  childrenCount: number;
  childAgeBand: AgeBand;
  password: string;
  passwordConfirm: string;
  pin: string;
  acceptTerms: boolean;
}

export interface ParentLoginInput {
  email: string;
  password: string;
}

function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function isAdult(birthDateIso: string) {
  const birth = new Date(birthDateIso);
  if (Number.isNaN(birth.getTime())) return false;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age >= 18;
}

function validateCpf(cpf: string) {
  const digits = digitsOnly(cpf);
  if (digits.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(digits)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i += 1) sum += Number(digits[i]) * (10 - i);
  let check = (sum * 10) % 11;
  if (check === 10) check = 0;
  if (check !== Number(digits[9])) return false;

  sum = 0;
  for (let i = 0; i < 10; i += 1) sum += Number(digits[i]) * (11 - i);
  check = (sum * 10) % 11;
  if (check === 10) check = 0;
  return check === Number(digits[10]);
}

export const REGISTER_JOURNEY_STEPS = [
  {
    id: "contato",
    title: "Seus dados",
    lead: "Como podemos falar com você?",
  },
  {
    id: "identidade",
    title: "Identidade",
    lead: "Confirme quem é o responsável legal.",
  },
  {
    id: "crianca",
    title: "As crianças",
    lead: "Personalizamos a curadoria pela idade.",
  },
  {
    id: "seguranca",
    title: "Proteção",
    lead: "Senha da conta e PIN para bloquear esta área.",
  },
  {
    id: "revisao",
    title: "Revisão",
    lead: "Confira e finalize o cadastro.",
  },
] as const;

export const REGISTER_STEP_COUNT = REGISTER_JOURNEY_STEPS.length;

export function validateRegisterStep(step: number, input: ParentRegisterInput): string | null {
  switch (step) {
    case 0: {
      const name = input.fullName.trim();
      if (name.length < 3) return "Informe o nome completo do responsável.";
      const email = normalizeEmail(input.email);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "E-mail inválido.";
      const phone = digitsOnly(input.phone);
      if (phone.length < 10 || phone.length > 11) return "Informe um celular com DDD.";
      return null;
    }
    case 1: {
      if (!validateCpf(input.cpf)) return "CPF inválido.";
      if (!isAdult(input.birthDate)) return "O cadastro é só para maiores de 18 anos.";
      if (!input.city.trim()) return "Informe a cidade.";
      if (!BRAZIL_UFS.includes(input.state as (typeof BRAZIL_UFS)[number])) {
        return "Escolha o estado (UF).";
      }
      return null;
    }
    case 2: {
      if (!RELATIONSHIP_OPTIONS.includes(input.relationship as RelationshipOption)) {
        return "Escolha sua relação com a criança.";
      }
      if (!Number.isFinite(input.childrenCount) || input.childrenCount < 1 || input.childrenCount > 10) {
        return "Quantidade de crianças deve ser entre 1 e 10.";
      }
      return null;
    }
    case 3: {
      if (!input.password || input.password.length < 8) {
        return "A senha precisa ter pelo menos 8 caracteres.";
      }
      if (input.password !== input.passwordConfirm) return "As senhas não coincidem.";
      if (!/^\d{4,8}$/.test(input.pin)) {
        return "O PIN de proteção precisa ter de 4 a 8 números.";
      }
      return null;
    }
    case 4: {
      if (!input.acceptTerms) {
        return "É necessário aceitar os termos e a política de privacidade.";
      }
      return null;
    }
    default:
      return null;
  }
}

export function validateParentRegister(input: ParentRegisterInput): string | null {
  for (let step = 0; step < REGISTER_STEP_COUNT; step += 1) {
    const err = validateRegisterStep(step, input);
    if (err) return err;
  }
  return null;
}

export function validateParentLogin(input: ParentLoginInput): string | null {
  const email = normalizeEmail(input.email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "E-mail inválido.";
  if (!input.password) return "Informe a senha.";
  return null;
}

export function maskCpfLastDigits(cpfDigits: string) {
  const d = digitsOnly(cpfDigits);
  if (d.length < 4) return "****";
  return `***.***.***-${d.slice(-2)}`;
}