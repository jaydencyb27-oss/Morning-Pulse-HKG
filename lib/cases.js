// Dated reading exercises based on the linked English reports. Never added to live results.
const article=(id,time,title,summary,tags)=>{
  const d=id.split("-")[1];
  return {title,summary,tags,source:"RTHK English",url:"https://news.rthk.hk/rthk/en/component/k2/"+id+".htm",
    date:d.slice(0,4)+"-"+d.slice(4,6)+"-"+d.slice(6)+"T"+time+":00+08:00",syndicated:false};
};
const rates=article("1881052-20261210","17:12","Why did banks raise rates by only half as much?",
  "Three banks raised their prime rates by 12.5 basis points, half the HKMA’s increase. HSBC and Bank of China (Hong Kong) announced rates of 5.125%, and Standard Chartered announced 5.375%.",["Hong Kong","Finance"]);
const bus=article("1881271-20261212","14:58","Bus fares rise in January. What changes on your route?",
  "KMB, Citybus and New Lantao Bus will raise fares on 3 January. The increases range from 7.3% to 9% across operators, with individual routes varying.",["Hong Kong","Politics"]);
const chips=article("1881163-20261211","14:06","Can Hong Kong turn lab designs into mass-produced chips?",
  "Two new pilot lines give researchers and companies a place to test chip manufacturing equipment and materials before they commit to large production runs.",["Hong Kong","Business"]);
const fed=article("1880953-20261210","06:43","The US Federal Reserve raised its target range to 4%–4.25%.",
  "US policymakers voted unanimously to raise rates by a quarter of a percentage point, citing persistent inflation. Their projections pointed to further increases in 2027.",["Global","Finance","Politics"]);
const base=article("1881002-20261210","11:19","The HKMA raised its base rate to 4.5%.","Hong Kong’s monetary authority followed the US rate increase. It said local lenders would also weigh their own funding costs.",["Hong Kong","Finance"]);
const approval=article("1880748-20261208","16:16","The government approved smaller increases than operators requested.","KMB applied for a 16% increase and received 7.3%. Long Win’s application was rejected.",["Hong Kong","Politics"]);
const costs=article("1880861-20261209","13:06","Officials cited higher fuel costs and driver wages.","Transport officials said they weighed household budgets against the cost of maintaining services.",["Hong Kong","Politics"]);
export const editions={
 [rates.url]:{
   calculator:"rates",
   bars:[["HKMA",25],["Three banks",12.5]],
   heading:"Why the gap?",
   background:"Each bank sets its own prime rate. What it pays for deposits and other funding matters too. Here, half the HKMA’s increase reached prime rates. Economists call that partial pass-through.",
   watch:"For mortgages, the reference rate matters. A prime-linked loan can respond differently from one tied to HIBOR. The reset date and any rate cap also affect the timing and size of the change.",
   reference:"https://www.hkma.gov.hk/eng/news-and-media/press-releases/2026/12/20261210-3/",
   history:[fed,base,{...rates,title:"The three banks announced smaller increases of 12.5 basis points."}]
 },
 [bus.url]:{
   calculator:"bus",
   heading:"Why fares differ",
   background:"The government weighed rising fuel and wage costs against what passengers could afford. It approved smaller increases for some commuter routes. KMB had asked for 16% and got 7.3% overall.",
   watch:"Check the posted fare for your own route. An extra HK$0.50 per trip would add HK$22 over 22 return commutes. That is a worked example.",
   history:[approval,costs,{...bus,title:"The transport secretary explained the January fare changes."}]
 },
 [chips.url]:{heading:"Why use a pilot line?",background:"Making a working chip once is a research milestone. A factory has to repeat the process thousands of times. A pilot line lets engineers spot defects before a costly factory expansion."},
 [fed.url]:{heading:"How this reaches Hong Kong",background:"Hong Kong’s currency link to the US dollar connects the two interest rate systems. The HKMA adjusts a benchmark, and banks decide how much of the change to pass on to their customers.",watch:"A projection is an expectation. The next inflation and jobs figures could change the Federal Reserve’s decision."}
};
export const caseStudies=[rates,bus,chips,fed];

// Each entry links a claim to the publication that supports it. Dates are as printed.
const fedStatement="https://www.federalreserve.gov/newsevents/pressreleases/monetary20261209a.htm";
Object.assign(editions[rates.url],{
  takeaway:"The HKMA raised its benchmark by 0.25 percentage points. Three banks passed on half that increase to their prime rates. Your loan agreement determines how much reaches you.",
  example:"If the full bank increase applied to a constant HK$1 million balance, extra interest would be HK$1,250 a year, or about HK$104 a month. Actual repayments also depend on how quickly you pay down the loan.",
  sources:[
    ["Federal Reserve","9 Dec 2026",fedStatement,"The US central bank raised its target range to 4%–4.25%. That set the US side of the story in motion."],
    ["HKMA","10 Dec 2026",editions[rates.url].reference,"The Base Rate rose to 4.5% under a preset formula. It helps set the price banks pay for short-term funds from the HKMA."],
    ["RTHK English","10 Dec 2026",rates.url,"HSBC and Bank of China (Hong Kong) announced prime rates of 5.125%. Standard Chartered announced 5.375%. All three increased by the same amount."],
    ["SCMP","10 Dec 2026","https://www.scmp.com/business/banking-finance/article/3377497/hong-kong-follows-us-federal-reserve-second-base-rate-increase-year","This was the first increase in local banks’ prime rates since 2023. The distinction matters because US rate moves do not always show up in local loan prices."]
  ]
});
Object.assign(editions[bus.url],{
  takeaway:"Bus fares go up on 3 January 2027. The 7.3% to 9% figures are averages. Your route could change by a different amount, and Long Win’s application was rejected.",
  example:"Imagine your fare rises from HK$8 to HK$8.50. Two trips a day for 22 workdays cost an extra HK$22 a month, before discounts.",
  watch:"Compare the old and new fare for the exact section you travel. Include any transfer discounts before comparing the bus with the MTR.",
  sources:[
    ["HK Government","8 Dec 2026","https://www.info.gov.hk/gia/general/202612/08/P2026120800385.htm","The approved average rises were 7.3% for KMB, 8.5% for New Lantao Bus and 9% for Citybus’s urban and New Territories franchise. KMB had requested 16%."],
    ["SCMP","8 Dec 2026","https://www.scmp.com/news/hong-kong/transport/article/3377275/hong-kong-bus-fares-increase-9-cent-2027-fuel-costs-surge","Fuel became more expensive, raising the cost of running buses even when the number of journeys stayed the same."],
    ["RTHK English","12 Dec 2026",bus.url,"The transport secretary also pointed to driver pay and limited growth in passenger numbers. With few extra riders, operators have less new ticket income to cover higher costs."]
  ]
});
Object.assign(editions[chips.url],{
  takeaway:"Two pilot lines have opened in Hong Kong. They give chip designers a place to find manufacturing problems before spending money on a full factory.",
  example:"Engineers call the share of usable chips the yield. If 90 of 100 chips work, yield is 90%. At the same production cost, raising yield means each working chip costs less. These numbers are illustrative.",
  watch:"Look for companies reporting repeat orders, higher yields or a move to commercial production. Opening a facility alone tells us little about demand.",
  sources:[
    ["Policy Address","17 Sep 2025","https://gia.info.gov.hk/general/202509/17/P2025091700279_511123_1_1758088549423.pdf#page=8","The government set a goal of commissioning two pilot lines in 2026. That gives a concrete target to check against the launch."],
    ["SCMP","11 Dec 2026","https://www.scmp.com/news/hong-kong/hong-kong-economy/article/3377699/hong-kong-plants-seed-global-chip-race-first-pilot-production-lines","The launch is part of Hong Kong’s effort to build a local microelectronics industry. Pilot production is an early step in that process."],
    ["RTHK English","11 Dec 2026",chips.url,"Teams can test equipment and materials on the lines. A design that works in a lab may need changes before a manufacturer can produce it reliably."]
  ]
});
Object.assign(editions[fed.url],{
  takeaway:"The Fed made borrowing more expensive to cool inflation. Officials expect rates could rise again in 2027, but only the December increase has been decided.",
  example:"A business considering a new shop compares its expected profit with the interest it would pay on a loan. Higher interest can make it postpone the opening. When many firms do this, spending slows and prices may rise more slowly.",
  sources:[
    ["Federal Reserve","9 Dec 2026",fedStatement,"The committee raised the target for overnight lending between banks by 0.25 percentage points. The new range is 4%–4.25%."],
    ["Associated Press","9 Dec 2026","https://apnews.com/article/0fc218e17a32a2ec3a4d9d17aee0137b","The vote was unanimous despite political pressure to keep borrowing costs down. Agreement on this decision does not guarantee agreement on the next one."],
    ["Reuters","9 Dec 2026","https://www.reuters.com/business/fed-poised-unveil-rate-hike-updated-policymaker-projections-2026-12-09/","Officials’ projections pointed to more tightening in 2027. Tightening means making credit more expensive to slow spending."],
    ["RTHK English","10 Dec 2026",fed.url,"Persistent inflation was a key reason for raising rates. The aim is to slow the pace of price increases, so prices could still be rising even if the policy works."],
    ["HKMA","10 Dec 2026",editions[rates.url].reference,"Hong Kong’s Base Rate moved to 4.5%. A borrower still needs to check the benchmark their bank uses."]
  ]
});
