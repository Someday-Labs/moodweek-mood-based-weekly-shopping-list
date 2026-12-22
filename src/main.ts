import { FakeMealProvider } from "./fakeProvider";
import { setDayMood, swapDay } from "./plan";
import { DAYS, DEFAULT_SETTINGS, MOODS, type Day, type Mood, type Plan } from "./types";

// The one place the provider is chosen: swap in an LLM-backed MealProvider here.
const provider = new FakeMealProvider();

interface State {
  plan: Plan;
}

const state: State = { plan: {} };

const app = document.getElementById("app")!;

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function renderWeek(): string {
  return DAYS.map((day) => {
    const p = state.plan[day];
    const moods = MOODS.map(
      (m) =>
        `<button class="mood${p?.mood === m ? " active" : ""}" data-action="mood" data-day="${day}" data-mood="${m}" aria-pressed="${p?.mood === m}">${m}</button>`,
    ).join("");
    let card = `<p class="empty">Pick a mood to get a meal.</p>`;
    if (p) {
      card = p.meal
        ? `<div class="meal"><h3>${esc(p.meal.name)}</h3><p class="reason">${esc(p.reason)}</p>
           <button data-action="swap" data-day="${day}">Swap</button></div>`
        : `<p class="notice" role="alert">${esc(p.reason)}</p>`;
    }
    return `<section class="day"><h2>${day}</h2><div class="moods">${moods}</div>${card}</section>`;
  }).join("");
}

function render(): void {
  app.innerHTML = `<header><h1>MoodWeek</h1><p>Pick a mood for each day. Get a meal for each one.</p></header>
    <main><div class="week">${renderWeek()}</div></main>`;
}

app.addEventListener("click", async (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>("[data-action]");
  if (!el) return;
  const day = el.dataset.day as Day;
  if (el.dataset.action === "mood") {
    const mood = el.dataset.mood as Mood;
    const next = state.plan[day]?.mood === mood ? null : mood;
    state.plan = await setDayMood(state.plan, day, next, DEFAULT_SETTINGS, provider);
  } else if (el.dataset.action === "swap") {
    state.plan = await swapDay(state.plan, day, DEFAULT_SETTINGS, provider);
  }
  render();
});

render();
