import { C_QUESTIONS } from './programs-c';
import { CPP_QUESTIONS } from './programs-cpp';
import { JAVA_QUESTIONS } from './programs-java';
import { EXTRA_FOR_C, type CodePack } from './extra-for-c';
import { EXTRA_FOR_CPP } from './extra-for-cpp';
import { EXTRA_FOR_JAVA } from './extra-for-java';
import { EXTRA_QUESTIONS } from './programs-extra';

export type Lang = 'C' | 'C++' | 'Java';
export type Runner = (input: string) => string;

export const LANGUAGE_ORDER: Lang[] = ['C', 'C++', 'Java'];

export interface LangVariant {
  buggyCode: string;
  fixedCode: string;
  faultyLines: number[];
}

export interface DebugProgram {
  id: string;
  number: number;
  title: string;
  /** Primary authored language (all programs have variants in C, C++ and Java) */
  lang: Lang;
  topic: string;
  /** Which Capgemini round / year the problem was reported in */
  askedIn: string;
  difficulty: 'Easy' | 'Medium';
  problem: string;
  /** Function signature or input format shown in the statement */
  signature: string;
  /** Notes / edge rules, like the real debugging round statement */
  notes: string[];
  constraints: string[];
  sampleInput: string;
  sampleOutput: string;
  /** Buggy/fixed code for every supported language, with fault locations */
  variants: Record<Lang, LangVariant>;
  /** In-browser logic mirror of the BUGGY code (offline fallback) */
  run: Runner;
  /** tests[0] is the visible sample; the rest are hidden / edge tests */
  tests: { input: string; expected: string }[];
  /** Practice nudge before the full explanation */
  hint: string;
  explanation: string;
}

export interface RawProgram {
  id: string;
  title: string;
  lang: Lang;
  topic: string;
  askedIn: string;
  difficulty: 'Easy' | 'Medium';
  problem: string;
  signature: string;
  notes: string[];
  constraints: string[];
  sampleInput: string;
  sampleOutput: string;
  buggyCode: string;
  fixedCode: string;
  run: Runner;
  tests: { input: string; expected: string }[];
  faultyMarkers: string[];
  hint: string;
  explanation: string;
}

function makeVariant(id: string, pack: CodePack): LangVariant {
  const lines = pack.buggyCode.split('\n');
  const faultyLines = pack.faultyMarkers.map((marker) => {
    const idx = lines.findIndex((line) => line.includes(marker));
    if (idx < 0) throw new Error(`Debug question ${id}: faulty marker not found: ${marker}`);
    return idx + 1;
  });
  return { buggyCode: pack.buggyCode, fixedCode: pack.fixedCode, faultyLines };
}

function finalize(raw: RawProgram[]): DebugProgram[] {
  return raw.map((p, i) => {
    const primary: CodePack = {
      buggyCode: p.buggyCode,
      fixedCode: p.fixedCode,
      faultyMarkers: p.faultyMarkers,
    };
    let packs: Record<Lang, CodePack>;
    if (p.lang === 'C') {
      const extra = EXTRA_FOR_C[p.id];
      if (!extra) throw new Error(`Debug question ${p.id}: missing C++/Java variants`);
      packs = { C: primary, 'C++': extra['C++'], Java: extra.Java };
    } else if (p.lang === 'C++') {
      const extra = EXTRA_FOR_CPP[p.id];
      if (!extra) throw new Error(`Debug question ${p.id}: missing C/Java variants`);
      packs = { C: extra.C, 'C++': primary, Java: extra.Java };
    } else {
      const extra = EXTRA_FOR_JAVA[p.id];
      if (!extra) throw new Error(`Debug question ${p.id}: missing C/C++ variants`);
      packs = { C: extra.C, 'C++': extra['C++'], Java: primary };
    }
    const variants: Record<Lang, LangVariant> = {
      C: makeVariant(p.id, packs.C),
      'C++': makeVariant(p.id, packs['C++']),
      Java: makeVariant(p.id, packs.Java),
    };
    return {
      id: p.id,
      number: i + 1,
      title: p.title,
      lang: p.lang,
      topic: p.topic,
      askedIn: p.askedIn,
      difficulty: p.difficulty,
      problem: p.problem,
      signature: p.signature,
      notes: p.notes,
      constraints: p.constraints,
      sampleInput: p.sampleInput,
      sampleOutput: p.sampleOutput,
      variants,
      run: p.run,
      tests: p.tests,
      hint: p.hint,
      explanation: p.explanation,
    };
  });
}

export const PROGRAMS: DebugProgram[] = [
  ...finalize([...C_QUESTIONS, ...CPP_QUESTIONS, ...JAVA_QUESTIONS]),
  ...EXTRA_QUESTIONS,
];

export function programsByLang(lang: Lang): DebugProgram[] {
  return PROGRAMS.filter((p) => p.variants[lang] !== undefined);
}

export function randomProgram(): DebugProgram {
  return PROGRAMS[Math.floor(Math.random() * PROGRAMS.length)];
}
