import { wordFor, words } from "./daily.js";
import { catalog } from "./learning.js";
import { validLink, categories } from "./stories.js";
import { validTopics } from "./follow.js";
import { dayNumber } from "./time.js";

export const STORAGE = "morning-pulse.hk.v1";
export const NEWS_CACHE = STORAGE + ".briefing";
export const emptyPriorities = () => Array.from({ length: 3 }, () => ({ text:"", done:false }));
export const initial = () => ({
  version:1, topics:[], day:0, priorities:emptyPriorities(), draft:"", ideas:[], saved:[], deck:[],
  game:null, task:"", full:false, quiz:{ right:0, total:0, streak:0, best:0 }
});
export function collect(state, id, day) {
  if (state.deck.some(item => item.id === id)) {
    return { ...state, deck:state.deck.map(c => c.id === id ? { ...c, seen:day } : c) };
  }
  return { ...state, deck:[{ id, seen:day, due:day, level:0, reviews:0, hits:0 }, ...state.deck] };
}

export function roll(state, day) {
  if (state.day === day) return collect(state, wordFor(day).id, day);
  const first = state.day && state.day < day ? Math.max(day-words.length+1, state.day+1) : day;
  let result = { ...state, day, priorities:emptyPriorities(), task:"", game:null };
  for (let n=first; n<=day; n++) result = collect(result, wordFor(n).id, n);
  return result;
}

export function grade(state, id, correct, multiple) {
  const deck = state.deck.map(c => {
    if (c.id !== id) return c;
    const level = correct ? Math.min(c.level + 1, 5) : 0;
    return { ...c, level, due: state.day + [0,1,3,7,14,30][level], reviews:c.reviews+1, hits:c.hits + Number(correct) };
  });
  const q = state.quiz;
  const streak = correct ? q.streak + 1 : 0;
  return { ...state, deck, quiz: multiple ? { total:q.total+1, right:q.right+Number(correct), streak, best:Math.max(q.best,streak) } : q };
}
export const queue = (state, filter) => state.deck.filter(card =>
  filter === "week" ? card.seen >= state.day - 6 : filter === "due" ? card.due <= state.day : true
).sort((a,b) => a.due-b.due || a.level-b.level || b.seen-a.seen);

function check(condition) {
  if (!condition) throw Error("This file is damaged or has an unsupported backup format.");
}
const str = (value, max) => typeof value === "string" && value.length <= max;
const int = (value, max = 10000000) => Number.isSafeInteger(value) && value >= 0 && value <= max;
const bool = value => typeof value === "boolean";
const array = (list, max) => Array.isArray(list) && list.length <= max;
const unique = list => new Set(list).size === list.length;
export function validStory(a) {
  return a && bool(a.syndicated) && str(a.url, 5000) && str(a.source, 40) && validLink(a.url, a.source, a.syndicated) &&
    str(a.title,500) && a.title.trim() && str(a.summary, 800) && str(a.date,40) && Number.isFinite(Date.parse(a.date)) &&
    array(a.tags,5) && a.tags.every(tag => categories.slice(1,-1).includes(tag));
}
export function restore(text, day = dayNumber()) {
  const s = JSON.parse(text);
  check(s && s.version === 1 && int(s.day, day+1) && s.day > 0 && str(s.draft, 8000) && bool(s.full) && str(s.task,150));
  check(array(s.priorities,3) && s.priorities.length === 3 && s.priorities.every(p => str(p.text,200) && bool(p.done)));
  check(array(s.ideas,5000) && s.ideas.every(n => str(n.id,80) && int(n.at, 8640000000000000) && str(n.text,8000) &&
    n.text.trim() && bool(n.structured) && array(n.checked,3) && n.checked.length === 3 && n.checked.every(bool) && str(n.feedback,20000)));
  check(array(s.saved,5000) && s.saved.every(a => validStory(a) && str(a.notes,12000)));
  check(array(s.deck,500) && s.deck.every(c => str(c.id,10) && Object.hasOwn(catalog,c.id) && int(c.seen,day+1) &&
    int(c.due,day+32) && int(c.level,5) && int(c.reviews) && int(c.hits,c.reviews)));
  check(unique(s.deck.map(c=>c.id)) && unique(s.ideas.map(n=>n.id)) && unique(s.saved.map(a=>a.url)));
  if(s.topics===undefined)s.topics=[];
  check(validTopics(s.topics,validStory));
  const q = s.quiz;
  check(q && int(q.total) && int(q.right,q.total) && int(q.best,q.right) && int(q.streak,q.best));
  check(s.game === null || (int(s.game.start,8640000000000000) && (s.game.answer === null || str(s.game.answer,100))));
  return roll(s,day);
}
