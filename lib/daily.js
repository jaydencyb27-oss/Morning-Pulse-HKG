import { hash } from "./time.js";

import { practiceWords } from "./vocabulary.js";

export const words = practiceWords;
export const legacyWords = [
  ["Liquidity","lih-KWID-ih-tee","How easily an asset can be sold for cash without a big change in price.","The fund kept cash on hand to improve its liquidity."],
  ["Resilience","rih-ZIL-yuhns","The ability to recover after a shock.","Diverse suppliers improved the retailer’s resilience."],
  ["Trade-off","TRAYD-off","A compromise that gives up one benefit to gain another.","A flat near the MTR offered a trade-off between space and convenience."],
  ["Incentive","in-SEN-tiv","A reward or cost that influences a decision.","The discount created an incentive to travel off-peak."],
  ["Volatility","vol-uh-TIL-ih-tee","The degree to which a value swings over time.","Large daily price swings signalled higher volatility."],
  ["Subsidy","SUB-sih-dee","Financial support that reduces a cost or encourages an activity.","A transport subsidy lowered monthly commuting costs."],
  ["Constraint","kuhn-STRAYNT","A limit on the choices available.","Land supply is a constraint on new construction."],
  ["Elasticity","ee-la-STIS-ih-tee","How strongly one quantity responds to a percentage change in another.","Low price elasticity meant sales barely fell when fares rose."],
  ["Solvency","SOL-vuhn-see","The ability to meet long-term financial obligations.","Auditors examined whether the debt threatened solvency."],
  ["Precedent","PRES-ih-duhnt","An earlier decision that guides similar cases.","The court’s ruling set a precedent for future claims."],
  ["Arbitrage","AR-bih-trahzh","Buying and selling the same asset in different markets to capture a price gap.","Fees erased the apparent arbitrage opportunity."],
  ["Mandate","MAN-dayt","Authority given to carry out a particular task.","The committee’s mandate covers public transport fares."],
  ["Deficit","DEF-ih-sit","The amount by which spending exceeds income over a period.","Lower tax receipts widened the annual deficit."],
  ["Marginal","MAR-jih-nuhl","Relating to the effect of one additional unit.","The marginal cost of one extra passenger was small."],
  ["Hedge","hej","A position taken to offset a particular risk.","The airline used a contract as a hedge against rising fuel costs."],
  ["Consensus","kuhn-SEN-suhs","Broad agreement within a group.","The panel reached a consensus on the timetable."],
  ["Nominal","NOM-ih-nuhl","Measured in current money before adjusting for inflation.","Nominal pay rose even as purchasing power fell."],
  ["Catalyst","KAT-uh-list","Something that triggers or accelerates change.","The new station became a catalyst for redevelopment."],
  ["Incidence","IN-sih-duhns","In tax policy, the distribution of who ultimately bears a cost.","Tax incidence depends on how easily buyers and sellers can switch."],
  ["Yield","yeeld","Income from an investment expressed as a share of its price.","With rent unchanged, a lower flat price increased the rental yield."],
  ["Externality","ek-stur-NAL-ih-tee","A cost or benefit that affects someone outside a transaction.","Construction noise is a negative externality for neighbours."],
  ["Divergence","dye-VUR-juhns","A widening difference between two measures or trends.","The divergence between rents and wages drew attention."],
  ["Provisional","pruh-VIZH-uh-nuhl","Subject to revision when more information arrives.","The provisional figures excluded late returns."],
  ["Diversification","dye-vur-sih-fih-KAY-shuhn","Spreading exposure across different sources of risk.","The firm sought diversification by serving several industries."],
  ["Empirical","em-PEER-ih-kuhl","Based on observations or measurements.","The survey provided empirical evidence of longer journeys."],
  ["Benchmark","BENCH-mark","A reference point used to compare performance.","The analyst used the local index as a benchmark."],
  ["Procurement","pruh-KYOOR-muhnt","The process of selecting and buying goods or services.","The city opened procurement for electric buses."],
  ["Feasibility","fee-zuh-BIL-ih-tee","How practical a proposal is with the resources available.","Engineers tested the feasibility of a new ferry route."]
].map(([term, sound, meaning, example], i) => ({ id: "w" + i, term, sound, meaning, example, kind: "Word" }));

const nasa = "https://science.nasa.gov/";
const money = "https://www.hkma.gov.hk/eng/key-functions/money/";
const facts = [
  ["A long spin","Venus takes longer to rotate once on its axis than to travel once around the Sun.", nasa+"venus/venus-facts/"],
  ["A harbour milestone","The Star Ferry Company became a public company in May 1898.","https://www.starferry.com.hk/en/theCompany"],
  ["Ten hours to spare","Jupiter completes a rotation in roughly 9.9 Earth hours, the shortest day of any planet in our solar system.",nasa+"jupiter/jupiter-facts/"],
  ["Hong Kong’s dollar","Hong Kong introduced its current exchange rate link to the US dollar on 17 October 1983.",money+"linked-exchange-rate-system/"],
  ["A familiar face","The Moon turns once for every trip around Earth. This is why the same side always faces us.",nasa+"moon/tidal-locking/"],
  ["A pocket of polymer","Hong Kong’s government introduced a polymer version of the ten-dollar note in 2007.",money+"hong-kong-currency/"],
  ["Two tiny moons","Mars has two small moons. Phobos makes about three orbits a day, while Deimos takes around 30 hours for one.",nasa+"mars/moons/facts/"],
  ["A narrow band","Hong Kong’s currency board maintains a band of HK$7.75 to HK$7.85 per US dollar.",money+"linked-exchange-rate-system/"],
  ["An icy halo","Saturn’s rings consist mostly of pieces of ice mixed with rock and dust.",nasa+"saturn/facts/"],
  ["A shared job","Three commercial banks issue Hong Kong banknotes. The government issues the ten-dollar notes.",money+"hong-kong-currency/"],
  ["A distant neighbour","The Moon’s average distance from Earth is about 384,400 kilometres.",nasa+"moon/facts/"],
  ["Too hot for lead","A thick atmosphere makes Venus hotter than Mercury, even though Mercury is closer to the Sun.",nasa+"venus/venus-facts/"],
  ["A Martian minute","A day on Mars lasts about 24.6 Earth hours. Scientists call that day a sol.",nasa+"mars/facts/"]
];
export const wordFor = day => words[(day + 4) % words.length];
export function factFor(day) {
  const [term, meaning, url] = facts[(day * 7 + 2) % facts.length];
  return { term, meaning, url, source: url.includes("hkma") ? "HKMA" : url.includes("ferry") ? "Star Ferry" : "NASA" };
}
export function taskFor(day, w) {
  const indoor = [
    ["Map a new exit","Spend 5 minutes finding a sheltered exit on the station map for your usual MTR stop."],
    ["Rediscover the harbour","Take 10 minutes indoors to find a historic photograph of Victoria Harbour and compare it with today."],
    ["Check your Octopus","Take 5 minutes to review recent transport spending and identify your most frequent route."],
    ["Plan a rainy route","Sketch a 10-minute covered walk through your nearest MTR-linked shopping centre."],
    ["Read local history","Spend 12 minutes reading about the origins of your neighbourhood’s English street names."]
  ];
  const outdoor = [
    ["Find a pocket park","Walk to a nearby sitting-out area and spend 10 minutes noticing the trees."],
    ["Look up","Take a 12-minute walk on a familiar street and spot three architectural details."],
    ["Walk one stop","Try walking to the next nearby bus stop. Turn back after 7 minutes."],
    ["Follow the signs","Spend 10 minutes photographing three interesting shop signs on your street."],
    ["Explore a side street","Walk a new route near your MTR stop for 15 minutes and mark a place to revisit."]
  ];
  const inside = !w || w.temperature == null || !w.code || w.temperature >= 32 || w.temperature <= 12 ||
    w.wet || w.warnings?.length !== 0 || !w.forecastText;
  const [title, body] = (inside ? indoor : outdoor)[day % 5];
  return { title, body, location: inside ? "Indoors" : "Outdoors" };
}

export function puzzle(day) {
  const n = 2 + hash(day) % 8;
  const x = n * 100;
  const variants = [
    ["A shop cuts HK$" + x + " by 20%, then adds 20% to the new price. What do you pay?", [96*n, x, 80*n], "Multiply by 0.8, then by 1.2. The final price is 96% of the original."],
    ["A train arrives every " + n + " minutes. You catch the first one at noon. How many minutes until the sixth?", [5*n, 6*n, 4*n], "There are five gaps from the first train to the sixth."],
    ["Which number comes next? " + [n,2*n+1,4*n+3,8*n+7].join(", ") + ", …", [16*n+15, 16*n+14, 16*n+16], "Double each term and add one."],
    ["You split a HK$" + (30*n) + " lunch bill equally among three people after a 10% fee. How much each?", [11*n,10*n,12*n], "Add 10% to the bill, then divide the total by three."],
    ["A café sells " + n + " drinks every 4 minutes. At this rate, how many in 12 minutes?", [3*n,4*n,2*n], "Twelve minutes contains three groups of four minutes."],
    ["A price drops from HK$" + 100*n + " to HK$" + 75*n + ". What percentage was the discount?", ["25%","33%","20%"], "The reduction is one quarter of the original price."]
  ];
  const [question, options, explanation] = variants[day % variants.length];
  return { question, options: options.map(String), explanation };
}
