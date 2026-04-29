/**
 * Plagiarism detection — phrase-level web search via DuckDuckGo's CORS-enabled
 * Instant Answer API. Computes Dice (bigram) coefficient between candidate
 * phrases and any returned snippets to estimate originality.
 *
 * Ported and trimmed from the desktop Rectify, with no Electron-side proxy.
 */

export interface PlagiarismMatch {
  text: string;
  url: string;
  title: string;
  similarity: number;
}

export interface PhraseCheckResult {
  phrase: string;
  resultsFound: number;
  matched: boolean;
}

export interface PlagiarismResult {
  matches: PlagiarismMatch[];
  originalityScore: number;
  totalChecked: number;
  phrasesDetail: PhraseCheckResult[];
}

function extractSearchPhrases(text: string, maxPhrases = 8): string[] {
  const sentences = text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length >= 6 && s.length >= 30);

  if (sentences.length <= maxPhrases) return sentences;
  const step = Math.max(1, Math.floor(sentences.length / maxPhrases));
  const picked: string[] = [];
  for (let i = 0; i < sentences.length && picked.length < maxPhrases; i += step) {
    picked.push(sentences[i]);
  }
  return picked;
}

interface DuckResult {
  url: string;
  title: string;
  snippet: string;
}

interface DDGRelatedTopic {
  FirstURL?: string;
  Text?: string;
}

interface DDGResponse {
  AbstractText?: string;
  AbstractURL?: string;
  AbstractSource?: string;
  RelatedTopics?: DDGRelatedTopic[];
}

async function searchPhrase(phrase: string): Promise<DuckResult[]> {
  const query = `"${phrase.slice(0, 120)}"`;
  try {
    const res = await fetch(
      `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`,
    );
    if (!res.ok) return [];
    const data: DDGResponse = await res.json();
    const out: DuckResult[] = [];
    if (data.AbstractText && data.AbstractURL) {
      out.push({
        url: data.AbstractURL,
        title: data.AbstractSource || "Source",
        snippet: data.AbstractText,
      });
    }
    if (Array.isArray(data.RelatedTopics)) {
      for (const t of data.RelatedTopics.slice(0, 3)) {
        if (t.FirstURL && t.Text) {
          out.push({
            url: t.FirstURL,
            title: t.Text.slice(0, 80),
            snippet: t.Text,
          });
        }
      }
    }
    return out;
  } catch {
    return [];
  }
}

function computeSimilarity(a: string, b: string): number {
  const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s]/g, "");
  const bigrams = (s: string): Set<string> => {
    const words = normalize(s).split(/\s+/).filter(Boolean);
    const out = new Set<string>();
    for (let i = 0; i < words.length - 1; i++) {
      out.add(`${words[i]} ${words[i + 1]}`);
    }
    return out;
  };
  const A = bigrams(a);
  const B = bigrams(b);
  if (A.size === 0 || B.size === 0) return 0;
  let inter = 0;
  for (const bg of A) if (B.has(bg)) inter++;
  return (2 * inter) / (A.size + B.size);
}

export async function checkPlagiarism(
  text: string,
  onProgress?: (checked: number, total: number) => void,
): Promise<PlagiarismResult> {
  const phrases = extractSearchPhrases(text);
  const matches: PlagiarismMatch[] = [];
  const phrasesDetail: PhraseCheckResult[] = [];
  let checked = 0;

  if (phrases.length === 0) {
    return {
      matches: [],
      originalityScore: 100,
      totalChecked: 0,
      phrasesDetail: [],
    };
  }

  for (const phrase of phrases) {
    const results = await searchPhrase(phrase);
    let phraseMatched = false;

    for (const r of results) {
      const sim = computeSimilarity(phrase, r.snippet);
      if (sim > 0.25) {
        matches.push({
          text: phrase,
          url: r.url,
          title: r.title,
          similarity: Math.round(sim * 100),
        });
        phraseMatched = true;
      }
    }

    phrasesDetail.push({
      phrase,
      resultsFound: results.length,
      matched: phraseMatched,
    });

    checked++;
    onProgress?.(checked, phrases.length);
    if (checked < phrases.length) {
      await new Promise((r) => setTimeout(r, 280));
    }
  }

  // dedupe
  const seen = new Set<string>();
  const unique = matches.filter((m) => {
    const key = `${m.url}|${m.text.slice(0, 50)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  unique.sort((a, b) => b.similarity - a.similarity);

  // approximate originality: characters covered by matched phrases
  const matchedChars = new Set<number>();
  for (const m of unique) {
    const idx = text.indexOf(m.text);
    if (idx < 0) continue;
    for (let i = idx; i < idx + m.text.length; i++) matchedChars.add(i);
  }
  const originalityScore =
    text.length > 0
      ? Math.round(((text.length - matchedChars.size) / text.length) * 100)
      : 100;

  return {
    matches: unique,
    originalityScore,
    totalChecked: phrases.length,
    phrasesDetail,
  };
}
