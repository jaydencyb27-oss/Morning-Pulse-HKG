import { keywords, related, takeaway } from "./stories.js";

export const definitions = {
  "prime rate": "A reference rate a bank sets for pricing some loans. An individual loan may charge prime plus or minus a margin.",
  "prime rates": "Reference rates that individual banks set for pricing loans. Two lenders can choose different rates.",
  "base rate": "In Hong Kong, the HKMA uses this benchmark to set the cost of certain short-term funds it offers banks.",
  "basis points": "A basis point is 0.01 percentage points. A move from 5% to 5.125% is 12.5 basis points.",
  "pass-through": "The share of a change in costs or rates that reaches another price or rate.",
  "HIBOR": "Hong Kong Interbank Offered Rate. This benchmark reflects the cost of borrowing Hong Kong dollars between banks for a specified period.",
  "HKMA": "Hong Kong Monetary Authority. It manages Hong Kong’s monetary system and supervises banks.",
  "Federal Reserve": "The US central bank, often called the Fed. Its policy decisions influence borrowing costs.",
  "inflation": "How quickly the overall price level is rising. Slower inflation can still mean higher prices.",
  "tariffs": "Taxes on imported products. Importers may absorb the cost or pass some of it to buyers.",
  "IPO": "Initial public offering. The first sale of a company’s shares to the public.",
  "GDP": "Gross domestic product. The value of final goods and services produced in an economy over a period.",
  "year on year": "Compared with the same period one year earlier. This helps account for seasonal patterns.",
  "pilot lines": "Small production lines used to test how to manufacture a product consistently before scaling up.",
  "yield": "An investment’s income or expected return relative to its price. The precise calculation depends on the product.",
  "profit margin": "The portion of sales revenue left after the relevant costs are deducted.",
  "deficit": "The gap when spending exceeds revenue over a period.",
  "subsidy": "Financial support that lowers what a buyer pays or what a supplier spends.",
  "ceasefire": "An agreement or order to suspend fighting. Its length and scope depend on the terms.",
  "supply chain": "The firms, facilities and steps that turn inputs into a product and deliver it to customers.",
  "price elasticity": "How strongly demand responds to a change in price. A commuter with few alternatives may find switching difficult."
};
const keys = Object.keys(definitions).sort((a,b)=>b.length-a.length);
const terms = new RegExp("\\b(" + keys.join("|") + ")\\b","gi");
export function annotate(text) {
  return text.split(terms).map((part,i)=>{
    if (i%2===0) return {text:part};
    const key=keys.find(k=>k.toLowerCase()===part.toLowerCase());
    return {text:part,definition:definitions[key]};
  });
}

// These are background explanations, never claims about a specific publication.
const guides = [
  [/\b(hkma|hibor|prime rate|interest rates?|central bank|federal reserve|rate (cut|hike)s?)\b/i,
    "A policy rate affects what it costs banks to get money. Each lender then considers its own funding costs and competition when setting rates for customers.",
    "Which benchmark does the loan follow? A change to a bank’s prime rate and a change to HIBOR can affect borrowers at different times."],
  [/\b(bus|mtr|rail|fare|toll|transport)\b/i,
    "A fare announcement can describe an average across many routes. Individual journeys can see a different change because of rounding, distance or concessions.",
    "Look for the effective date and the exact fare for your route. Multiply the difference by the trips you actually take."],
  [/\b(inflation|consumer prices?|cpi)\b/i,
    "A price index follows a basket of purchases. A drop in the inflation rate can still leave the basket more expensive than last year.",
    "Compare the cost of food, transport and housing with the overall index. Which spending category explains most of the change?"],
  [/\b(trade|tariffs?|imports?|exports?)\b/i,
    "Importers typically pay tariffs at the border. Retailers, suppliers and buyers may each end up bearing some of the cost.",
    "Check the start date, exemptions and any change in orders. A proposed tariff can affect planning even before it takes effect."],
  [/\b(election|vote|legco|bill|parliament|lawmaker|ballot)\b/i,
    "A proposal, a vote and implementation are separate steps. A measure can pass one stage and still need approvals, funding or regulations.",
    "Who has the authority to act next, and when would the change take effect?"],
  [/\b(budget|tax|deficit|subsidy|spending)\b/i,
    "A one-off payment affects one budget period. A permanent programme requires funding in future years too.",
    "Check who qualifies, how the measure will be paid for and whether the published amount covers one year or several."],
  [/\b(stocks?|shares?|earnings|ipo|hang seng|profits?|revenue)\b/i,
    "Share prices reflect expectations. Even a growing company can see its price fall if the result disappoints investors.",
    "Compare sales growth with profit margin and cash flow. Check whether a one-off gain affected earnings."],
  [/\b(housing|flats?|property|rents?|mortgages?)\b/i,
    "The mix of flats sold can move the average price even if comparable homes have barely changed. Financing costs also affect affordability.",
    "Compare similar flats in the same neighbourhood and check how many transactions the figure represents."],
  [/\b(chip|chips|semiconductor|factory|manufacturing|production)\b/i,
    "A working prototype proves a design can succeed once. A manufacturer needs repeatable results at a cost customers will pay.",
    "Look for data on production volume, cost per unit and how many units meet the quality standard."],
  [/\b(oil|energy|gas|fuel|electricity)\b/i,
    "Energy purchases may be agreed months in advance. Contract terms can delay the pass-through from market prices to bills.",
    "Check whether the figure describes a wholesale price, the supplier’s own costs or the final amount customers pay."],
  [/\b(wages?|workforce|jobless|employment|jobs?)\b/i,
    "Employment counts people who have work. The unemployment rate also depends on how many people are actively looking for it.",
    "Compare changes in hiring, hours and pay. A headline job count can miss a shift to shorter working weeks."],
  [/\b(currency|yuan|yen|exchange rate|hong kong dollar)\b/i,
    "Exchange rates affect what imports and overseas travel cost. The rate a customer receives can also include a bank’s spread.",
    "Which currency is the price quoted in? Reversing the quote changes how you read a rise or fall."]
];

function simplify(text) {
  return text.replace(/\bin order to\b/gi,"to").replace(/\bprior to\b/gi,"before")
    .replace(/\bin the event that\b/gi,"if").replace(/\bat present\b/gi,"now")
    .replace(/\bdue to the fact that\b/gi,"because").replace(/\bcommenced\b/g,"started")
    .replace(/\bapproximately\b/g,"about").replace(/\bsubsequently\b/g,"later")
    .replace(/\butilise\b/g,"use").replace(/\bper cent\b/gi,"percent").trim();
}

function explainNumber(text) {
  // Use the reported unit. This calculation does not estimate individual loan payments.
  const points = text.match(/(?:^|\s)(\d{1,4}(?:\.\d{1,3})?)\s+(?:basis points?|bps)\b/i);
  if (points) {
    const amount=Number(points[1]);
    const percentagePoints=Number((amount/100).toFixed(5));
    return points[1] + (amount===1 ? " basis point is " : " basis points are ") +
      percentagePoints + (percentagePoints===1 ? " percentage point." : " percentage points.") +
      " For a rate starting at 5%, an increase of that size gives " +
      Number((5+percentagePoints).toFixed(5)) + "% and a cut gives " +
      Number((5-percentagePoints).toFixed(5)) + "%.";
  }
  const match = text.match(/\bfrom (\d+(?:\.\d+)?)\s*(?:%|percent) to (\d+(?:\.\d+)?)\s*(?:%|percent)/i);
  if (!match) return "";
  const change=Number((Number(match[2])-Number(match[1])).toFixed(5));
  if (!change) return "";
  return "Moving from " + match[1] + "% to " + match[2] + "% is " +
    (change>0 ? "an increase" : "a decrease") + " of " + Math.abs(change) +
    (Math.abs(change)===1 ? " percentage point." : " percentage points.");
}

const generic=new Set("rise rises fall falls higher lower cuts growth down prices markets shares bank banks rate rates interest million billion percent says increase increases".split(" "));
export function otherCoverage(item,pool) {
  const seen=new Set([item.source]);
  const specific=keywords(item.title).filter(word=>!generic.has(word));
  const matches=[];
  for(const x of related(item,pool,2)) {
    if(seen.has(x.source) || !keywords(x.title).some(t=>specific.includes(t))) continue;
    seen.add(x.source);
    matches.push(x);
    if(matches.length===3) break;
  }
  return matches;
}

export function briefFor(item, pool) {
  const guide=guides.find(([pattern])=>pattern.test(item.title)) ||
    guides.find(([pattern])=>pattern.test(item.summary));
  const first=takeaway(item);
  const reports=otherCoverage(item,pool);
  const text=first ? simplify(first) : "";
  return {
    number:explainNumber(item.summary || item.title),
    text, detail:first ? simplify(item.summary.slice(first.length).trim()) : "",
    background:guide?.[1] || "",
    watch:guide?.[2] || "",
    reports
  };
}

export function frontPage(items) {
  const selected=[];
  const sources=new Set();
  function pick(rule) {
    const next=items.find(x=>!selected.includes(x) && rule(x) && !related(x,selected,2).length);
    if (next) {
      selected.push(next);
      sources.add(next.source);
    }
  }
  pick(x=>x.tags.includes("Hong Kong") && x.summary);
  if (!selected.length) pick(()=>true);
  pick(x=>x.tags.includes("Global") && !sources.has(x.source));
  pick(x=>!sources.has(x.source));
  for(const item of items) {
    if(selected.length===3) break;
    if(!selected.includes(item) && !related(item,selected,2).length) selected.push(item);
  }
  return selected;
}

// Values come from the reader. Never infer a personal fare or a loan payment.
export function monthlyExample(kind,amount,change){
  if(!/^\d{1,10}(?:\.\d{1,3})?$/.test(amount) || !/^\d{1,4}(?:\.\d{1,3})?$/.test(change))return null;
  if(kind==="bus" && Number.isInteger(Number(amount)) && Number(amount)<=1000)
    return Number(amount)*Number(change);
  if(kind==="rates")return Number(amount)*Number(change)/10000/12;
  return null;
}

export function keyFigures(text){
  return text.split(/((?:HK\$|US\$|\$|£|€)\s?\d[\d,]*(?:\.\d+)?(?:\s(?:million|billion|trillion)\b)?|\b\d[\d,]*(?:\.\d+)?(?:%|\s(?:percent(?:age points?)?|basis points?|bps|million|billion|trillion)\b))/gi);
}
