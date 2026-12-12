import { keywords } from "./stories.js";
import { briefFor } from "./briefing.js";
import { stamp } from "./time.js";

export const features=[
  {
    key:"nvidia",followLabel:"Nvidia and Jensen Huang",topic:"Technology", title:"Why Jensen Huang’s Nvidia faced two different accounting questions",
    intro:"Nvidia filed its delayed quarterly report without revising past financial results. It also disclosed weaknesses in how it checks those results. Both statements can be true.",
    stakes:"Investors use Nvidia’s sales to judge how much companies are spending on AI infrastructure. They also need to know how reliably the company records those sales. A delay made it harder to separate those questions.",
    steps:[
      ["4 Dec 2026","Nvidia flags a delay","In a notice to the US securities regulator, Nvidia said investors could no longer rely on its earlier assessment of how well its financial checks worked.","Nvidia · SEC notice","https://www.sec.gov/Archives/edgar/data/1045810/000104581026000095/q3fy27nt10-q.htm"],
      ["9 Dec 2026","The quarterly report arrives","The filing covers the quarter ending 25 October. In Part I, Item 4, management discusses the weaknesses and how it plans to address them.","Nvidia · Form 10-Q","https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm"],
      ["10 Dec 2026","One concern eases","Reuters reported that Nvidia left previously issued figures intact. Analysts still had questions about governance and the company’s internal review involving CEO Jensen Huang. A review by itself establishes no wrongdoing.","Reuters","https://www.reuters.com/business/nvidia-filing-calms-investor-fears-over-restatement-worries-linger-2026-12-10/"]
    ],
    term:"Material weakness",lesson:"Imagine a shop where one person can issue refunds and approve them. Every refund so far could be legitimate. The missing second check still creates a risk that a serious error could go undetected. A restatement is a separate step where a company corrects figures it already published.",
    watch:"Read the controls section of the next filing. Does management say it installed a new check, or that the check has been tested and shown to work?",
    question:"Does a material weakness prove last quarter’s revenue was wrong?",answer:"No. It describes the risk of overlooking a significant error. Evidence of an actual error would be a separate finding."
  },{
    key:"sudan",followLabel:"Sudan",topic:"World affairs",title:"Why a unanimous UN vote on Sudan left a major dispute unresolved",
    intro:"All 15 Security Council members agreed to extend existing sanctions for two months. They could agree on keeping the rules in place, but proposals to strengthen them stalled.",
    stakes:"The war has forced millions of people from their homes. For displaced families, the practical questions are whether aid reaches them and whether they can return safely. A diplomatic vote alone cannot answer either.",
    steps:[
      ["April 2023","Fighting erupts","War broke out between the Sudanese Armed Forces and the Rapid Support Forces. UNHCR tracks people displaced within Sudan and those who crossed borders.","UNHCR · displacement data","https://data.unhcr.org/en/situations/sudansituation"],
      ["8 Oct 2026","A deadline is set","Resolution 2830 kept existing measures in force until 11 December. The panel of experts had a separate mandate running to 11 January 2027.","UN Security Council","https://main.un.org/securitycouncil/en/content/sres28302026"],
      ["11 Dec 2026","A short extension wins support","Reuters reported that the US dropped stronger proposals amid expectations of a Russian veto. The council then unanimously approved the shorter renewal.","Reuters","https://www.reuters.com/world/china/us-lashes-out-russia-sudan-despite-apparent-alignment-uae-un-bid-2026-12-11/"]
    ],
    term:"Veto power",lesson:"Any of the council’s five permanent members can block a substantive resolution by voting against it. Even the expectation of a veto can change the draft before anyone casts a vote.",
    watch:"Compare the wording of the next resolution with the current one. Look separately at humanitarian reports on access to food, shelter and health care.",
    question:"Can a unanimous vote hide deep disagreement?",answer:"Yes. The vote records agreement on the final text. It leaves out stronger proposals that negotiators dropped."
  },{
    key:"rates",followLabel:"US and Hong Kong rates",topic:"Economy",title:"How a US rate decision made its way to Hong Kong mortgages",
    intro:"The Fed raised its policy range by a quarter of a percentage point. Three Hong Kong banks raised prime rates by half that amount.",
    stakes:"A mortgage contract can refer to a bank’s prime rate or to HIBOR, a measure of what banks charge one another for Hong Kong dollars. The benchmark, reset date and any cap determine when a borrower feels the change.",
    steps:[
      ["9 Dec 2026","The Fed moves","US policymakers raised their target range for overnight lending between banks to 4%–4.25%.","Federal Reserve","https://www.federalreserve.gov/newsevents/pressreleases/monetary20261209a.htm"],
      ["10 Dec 2026","Hong Kong’s benchmark follows","Under its formula, the HKMA raised the Base Rate to 4.5%. This rate helps set the cost of short-term funds for banks.","HKMA","https://www.hkma.gov.hk/eng/news-and-media/press-releases/2026/12/20261210-3/"],
      ["10 Dec 2026","Lenders choose a smaller increase","HSBC, Bank of China (Hong Kong) and Standard Chartered raised their prime rates by 12.5 basis points each.","RTHK English","https://news.rthk.hk/rthk/en/component/k2/1881052-20261210.htm"]
    ],
    term:"Pass-through",lesson:"One basis point equals 0.01 percentage points. Here, banks moved 12.5 points for a 25-point move in the benchmark. Dividing 12.5 by 25 gives 50% pass-through for this particular change.",
    watch:"Check which rate your bank quotes in its next notice. A change to the prime rate may matter even on a HIBOR loan if the contract uses prime to set a cap.",
    question:"If the benchmark rises by 20 basis points and prime rises by five, what percentage passed through?",answer:"25%. Divide five by 20. The change in prime itself was 0.05 percentage points."
  },{
    key:"artemis",followLabel:"Artemis",topic:"Space",title:"What Artemis II proved by flying past the Moon",
    intro:"Four astronauts travelled around the Moon and returned to Earth. The mission put the Orion spacecraft through a crewed deep-space journey before a future landing attempt.",
    stakes:"A lunar mission has several problems to solve. Keeping a crew alive far from Earth, reaching the surface and getting back into space each need different equipment. This flight tested the first part and the return journey.",
    steps:[
      ["1 Apr 2026","Four astronauts leave Earth","NASA’s Space Launch System sent Orion into space with Reid Wiseman, Victor Glover, Christina Koch and Canadian astronaut Jeremy Hansen aboard.","NASA · mission overview","https://www.nasa.gov/mission/artemis-ii/"],
      ["6 Apr 2026","Earth slips below the lunar horizon","The crew photographed a crescent Earth disappearing behind the Moon. Open the Canadian Space Agency image to see the view from Orion.","Canadian Space Agency · photo","https://www.asc-csa.gc.ca/eng/multimedia/search/image/19877"],
      ["10 Apr 2026","Orion returns","The crew splashed down in the Pacific off San Diego. NASA’s log follows the return through re-entry and parachute deployment.","NASA · flight log","https://www.nasa.gov/blogs/missions/2026/04/10/artemis-ii-flight-day-10-re-entry-live-updates/"]
    ],
    term:"Lunar flyby",lesson:"A spacecraft can curve around the Moon under gravity and head back toward Earth. To stay in lunar orbit, it would need to change its speed enough for the Moon to keep it there. Landing requires another controlled descent.",
    watch:"When you see the next mission announcement, check which capability it aims to demonstrate. A flight test, an orbital rendezvous and a surface landing answer different engineering questions.",
    question:"Does passing behind the Moon mean a spacecraft entered lunar orbit?",answer:"No. A flyby can take the craft behind the Moon once and then carry it away again."
  }
];

// Prefer broad coverage. A match is a reading suggestion, never evidence of agreement.
const generic=new Set("markets after rises rise fall falls rate rates interest prices shares stocks banks bank higher lower million billion latest attack attacks deal talks trade war amid next move near hits high low".split(" "));
export function worldEvents(items) {
  const rows=items.filter(x=>x.tags.includes("Global")).map(x=>({x,keys:keywords(x.title)}));
  const groups=rows.map(({x,keys})=>{
    const matches=rows.filter(row=>{
      const common=row.keys.filter(t=>keys.includes(t));
      return row.x===x || (common.length>=2 && common.some(t=>!generic.has(t)));
    }).map(row=>row.x).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
    return {matches,count:new Set(matches.map(m=>m.source)).size};
  }).filter(g=>g.count>=2).sort((a,b)=>b.count-a.count||Date.parse(b.matches[0].date)-Date.parse(a.matches[0].date));
  const used=new Set(),out=[];
  for(const {matches} of groups) {
    if(matches.some(x=>used.has(x.url))) continue;
    const seen=new Set();
    const selected=matches.filter(x=>{
      if(seen.has(x.source)) return false;
      seen.add(x.source); return true;
    }).slice(0,5);
    for(const x of matches) used.add(x.url);
    const lead=selected[0],brief=briefFor(lead,[]);
    out.push({topic:"Related reports",title:lead.title,intro:brief.text,stakes:brief.background,watch:brief.watch,
      live:true,steps:selected.reverse().map(x=>[stamp(x.date),x.title,briefFor(x,[]).text,x.source,x.url])});
    if(out.length===6) break;
  }
  return out;
}
