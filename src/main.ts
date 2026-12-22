import { FakeMealProvider } from "./fakeProvider";
import { setDayMood, swapDay } from "./plan";
import { buildShoppingList, formatQuantity } from "./shopping";
import { DAYS, DEFAULT_SETTINGS, MOODS, type Day, type Mood, type Plan } from "./types";

// The one place the provider is chosen: swap in an LLM-backed MealProvider here.
const provider = new FakeMealProvider();

interface State {
  plan: Plan;
  /** Checked shopping items, by item key. Kept across plan changes. */
  checked: Record<string, true>;
}

const state: State = { plan: {}, checked: {} };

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

function renderList(): string {
  const groups = buildShoppingList(state.plan);
  if (groups.length === 0) return `<p class="empty">Your shopping list will appear here.</p>`;
  return groups
    .map(
      (g) => `<div class="aisle"><h3>${esc(g.aisle)}</h3><ul>${g.items
        .map(
          (it) => `<li><label class="${state.checked[it.key] ? "done" : ""}">
            <input type="checkbox" data-key="${esc(it.key)}"${state.checked[it.key] ? " checked" : ""}>
            <span class="qty">${esc(formatQuantity(it))}</span> ${esc(it.name)}</label></li>`,
        )
        .join("")}</ul></div>`,
    )
    .join("");
}

function render(): void {
  app.innerHTML = `<header><h1>MoodWeek</h1><p>Pick a mood for each day. Get a meal for each one.</p></header>
    <main><div class="week">${renderWeek()}</div>
    <section class="list"><h2>Shopping list</h2>${renderList()}</section></main>`;
}

app.addEventListener("change", (e) => {
  const input = e.target as HTMLInputElement;
  if (input.type !== "checkbox" || !input.dataset.key) return;
  if (input.checked) state.checked[input.dataset.key] = true;
  else delete state.checked[input.dataset.key];
  render();
});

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
