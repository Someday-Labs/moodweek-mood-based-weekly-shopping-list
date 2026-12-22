import { MEAL_LIBRARY } from "./meals";
import { isAllowed, type MealProvider, type SuggestRequest } from "./provider";
import type { Meal, Mood, Suggestion } from "./types";

const REASONS: Record<Mood, string> = {
  cozy: "Warm and comforting for a day you want to slow down.",
  energized: "Fresh and balanced to match your get-up-and-go.",
  adventurous: "Bold flavours for a day you feel like trying something new.",
  calm: "Gentle and unfussy to keep a peaceful day peaceful.",
  celebratory: "A little special, because the day deserves it.",
};

/**
 * Offline stand-in for an LLM. Picks from a hand-written library using only
 * mood, diet settings and an exclusion list. No network, no keys.
 */
export class FakeMealProvider implements MealProvider {
  constructor(
    private readonly library: Meal[] = MEAL_LIBRARY,
    private readonly rng: () => number = Math.random,
  ) {}

  async suggest(req: SuggestRequest): Promise<Suggestion | null> {
    const candidates = this.library.filter(
      (m) => m.moods.includes(req.mood) && isAllowed(m, req.settings) && !req.excludeMealIds.includes(m.id),
    );
    if (candidates.length === 0) return null;
    const meal = candidates[Math.floor(this.rng() * candidates.length)];
    return { meal, reason: REASONS[req.mood] };
  }
}
