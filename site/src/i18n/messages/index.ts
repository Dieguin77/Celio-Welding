import type { Locale } from "../config";
import en from "./en";
import nl from "./nl";
import pt from "./pt-BR";

/** Mesma forma do pt-BR, com todos os textos como `string` (en e nl têm de a cumprir). */
type Widen<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? Widen<U>[]
    : T extends object
      ? { [K in keyof T]: Widen<T[K]> }
      : T;

export type Messages = Widen<typeof pt>;

export const messages: Record<Locale, Messages> = { "pt-BR": pt, en, nl };

export const getMessages = (lang: Locale): Messages => messages[lang];
