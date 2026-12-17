/* DONATEWISE — charity database.
 * Every rating below links to its source. Ratings were reviewed in December 2026.
 * Never add a rating that cannot be linked to the evaluator's own page.
 */
(function () {
  "use strict";
  const P = window.DW_PHOTOS || {};
  const ph = (k) => (P[k] && P[k].length ? P[k] : (P.hero || []));

  // Shared builders (data, not text — every result string is written per charity)
  const CN = (ein, score, stars, fy) => ({
    kind: "independent", status: "rated", abbr: "CN", source: "Charity Navigator",
    short: "Charity Navigator: " + score + " · " + stars,
    scope: "Accountability & finance, and other beacons, based on the U.S. entity's IRS Form 990 data (EIN " + ein + ").",
    result: score + " overall score — " + stars + ". This rates the U.S. entity's finances, governance and transparency, not its impact per dollar.",
    date: "Based on FY" + fy + " data; checked December 2026 (Charity Navigator does not display a rating date).",
    url: "https://www.charitynavigator.org/ein/" + ein.replace("-", ""), urlLabel: "Open Charity Navigator profile"
  });
  const CW = (slug, grade, prog, cost, issued) => ({
    kind: "independent", status: "rated", abbr: "CW", source: "CharityWatch",
    short: "CharityWatch: " + grade + (prog ? " · Top-Rated" : ""),
    scope: "In-depth analysis of audited financial statements: share of spending on programs and cost to raise $100.",
    result: "Grade " + grade + (prog ? " (Top-Rated). Program percentage " + prog + "; cost to raise $100: " + cost + "." : "."),
    date: "Rating issued " + issued + ".",
    url: "https://www.charitywatch.org/charities/" + slug, urlLabel: "Open CharityWatch rating"
  });
  const CANDID = (ein) => ({
    kind: "independent", status: "listed", abbr: "GS", source: "Candid (GuideStar)",
    short: "Candid: public nonprofit profile",
    scope: "Public profile of the U.S. entity: tax filings (Form 990), mission, programs and leadership as reported to Candid.",
    result: "Profile available. The Candid Seal of Transparency level is visible only after signing in to Candid, so DONATEWISE does not state it.",
    date: "Profile confirmed live December 2026.",
    url: "https://www.guidestar.org/profile/" + ein, urlLabel: "Open Candid profile"
  });
  const GIVEWELL_TOP = (slug, program, since) => ({
    kind: "independent", status: "recommended", abbr: "GW", source: "GiveWell",
    short: "GiveWell Top Charity" + (program ? " (" + program + ")" : ""),
    scope: "Cost-effectiveness, strength of evidence, transparency and room for more funding" + (program ? " of the " + program + " program" : "") + ". GiveWell publishes its full cost-effectiveness analyses.",
    result: "Listed on GiveWell's Top Charities page" + (since ? " (recommended since " + since + ")" : "") + ". GiveWell Top Charities are those it believes deliver among the most good per dollar it has found.",
    date: "Top Charities list current as reviewed December 2026 — confirm on GiveWell.",
    url: "https://www.givewell.org/charities/" + slug, urlLabel: "Open GiveWell review"
  });

  window.DW_DATA = {
    meta: { reviewed: "December 2026" },
    hero: ph("hero"),

    categories: [
      { id: "animals", name: "Animal Welfare", blurb: "Farm animals, wildlife and companion animals", image: ph("cat_animals")[0],
        subs: [ { id: "farm", name: "Farm animals" }, { id: "wildlife", name: "Wildlife" }, { id: "companion", name: "Stray & companion animals" }, { id: "advocacy", name: "Corporate & policy change" } ] },
      { id: "health", name: "People & Health", blurb: "Proven, low-cost global health programs", image: ph("cat_health")[0],
        subs: [ { id: "malaria", name: "Malaria prevention" }, { id: "nutrition", name: "Child nutrition" }, { id: "child", name: "Child survival" }, { id: "eyehealth", name: "Eye health" } ] },
      { id: "environment", name: "Environment & Nature", blurb: "Rainforests, biodiversity and sustainable farming", image: ph("cat_environment")[0],
        subs: [ { id: "forests", name: "Rainforest protection" }, { id: "biodiversity", name: "Endangered species & habitats" }, { id: "farming", name: "Sustainable farming" }, { id: "communities", name: "Forest communities" } ] },
      { id: "humanitarian", name: "Humanitarian Aid", blurb: "Emergency relief, medical care and refugees", image: ph("cat_humanitarian")[0],
        subs: [ { id: "refugees", name: "Refugees & displaced people" }, { id: "emergencies", name: "Emergency response" }, { id: "medical", name: "Medical care in crises" }, { id: "education", name: "Education & livelihoods" } ] }
    ],

    // Tags that legitimately connect causes (used to suggest a cross-cause "Also consider")
    bridges: {
      animals: { tags: ["biodiversity"], reason: "protecting habitats is one of the most direct ways to help wild animals" },
      environment: { tags: ["wildlife"], reason: "it campaigns against wildlife exploitation, linking nature protection with animal welfare" },
      health: { tags: ["medical"], reason: "it delivers medical care where health systems have broken down" },
      humanitarian: { tags: ["child"], reason: "it protects children's lives in low-income regions, backed by strong independent evidence" }
    },

    evaluators: [
      { name: "GiveWell", url: "https://www.givewell.org/charities/top-charities", desc: "In-depth research on the cost-effectiveness of global health and poverty charities; publishes a short list of Top Charities." },
      { name: "Animal Charity Evaluators", url: "https://animalcharityevaluators.org/", desc: "Evaluates animal charities on impact, room for more funding and organizational health; announces Recommended Charities each year." },
      { name: "Charity Navigator", url: "https://www.charitynavigator.org/", desc: "Rates U.S.-registered nonprofits on accountability & finance and other beacons, using IRS Form 990 data." },
      { name: "CharityWatch", url: "https://www.charitywatch.org/", desc: "Grades charities A+ to F after analysing audited financial statements, including program spending and fundraising cost." },
      { name: "BBB Wise Giving Alliance", url: "https://give.org/", desc: "Assesses charities against 20 Standards for Charity Accountability covering governance, finances and fundraising." },
      { name: "Candid (GuideStar)", url: "https://www.guidestar.org/", desc: "Public database of U.S. nonprofit profiles, tax filings and voluntary transparency disclosures." }
    ],

    charities: [
      /* ---------------------------------------------------------------- ANIMALS */
      {
        id: "thl", name: "The Humane League", short: "The Humane League", category: "animals",
        tags: ["farm", "advocacy"],
        tagline: "Ending the abuse of animals raised for food through corporate and policy campaigns.",
        about: [
          "The Humane League (THL) is an international nonprofit working to end the abuse of animals raised for food. Rather than caring for individual animals, it focuses on changing the systems that affect billions of them — mainly by persuading major food companies to adopt higher welfare standards and then holding them to those promises.",
          "THL is best known for its corporate cage-free campaigns for egg-laying hens and its broiler chicken welfare campaigns. It also founded and leads the Open Wing Alliance, a global coalition of animal protection groups that coordinate campaigns for chickens across many countries."
        ],
        founded: "2005", hq: "United States (also active in the UK, Mexico and Japan)", legal: "U.S. 501(c)(3) nonprofit, EIN 04-3817491",
        mission: "To end the abuse of animals raised for food.",
        activities: [
          "Corporate campaigns asking food companies, retailers and restaurants to commit to cage-free eggs and better chicken welfare standards.",
          "Tracking whether companies actually deliver on their commitments and publicly holding laggards accountable.",
          "Leading the Open Wing Alliance, which trains and funds partner groups to run campaigns for chickens worldwide.",
          "Legislative and policy work for stronger farm animal protection laws.",
          "Mobilising volunteers through online action networks."
        ],
        coverage: "Headquartered in the United States with teams in the UK, Mexico and Japan; through the Open Wing Alliance its campaigns reach companies and partner groups on every inhabited continent.",
        coverageShort: "Global campaigns",
        beneficiaries: "Farmed animals — especially egg-laying hens and broiler chickens, who are the most numerous land animals farmed for food.",
        donationUse: "Donations fund campaign staff, research, corporate outreach, legal and policy work, grants to Open Wing Alliance partners in other countries, and the monitoring of corporate commitments. THL does not run sanctuaries — its model is to change standards that affect very large numbers of animals at once.",
        transparency: "THL publishes its reports, audited financial statements (2018–2025) and IRS Form 990 tax filings on its reports page, plus an annual report describing campaign results.",
        verificationSummary: "THL is one of Animal Charity Evaluators' Recommended Charities (2026 list) and holds a Four-Star Charity Navigator rating for its U.S. entity. No CharityWatch or BBB Wise Giving Alliance report was found.",
        evidenceScore: 3, evidenceLabel: "Animal Charity Evaluators Recommended Charity (2026)",
        website: "https://thehumaneleague.org/",
        donate: "https://takeaction.thehumaneleague.org/a/donate",
        images: ph("thl"),
        verifications: [
          { kind: "independent", status: "recommended", abbr: "ACE", source: "Animal Charity Evaluators",
            short: "ACE Recommended Charity (2026)",
            scope: "Impact of programs, room for more funding, cost-effectiveness and organizational health.",
            result: "Kept on ACE's list of Recommended Charities in its 2026 recommendations (based on ACE's 2025 review of THL). ACE highlighted THL's corporate accountability work: holding 131 companies accountable in 2025.",
            date: "Recommendations announced 10 November 2026; underlying review published 2025.",
            url: "https://animalcharityevaluators.org/charity-review/the-humane-league/", urlLabel: "Open ACE review" },
          CN("04-3817491", "95%", "Four-Star Charity", "2025"),
          CANDID("04-3817491"),
          { kind: "self", abbr: "AR", source: "THL Annual Report 2025", short: "Self-published annual report",
            scope: "THL's own account of its campaigns, victories and finances for 2025.",
            result: "Narrative report published by the organization; claims are not independently verified.",
            date: "2025 report.", url: "https://act.thehumaneleague.org/annual-report-2025/", urlLabel: "Open annual report" },
          { kind: "self", abbr: "FS", source: "Audited financial statements", short: "Audited statements 2018–2025 published",
            scope: "Financial statements reviewed by an independent auditor, plus IRS Form 990 filings.",
            result: "Audited statements for 2018 through 2025 are published on THL's reports page.", audited: "Yes — published by THL",
            date: "Latest: 2025.", url: "https://thehumaneleague.org/reports", urlLabel: "Open reports page" }
        ],
        reports: [
          { title: "Annual Report 2025", note: "Self-published · campaign results and finances", url: "https://act.thehumaneleague.org/annual-report-2025/" },
          { title: "Reports, audited financials & tax filings", note: "Audited statements 2018–2025 and Form 990s", url: "https://thehumaneleague.org/reports" }
        ],
        impact: {
          mode: "perDollar", perDollar: 2, unit: "hen spared from cages", unitPlural: "hens spared from cages",
          verb: "illustrative advocacy estimate, based on THL's published cage-free campaign figure",
          caveat: "Advocacy estimate, not a count of rescued animals or a guaranteed result. THL estimates that for every $1 spent on its corporate cage-free campaigns, about two hens were spared from cages. The calculation assumes your gift performs like that past campaign average; it depends on companies honouring their commitments.",
          source: "THL, “Fifty cents to spare a hen” (Nov 2025)", sourceUrl: "https://thehumaneleague.org/article/fifty-cents-to-spare-a-hen"
        }
      },
      {
        id: "fourpaws", name: "FOUR PAWS", short: "FOUR PAWS", category: "animals",
        tags: ["wildlife", "companion", "farm"],
        tagline: "Rescuing animals in distress and running sanctuaries for bears, big cats and orangutans.",
        about: [
          "FOUR PAWS (VIER PFOTEN) is a global animal welfare organization founded in Vienna, Austria. It combines hands-on rescue with long-term campaigning: it removes animals from cruel situations such as bear bile farms, roadside zoos and war zones, and gives them lifelong care in its own sanctuaries.",
          "Alongside rescue, FOUR PAWS runs stray animal programs that neuter, vaccinate and treat dogs and cats, responds to disasters affecting animals, and campaigns for better welfare for farm animals and against the trade in wild animals and pets."
        ],
        founded: "1988, Vienna", hq: "Vienna, Austria (U.S. affiliate: Four Paws International Inc.)", legal: "International foundation; U.S. 501(c)(3) affiliate EIN 27-4352918",
        mission: "To build a world where humans treat animals with respect, empathy and understanding.",
        activities: [
          "Rescuing bears, big cats, orangutans and other wild animals kept in inappropriate conditions and caring for them in FOUR PAWS sanctuaries.",
          "Stray animal care: neutering, vaccination and medical treatment for dogs and cats.",
          "Emergency missions to evacuate animals from zoos and shelters in conflict and disaster zones.",
          "Campaigns for farm animal welfare, including better standards in supply chains.",
          "Advocacy against the illegal pet trade and wildlife exploitation."
        ],
        coverage: "Offices in many countries across Europe, Africa, Asia, the Americas and Oceania, with sanctuaries in several countries (for example bear sanctuaries in Europe and Vietnam, a big cat sanctuary in South Africa and orangutan care in Indonesia).",
        coverageShort: "International · sanctuaries on 3 continents",
        beneficiaries: "Individual rescued wild animals, stray dogs and cats, animals in disaster and conflict areas, and farm animals affected by policy and supply-chain changes.",
        donationUse: "Donations fund animal rescues, the daily care and veterinary treatment of animals in sanctuaries, stray animal clinics, emergency missions and campaign work. FOUR PAWS reports its income and spending by area in its annual report.",
        transparency: "FOUR PAWS publishes an international annual report each year. It states that its balance sheet is audited annually by an external certified accountant under the Austrian Commercial Code; a separate audited-statements document was not found on its websites.",
        verificationSummary: "The U.S. affiliate holds a Three-Star Charity Navigator rating. FOUR PAWS is not among Animal Charity Evaluators' 2026 Recommended Charities, and no CharityWatch or BBB Wise Giving Alliance report was found.",
        evidenceScore: 1, evidenceLabel: "Charity Navigator Three-Star (U.S. affiliate)",
        website: "https://www.four-paws.org/",
        donate: "https://www.four-paws.org/get-involved/donate",
        images: ph("fourpaws"),
        verifications: [
          CN("27-4352918", "85%", "Three-Star Charity", "2025"),
          CANDID("27-4352918"),
          { kind: "self", abbr: "AR", source: "FOUR PAWS International Annual Report", short: "Self-published annual report",
            scope: "Activities, rescues and finances of FOUR PAWS International.",
            result: "Narrative and financial overview published by the organization; claims are not independently verified.",
            audited: "FOUR PAWS states its balance sheet is audited annually by an external certified accountant (Austrian Commercial Code).",
            date: "Latest report published July 2025; page updated May 2026.", url: "https://www.four-paws.org/about-us/annual-report", urlLabel: "Open annual reports" }
        ],
        reports: [
          { title: "Annual reports (International)", note: "Self-published · activities and finances", url: "https://www.four-paws.org/about-us/annual-report" },
          { title: "Latest annual report (PDF)", note: "FOUR PAWS International · 2025 publication", url: "https://media.4-paws.org/2/1/6/c/216ce6b6c576e9cd0b03da1f4cbbc03848b4a534/2025-07-24_annual-report_INT.pdf" }
        ],
        impact: {
          mode: "activities",
          intro: "FOUR PAWS does not publish a cost-per-outcome figure, so DONATEWISE does not estimate one. General donations are pooled to fund:",
          items: ["Food, shelter and veterinary care for rescued animals in sanctuaries", "Neutering, vaccination and treatment of stray dogs and cats", "Emergency rescue missions in disaster and conflict zones", "Campaigns for farm animals and against wildlife exploitation"],
          caveat: "No numerical impact estimate is shown because none is published. Check the annual report for how funds were spent."
        }
      },
      {
        id: "wap", name: "World Animal Protection", short: "World Animal Protection", category: "animals",
        tags: ["wildlife", "farm", "companion", "advocacy"],
        tagline: "Changing the systems that harm animals — from factory farms to wildlife tourism.",
        about: [
          "World Animal Protection is an international animal welfare organization headquartered in London. It was formed in 1981 as the World Society for the Protection of Animals (WSPA) and adopted its current name in 2014.",
          "Its approach is to move governments, financial institutions and companies away from practices that cause animal suffering at scale — for example factory farming, the use of wild animals in tourism entertainment, and the commercial wildlife trade."
        ],
        founded: "1981 (as WSPA)", hq: "London, UK (U.S. office in New York)", legal: "International charity; U.S. 501(c)(3) entity EIN 04-2718182",
        mission: "To end the suffering of animals by changing the systems that harm them.",
        activities: [
          "Campaigning to transform food systems away from factory farming and towards higher welfare.",
          "Moving travel companies away from wildlife entertainment such as elephant rides, and supporting elephant-friendly venues.",
          "Working to end the commercial wildlife trade, including the exotic pet trade.",
          "Helping communities protect animals during disasters.",
          "Engaging governments and international bodies on animal welfare policy."
        ],
        coverage: "Offices in a number of countries across Europe, Africa, Asia, Latin America, North America and Oceania; campaigns target global companies and international policy.",
        coverageShort: "International",
        beneficiaries: "Farmed animals, wild animals used in tourism and trade, and animals affected by disasters.",
        donationUse: "Donations fund campaign teams, research, corporate and government engagement and disaster-response work. The U.S. entity raises funds for the international organization's programs.",
        transparency: "The U.S. entity publishes audited financial statements, IRS Form 990s and a year-end report on its annual reports page.",
        verificationSummary: "The U.S. entity holds a Four-Star Charity Navigator rating. CharityWatch lists it as not ratable (it treats the U.S. entity as a fundraising arm of the parent), and BBB Wise Giving Alliance reports one standard not met (board size). It is not among ACE's 2026 Recommended Charities.",
        evidenceScore: 1, evidenceLabel: "Charity Navigator Four-Star (U.S. entity)",
        website: "https://www.worldanimalprotection.org/",
        donate: "https://www.worldanimalprotection.org/support-us/donate/",
        images: ph("wap"),
        verifications: [
          CN("04-2718182", "93%", "Four-Star Charity", "2024"),
          { kind: "independent", status: "rated", abbr: "CW", source: "CharityWatch", short: "CharityWatch: Not ratable",
            scope: "Analysis of the U.S. entity's audited financial statements.",
            result: "Not ratable: CharityWatch classifies World Animal Protection (U.S.) as a fundraising arm of its international parent, so it does not assign a program percentage. It reports a cost of $22 to raise $100 (year ended 31 Dec 2024).",
            date: "Rating issued October 2025.", url: "https://www.charitywatch.org/charities/world-animal-protection", urlLabel: "Open CharityWatch page" },
          { kind: "independent", status: "rated", abbr: "BBB", source: "BBB Wise Giving Alliance", short: "BBB WGA: Standards not met (1)",
            scope: "The 20 Standards for Charity Accountability (governance, finances, fundraising, transparency).",
            result: "Did not meet one standard, which concerns board size: four voting board members against the standard's minimum of five.",
            date: "Report issued June 2025; valid until June 2027.", url: "https://give.org/charity-reviews/animal-protection/world-animal-protection-in-new-york-ny-9999-3415", urlLabel: "Open BBB report" },
          CANDID("04-2718182"),
          { kind: "self", abbr: "FS", source: "Annual reports & audited financials (U.S.)", short: "Audited statements 2025 published",
            scope: "Audited financial statements, IRS Form 990s and year-end report of the U.S. entity.",
            result: "2025 audited financial statements and Form 990s are published.", audited: "Yes — published by the organization",
            date: "Latest: 2025.", url: "https://www.worldanimalprotection.us/about-us/annual-reports-and-financials/", urlLabel: "Open financials page" }
        ],
        reports: [
          { title: "Annual reports & financials (U.S.)", note: "Audited statements, Form 990s, year-end reports", url: "https://www.worldanimalprotection.us/about-us/annual-reports-and-financials/" }
        ],
        impact: {
          mode: "activities",
          intro: "World Animal Protection does not publish a cost-per-outcome figure, so DONATEWISE does not estimate one. Donations are pooled to fund:",
          items: ["Campaigns moving food companies and governments away from factory farming", "Work to end wildlife entertainment and the commercial wildlife trade", "Disaster preparedness and response for animals", "Research and policy engagement"],
          caveat: "No numerical impact estimate is shown because none is published. See the year-end report for results."
        }
      },

      /* ---------------------------------------------------------------- HEALTH */
      {
        id: "amf", name: "Against Malaria Foundation", short: "AMF", category: "health",
        tags: ["malaria", "child"],
        tagline: "Funding long-lasting insecticidal bed nets to protect families from malaria.",
        about: [
          "The Against Malaria Foundation (AMF) funds long-lasting insecticidal nets (LLINs) that protect people from the mosquitoes that transmit malaria while they sleep. Malaria remains one of the leading causes of death for young children in sub-Saharan Africa.",
          "AMF works with distribution partners and health ministries, and is known for its emphasis on accountability: it tracks distributions household by household and carries out post-distribution monitoring to check that nets are present and in use. AMF states that 100% of public donations buy nets, because its running costs are covered separately."
        ],
        founded: "2004, United Kingdom", hq: "London, UK (registered in several countries)", legal: "UK registered charity; U.S. 501(c)(3) entity EIN 20-3069841",
        mission: "To help protect people from malaria by funding long-lasting insecticidal nets — and to show, with data, that they are distributed and used.",
        activities: [
          "Funding long-lasting insecticidal nets for large-scale distribution campaigns.",
          "Partnering with ministries of health and distribution organizations that deliver the nets.",
          "Collecting household-level distribution data.",
          "Post-distribution monitoring to check net presence, use and condition over time.",
          "Publishing detailed information on every distribution online."
        ],
        coverage: "Primarily countries in sub-Saharan Africa with a high malaria burden, working through national malaria programs.",
        coverageShort: "Sub-Saharan Africa",
        beneficiaries: "Families in malaria-endemic areas, especially young children and pregnant women, who face the greatest risk of severe malaria.",
        donationUse: "According to AMF, 100% of the money it receives from the public buys nets; its own operating costs are covered by a small number of private donors. Distribution costs are typically covered by partners.",
        transparency: "AMF publishes audited global consolidated accounts for each financial year (FY2021–FY2025 audited; FY2026 being audited) and detailed records of each distribution.",
        verificationSummary: "AMF is a GiveWell Top Charity and holds a Four-Star Charity Navigator rating for its U.S. entity. CharityWatch lists it as not ratable. No BBB Wise Giving Alliance report was found.",
        evidenceScore: 3, evidenceLabel: "GiveWell Top Charity",
        website: "https://www.againstmalaria.com/",
        donate: "https://www.againstmalaria.com/Donate.aspx",
        images: ph("amf"),
        verifications: [
          GIVEWELL_TOP("amf", "", "2009"),
          CN("20-3069841", "91%", "Four-Star Charity", "2025"),
          { kind: "independent", status: "rated", abbr: "CW", source: "CharityWatch", short: "CharityWatch: Not ratable",
            scope: "Analysis of audited financial statements.",
            result: "CharityWatch lists AMF as not ratable and does not assign a letter grade.",
            date: "Status issued September 2024.", url: "https://www.charitywatch.org/charities/against-malaria-foundation", urlLabel: "Open CharityWatch page" },
          CANDID("20-3069841"),
          { kind: "self", abbr: "FS", source: "AMF financial information", short: "Audited global accounts published",
            scope: "AMF Global Consolidated Accounts and supporting financial information.",
            result: "Audited consolidated accounts for FY2021–FY2025 are published; FY2026 is marked as being audited.", audited: "Yes — published by AMF",
            date: "Latest audited: FY2025.", url: "https://www.againstmalaria.com/FinancialInformation.aspx", urlLabel: "Open financial information" }
        ],
        reports: [
          { title: "Financial information & audited accounts", note: "Global consolidated accounts FY2021–FY2025", url: "https://www.againstmalaria.com/FinancialInformation.aspx" },
          { title: "GiveWell's review of AMF", note: "Independent · cost-effectiveness analysis", url: "https://www.givewell.org/charities/amf" }
        ],
        impact: {
          mode: "rate", unitCost: 2, unit: "bed net", unitPlural: "bed nets", oneUnit: "one bed net",
          verb: "long-lasting insecticidal nets funded, at AMF's published price of US$2.00 per net",
          verbFraction: "pooled with other gifts to buy nets",
          caveat: "Illustrative. AMF publishes a price of US$2.00 per net and states that 100% of public donations buy nets. Distribution and monitoring are funded by partners, so the full cost of getting a net to a family is higher; GiveWell's analysis includes those costs. Each net typically protects about two people.",
          source: "Against Malaria Foundation", sourceUrl: "https://www.againstmalaria.com/"
        }
      },
      {
        id: "hki", name: "Helen Keller Intl", short: "Helen Keller Intl", category: "health",
        tags: ["nutrition", "child", "eyehealth"],
        tagline: "Vitamin A supplementation, nutrition and eye health for the most vulnerable.",
        about: [
          "Helen Keller Intl was co-founded in 1915 by Helen Keller and George Kessler, initially to support soldiers blinded in the First World War. Today it is a global health organization working on nutrition, eye health and neglected tropical diseases.",
          "Its vitamin A supplementation program — twice-yearly doses for children aged 6–59 months, delivered with health ministries — is recommended by GiveWell. Vitamin A deficiency weakens the immune system and is a leading cause of preventable childhood blindness."
        ],
        founded: "1915", hq: "New York, USA", legal: "U.S. 501(c)(3) nonprofit, EIN 13-5562162",
        mission: "To eliminate preventable vision loss, malnutrition and diseases of poverty.",
        activities: [
          "Vitamin A supplementation campaigns for young children, delivered with health ministries.",
          "Nutrition programs including support for breastfeeding, diverse diets and homestead food production.",
          "Eye health services such as vision screening, eyeglasses and cataract surgery.",
          "Control and elimination of neglected tropical diseases such as trachoma.",
          "Technical support to strengthen national health systems."
        ],
        coverage: "Around 20 countries, mainly in Africa and Asia, plus eye-health programs in the United States.",
        coverageShort: "Africa, Asia & the U.S.",
        beneficiaries: "Children under five, women and families at risk of malnutrition, and people at risk of preventable blindness.",
        donationUse: "Donations fund program delivery with ministries of health, supplies such as vitamin A capsules and eyeglasses, training of health workers, and monitoring and evaluation.",
        transparency: "Helen Keller Intl publishes annual reports and audited financial statements (FY2025 published March 2026) on its financial accountability page.",
        verificationSummary: "Helen Keller Intl's vitamin A supplementation program is a GiveWell Top Charity. It holds a Four-Star Charity Navigator rating, an A (Top-Rated) grade from CharityWatch and BBB Wise Giving Alliance accreditation.",
        evidenceScore: 3, evidenceLabel: "GiveWell Top Charity (vitamin A supplementation)",
        website: "https://helenkellerintl.org/",
        donate: "https://helenkellerintl.org/donate/",
        images: ph("hki"),
        verifications: [
          GIVEWELL_TOP("helen-keller-international", "vitamin A supplementation", "2017"),
          CN("13-5562162", "94%", "Four-Star Charity", "2025"),
          CW("helen-keller-international", "A", "81%", "$9", "July 2025"),
          { kind: "independent", status: "rated", abbr: "BBB", source: "BBB Wise Giving Alliance", short: "BBB WGA: Meets Standards (Accredited)",
            scope: "The 20 Standards for Charity Accountability.", result: "Meets all 20 standards — Accredited Charity.",
            date: "Accreditation valid until October 2027.", url: "https://give.org/charity-reviews/health/helen-keller-intl-in-new-york-ny-9999-52223", urlLabel: "Open BBB report" },
          CANDID("13-5562162"),
          { kind: "self", abbr: "FS", source: "FY2025 audited financial statements", short: "Audited statements published",
            scope: "Independent auditor's report and financial statements for fiscal year 2025.",
            result: "Published on Helen Keller Intl's website.", audited: "Yes — published March 2026",
            date: "FY2025.", url: "https://helenkellerintl.org/financial-accountability/", urlLabel: "Open financial accountability" }
        ],
        reports: [
          { title: "Annual reports", note: "Self-published · programs and results", url: "https://helenkellerintl.org/who-we-are/annual-reports/" },
          { title: "FY2025 audited financial statements (PDF)", note: "Audited · published March 2026", url: "https://helenkellerintl.org/wp-content/uploads/2026/03/Helen-Keller-Intl_FY25-Audited-Financial-Statements.pdf" },
          { title: "Financial accountability", note: "All financial documents", url: "https://helenkellerintl.org/financial-accountability/" }
        ],
        impact: {
          mode: "rate", unitCost: 1.02, unit: "vitamin A supplement", unitPlural: "vitamin A supplements", oneUnit: "one vitamin A supplement",
          verb: "doses for young children, at GiveWell's estimated average cost of about $1.02 per supplement delivered",
          verbFraction: "pooled with other gifts to deliver supplements",
          caveat: "Illustrative. GiveWell estimated the average cost per vitamin A supplement delivered by Helen Keller Intl at about $1.02 (2023 update). Costs differ by country, and children need a dose every six months. Gifts to Helen Keller Intl in general may fund other programs unless designated.",
          source: "GiveWell review of Helen Keller Intl", sourceUrl: "https://www.givewell.org/charities/helen-keller-international"
        }
      },
      {
        id: "mc", name: "Malaria Consortium", short: "Malaria Consortium", category: "health",
        tags: ["malaria", "child"],
        tagline: "Seasonal malaria chemoprevention and disease control across Africa and Asia.",
        about: [
          "Malaria Consortium is a UK-based nonprofit specialising in the prevention, control and treatment of malaria and other communicable diseases among vulnerable populations.",
          "Its seasonal malaria chemoprevention (SMC) program gives preventive antimalarial medicine to young children each month during the rainy season, when transmission peaks. GiveWell recommends this program as one of its Top Charities."
        ],
        founded: "2003", hq: "London, UK (U.S. affiliate: Malaria Consortium US)", legal: "UK registered charity; U.S. 501(c)(3) affiliate EIN 98-0627052",
        mission: "To improve lives in Africa and Asia through sustainable, evidence-based programs that combat targeted diseases and promote child and maternal health.",
        activities: [
          "Seasonal malaria chemoprevention for children aged 3–59 months, delivered door to door.",
          "Distribution of insecticidal bed nets.",
          "Malaria case management and community health worker support.",
          "Research, monitoring and evaluation to improve disease control.",
          "Programs for pneumonia and neglected tropical diseases."
        ],
        coverage: "Countries in sub-Saharan Africa (for example Nigeria, Chad, Uganda, Burkina Faso and Mozambique) and South-East Asia.",
        coverageShort: "Africa & South-East Asia",
        beneficiaries: "Young children in areas with highly seasonal malaria, their families and communities.",
        donationUse: "Unrestricted donations are directed mainly to its SMC program, funding medicines, community distributors, training, supervision and monitoring.",
        transparency: "Malaria Consortium publishes annual trustees' reports with audited financial statements (year to 31 March 2025) and an impact report.",
        verificationSummary: "Malaria Consortium's SMC program is a GiveWell Top Charity and its U.S. affiliate holds a Four-Star Charity Navigator rating. No CharityWatch or BBB Wise Giving Alliance report was found.",
        evidenceScore: 3, evidenceLabel: "GiveWell Top Charity (seasonal malaria chemoprevention)",
        website: "https://www.malariaconsortium.org/",
        donate: "https://www.malariaconsortium.org/donate-to-malaria-consortium",
        images: ph("mc"),
        verifications: [
          GIVEWELL_TOP("malaria-consortium", "seasonal malaria chemoprevention", "2016"),
          CN("98-0627052", "95%", "Four-Star Charity", "2026"),
          CANDID("98-0627052"),
          { kind: "self", abbr: "FS", source: "Trustees' report & financial statements", short: "Audited statements published",
            scope: "Trustees' annual report and audited financial statements for the year to 31 March 2025.",
            result: "Published by Malaria Consortium.", audited: "Yes — published by the organization",
            date: "Year to 31 March 2025.", url: "https://www.malariaconsortium.org/resources/trustees-report-and-financial-statements-for-the-year-to-31-march-2025", urlLabel: "Open financial statements" }
        ],
        reports: [
          { title: "Annual reports", note: "Self-published · governance and annual reports", url: "https://www.malariaconsortium.org/about-us/governance/annual-reports" },
          { title: "Trustees' report & financial statements 2025", note: "Audited · year to 31 March 2025", url: "https://www.malariaconsortium.org/resources/trustees-report-and-financial-statements-for-the-year-to-31-march-2025" },
          { title: "GiveWell's review of Malaria Consortium", note: "Independent · SMC cost-effectiveness", url: "https://www.givewell.org/charities/malaria-consortium" }
        ],
        impact: {
          mode: "rate", unitCost: 8, unit: "child protected for a malaria season", unitPlural: "children protected for a full malaria season", oneUnit: "protecting one child for a season",
          verb: "receiving seasonal malaria chemoprevention, at GiveWell's best-guess cost of about $8 per child per season (Chad, 2025)",
          verbFraction: "pooled with other gifts to fund SMC",
          caveat: "Illustrative. GiveWell's best-guess cost for Malaria Consortium's SMC program in Chad was about $8 per child reached for a full season (range $7–$10); in other countries estimates have ranged from about $5 to $10. Costs vary by location and year.",
          source: "GiveWell review of Malaria Consortium", sourceUrl: "https://www.givewell.org/charities/malaria-consortium"
        }
      },

      /* ---------------------------------------------------------------- ENVIRONMENT */
      {
        id: "rt", name: "Rainforest Trust", short: "Rainforest Trust", category: "environment",
        tags: ["forests", "biodiversity", "communities"],
        tagline: "Protecting threatened tropical forests through local partners and indigenous communities.",
        about: [
          "Rainforest Trust protects tropical forests and other threatened habitats by funding local conservation partners to establish protected areas, buy land for conservation and secure land titles for indigenous and local communities.",
          "Projects are chosen to save places with high concentrations of endangered species. Each project page lists its cost and the area it aims to protect, so donors can see what they are funding. The organization says its donors have helped protect more than 70 million acres."
        ],
        founded: "1988", hq: "Warrenton, Virginia, USA", legal: "U.S. 501(c)(3) nonprofit, EIN 13-3500609",
        mission: "To safeguard the world's most threatened tropical forests and save endangered wildlife through community partnerships and donor support.",
        activities: [
          "Funding the creation and expansion of protected areas with local partner organizations.",
          "Purchasing land for conservation where that is the best route to protection.",
          "Helping indigenous and local communities secure legal title to their forest lands.",
          "Supporting long-term management, including ranger patrols and monitoring.",
          "Prioritising sites with endangered and endemic species."
        ],
        coverage: "Tropical regions of Latin America, Africa, Asia and Oceania, always through in-country partners.",
        coverageShort: "Tropics worldwide",
        beneficiaries: "Endangered wildlife and their habitats, indigenous and local communities who depend on forests, and everyone who benefits from a stable climate.",
        donationUse: "Donations fund specific conservation projects (each with a published project cost and area) or the organization's general conservation fund.",
        transparency: "Rainforest Trust publishes audited financial statements (latest for the fiscal year ended 30 June 2026), IRS Form 990s and annual reports on its financials page.",
        verificationSummary: "Rainforest Trust holds a 100% Four-Star Charity Navigator rating and an A+ (Top-Rated) grade from CharityWatch. BBB Wise Giving Alliance reports that it did not disclose the information needed for a review.",
        evidenceScore: 2, evidenceLabel: "CharityWatch A+ and Charity Navigator 100%",
        website: "https://www.rainforesttrust.org/",
        donate: "https://www.rainforesttrust.org/donate",
        images: ph("rt"),
        verifications: [
          CW("rainforest-trust", "A+", "92%", "$6", "August 2026"),
          CN("13-3500609", "100%", "Four-Star Charity", "2025"),
          { kind: "independent", status: "rated", abbr: "BBB", source: "BBB Wise Giving Alliance", short: "BBB WGA: Did not disclose",
            scope: "The 20 Standards for Charity Accountability.", result: "The organization did not provide the information BBB Wise Giving Alliance requested, so no standards assessment was made. This is not a finding of wrongdoing.",
            date: "Issued October 2025; valid until March 2027.", url: "https://give.org/charity-reviews/environment/rainforest-trust-in-warrenton-va-9999-52165", urlLabel: "Open BBB report" },
          CANDID("13-3500609"),
          { kind: "self", abbr: "FS", source: "Financials & reports", short: "Audited statements FY2026 published",
            scope: "Audited financial statements, Form 990s and annual reports.",
            result: "Audited financial statements for the fiscal year ended 30 June 2026 are published.", audited: "Yes — published by the organization",
            date: "FY ended 30 June 2026.", url: "https://www.rainforesttrust.org/about-us/financials-and-reports/", urlLabel: "Open financials page" }
        ],
        reports: [
          { title: "Financials & reports", note: "Annual reports, Form 990s, audited statements", url: "https://www.rainforesttrust.org/about-us/financials-and-reports/" },
          { title: "Audited financial statements FY2026 (PDF)", note: "Audited · fiscal year ended 30 June 2026", url: "https://www.rainforesttrust.org/app/uploads/2026/11/RFTs-6.30.26-Audited-Financial-Statements.pdf" },
          { title: "Current conservation projects", note: "Each project lists its cost and acreage", url: "https://www.rainforesttrust.org/urgent-projects/" }
        ],
        impact: {
          mode: "share", pct: 92, pctLabel: "spent on conservation programs",
          pctSource: "CharityWatch program percentage (rating issued Aug 2026)",
          items: ["Creating and expanding protected areas with local partners", "Land purchases and indigenous land titling", "Long-term protection such as ranger patrols"],
          caveat: "The program share is an organization-wide average from CharityWatch's analysis, not a guarantee about any single gift. Cost per acre varies widely between projects; each project page on Rainforest Trust's website lists its total cost and acreage.",
          source: "CharityWatch", sourceUrl: "https://www.charitywatch.org/charities/rainforest-trust"
        }
      },
      {
        id: "ra", name: "Rainforest Alliance", short: "Rainforest Alliance", category: "environment",
        tags: ["farming", "forests", "communities", "biodiversity"],
        tagline: "Making sustainable farming and forestry the norm through certification and partnerships.",
        about: [
          "The Rainforest Alliance is an international nonprofit that works at the intersection of business, agriculture and forests. It is widely known for its certification program for farms producing crops such as coffee, cocoa, tea and bananas, identified by the green frog seal.",
          "Founded in New York in 1987, it merged with the certification organization UTZ in 2018. Beyond certification, it runs landscape and community programs that help farmers and forest communities improve livelihoods while protecting forests."
        ],
        founded: "1987, New York", hq: "New York, USA and Amsterdam, Netherlands", legal: "U.S. 501(c)(3) nonprofit, EIN 13-3377893",
        mission: "To create a more sustainable world by using social and market forces to protect nature and improve the lives of farmers and forest communities.",
        activities: [
          "A sustainable agriculture certification program for farms and supply chains.",
          "Training farmers in climate-smart and regenerative practices.",
          "Landscape programs that bring together communities, governments and companies to protect forests.",
          "Supporting community forestry and forest-based enterprises.",
          "Advocacy for responsible business practices and human rights in supply chains."
        ],
        coverage: "Programs and certified farms in about 70 countries, concentrated in tropical regions of Latin America, Africa and Asia.",
        coverageShort: "About 70 countries",
        beneficiaries: "Smallholder farmers and farm workers, forest communities, and the forests and wildlife affected by agriculture.",
        donationUse: "Individual donations support field programs, farmer training, community forestry and advocacy. Certification is largely funded by fees from companies, so donations support the nonprofit's wider work.",
        transparency: "The Rainforest Alliance publishes an annual report and audited financial documents for its entities (including 2025 consolidated statements).",
        verificationSummary: "Rainforest Alliance holds a Four-Star Charity Navigator rating and an A- (Top-Rated) grade from CharityWatch. BBB Wise Giving Alliance reports that it did not disclose the information needed for a review.",
        evidenceScore: 2, evidenceLabel: "CharityWatch A- and Charity Navigator Four-Star",
        website: "https://www.rainforest-alliance.org/",
        donate: "https://www.rainforest-alliance.org/donate",
        images: ph("ra"),
        verifications: [
          CW("rainforest-alliance", "A-", "75%", "$17", "March 2024"),
          CN("13-3377893", "94%", "Four-Star Charity", "2024"),
          { kind: "independent", status: "rated", abbr: "BBB", source: "BBB Wise Giving Alliance", short: "BBB WGA: Did not disclose",
            scope: "The 20 Standards for Charity Accountability.", result: "The organization did not provide the information BBB Wise Giving Alliance requested, so no standards assessment was made. This is not a finding of wrongdoing.",
            date: "Valid until April 2027.", url: "https://give.org/charity-reviews/environment/rainforest-alliance-in-new-york-ny-9999-2096", urlLabel: "Open BBB report" },
          CANDID("13-3377893"),
          { kind: "self", abbr: "AR", source: "Annual Report 2025", short: "Self-published annual report",
            scope: "Programs, results and finances reported by the organization.", result: "Narrative report; claims are not independently verified.",
            date: "2025.", url: "https://www.rainforest-alliance.org/annual_report/2025/", urlLabel: "Open annual report" },
          { kind: "self", abbr: "FS", source: "Audited financial documents", short: "Audited statements published",
            scope: "Audited statements for Rainforest Alliance entities.", result: "Audited statements for 2024 and 2025 consolidated statements are published.", audited: "Yes — published by the organization",
            date: "Latest uploaded July 2026.", url: "https://www.rainforest-alliance.org/audited-financial-documents/", urlLabel: "Open audited documents" }
        ],
        reports: [
          { title: "Annual Report 2025", note: "Self-published · programs and results", url: "https://www.rainforest-alliance.org/annual_report/2025/" },
          { title: "Audited financial documents", note: "Audited statements by entity", url: "https://www.rainforest-alliance.org/audited-financial-documents/" }
        ],
        impact: {
          mode: "share", pct: 75, pctLabel: "spent on programs",
          pctSource: "CharityWatch program percentage (rating issued Mar 2024)",
          items: ["Farmer training in sustainable and climate-smart practices", "Community forestry and landscape protection programs", "Advocacy for responsible supply chains"],
          caveat: "The program share is an organization-wide average from CharityWatch's analysis. The Rainforest Alliance does not publish a cost-per-outcome figure for donations, so no outcome count is estimated.",
          source: "CharityWatch", sourceUrl: "https://www.charitywatch.org/charities/rainforest-alliance"
        }
      },

      /* ---------------------------------------------------------------- HUMANITARIAN */
      {
        id: "irc", name: "International Rescue Committee", short: "IRC", category: "humanitarian",
        tags: ["refugees", "emergencies", "education", "child"],
        tagline: "Helping people affected by humanitarian crises survive, recover and rebuild their lives.",
        about: [
          "The International Rescue Committee (IRC) responds to the world's worst humanitarian crises. It was founded in 1933 at the suggestion of Albert Einstein to help people fleeing persecution in Europe.",
          "Today the IRC delivers health care, safety, education and economic support to people affected by conflict and disaster in dozens of countries, and helps refugees resettle and rebuild their lives in the United States and Europe. It also runs research to find out which humanitarian programs work best."
        ],
        founded: "1933", hq: "New York, USA", legal: "U.S. 501(c)(3) nonprofit, EIN 13-5660870",
        mission: "To help people whose lives and livelihoods are shattered by conflict and disaster to survive, recover and gain control of their future.",
        activities: [
          "Emergency response in conflict and disaster zones: clean water, shelter and health care.",
          "Primary health care and treatment of malnutrition, including for children.",
          "Protection and support for women and girls and for children affected by crisis.",
          "Education programs for children whose schooling has been disrupted.",
          "Refugee resettlement, cash assistance and livelihoods support."
        ],
        coverage: "More than 40 crisis-affected countries across Africa, the Middle East, Asia, Europe and Latin America, plus resettlement offices in the United States.",
        coverageShort: "40+ countries",
        beneficiaries: "Refugees, internally displaced people and communities affected by conflict, disasters and economic collapse.",
        donationUse: "Donations fund emergency response and long-term programs. According to the IRC's financial information page, 86% of spending goes to program services, 8% to management and 6% to fundraising.",
        transparency: "The IRC publishes audited financial statements (FY2025), an annual report and financial information pages.",
        verificationSummary: "The IRC holds a Four-Star Charity Navigator rating, an A (Top-Rated) grade from CharityWatch and BBB Wise Giving Alliance accreditation.",
        evidenceScore: 2, evidenceLabel: "CharityWatch A and BBB accredited",
        website: "https://www.rescue.org/",
        donate: "https://www.rescue.org/donate",
        images: ph("irc"),
        verifications: [
          CW("international-rescue-committee", "A", "87%", "$14", "July 2025"),
          CN("13-5660870", "96%", "Four-Star Charity", "2025"),
          { kind: "independent", status: "rated", abbr: "BBB", source: "BBB Wise Giving Alliance", short: "BBB WGA: Meets Standards (Accredited)",
            scope: "The 20 Standards for Charity Accountability.", result: "Meets all 20 standards — Accredited Charity.",
            date: "Accreditation valid until February 2028.", url: "https://give.org/charity-reviews/other/international-rescue-committee-in-new-york-ny-9999-3041", urlLabel: "Open BBB report" },
          CANDID("13-5660870"),
          { kind: "self", abbr: "FS", source: "FY2025 financial statements", short: "Audited statements published",
            scope: "Audited financial statements for fiscal year 2025.", result: "Published by the IRC.", audited: "Yes — published by the IRC",
            date: "FY2025.", url: "https://www.rescue.org/financial-information", urlLabel: "Open financial information" },
          { kind: "self", abbr: "AR", source: "IRC Annual Report 2025", short: "Self-published annual report",
            scope: "Programs, reach and finances reported by the IRC.", result: "Narrative report; claims are not independently verified.",
            date: "2025.", url: "https://www.rescue.org/2025annualreport", urlLabel: "Open annual report" }
        ],
        reports: [
          { title: "Annual Report 2025", note: "Self-published · reach and results", url: "https://www.rescue.org/2025annualreport" },
          { title: "Financial information", note: "Audited statements and spending breakdown", url: "https://www.rescue.org/financial-information" }
        ],
        impact: {
          mode: "share", pct: 86, pctLabel: "for program services",
          pctSource: "IRC's published spending breakdown (CharityWatch calculates 87%)",
          items: ["Emergency water, shelter and health care in crises", "Education and protection for children", "Resettlement and livelihoods support for refugees"],
          caveat: "The program share is an organization-wide average from the IRC's published breakdown. The IRC does not publish a single cost-per-person figure, so no outcome count is estimated.",
          source: "IRC financial information", sourceUrl: "https://www.rescue.org/financial-information"
        }
      },
      {
        id: "msf", name: "Doctors Without Borders", short: "MSF", category: "humanitarian",
        tags: ["medical", "emergencies", "refugees"],
        tagline: "Independent emergency medical care for people affected by conflict, epidemics and disasters.",
        about: [
          "Doctors Without Borders / Médecins Sans Frontières (MSF) is an international medical humanitarian organization founded in Paris in 1971 by doctors and journalists. It received the Nobel Peace Prize in 1999.",
          "MSF provides medical care where it is needed most — in war zones, epidemics, natural disasters and places with no health care — and speaks out about what its teams witness. Most of its funding comes from private individual donors, which keeps it independent of governments."
        ],
        founded: "1971, Paris", hq: "Geneva, Switzerland (international office); MSF USA in New York", legal: "International association; MSF USA is a 501(c)(3) nonprofit, EIN 13-3433452",
        mission: "To provide medical assistance to people affected by conflict, epidemics, disasters or exclusion from health care — impartially, independently and neutrally.",
        activities: [
          "Emergency surgery and trauma care in conflict zones.",
          "Responding to epidemics such as cholera, measles and Ebola.",
          "Maternal and child health care and treatment of malnutrition.",
          "Mental health care and care for survivors of violence.",
          "Advocacy for access to medicines and the protection of civilians and medical facilities."
        ],
        coverage: "Projects in around 70 countries, often in places other organizations cannot reach.",
        coverageShort: "~70 countries",
        beneficiaries: "People caught in armed conflict, epidemics and disasters, and communities without access to health care, regardless of race, religion or politics.",
        donationUse: "MSF USA reports that since 2009, on average over 85 cents of every dollar it spent went to medical humanitarian programs. Unrestricted donations let MSF respond quickly to emergencies.",
        transparency: "MSF USA publishes audited financial statements, Form 990s and annual reports. MSF International publishes audited combined financial statements (International Financial Report).",
        verificationSummary: "MSF USA holds a Four-Star Charity Navigator rating and an A (Top-Rated) grade from CharityWatch. BBB Wise Giving Alliance reports several standards not met (MSF USA is not BBB-accredited).",
        evidenceScore: 2, evidenceLabel: "CharityWatch A (Top-Rated)",
        website: "https://www.doctorswithoutborders.org/",
        donate: "https://donate.doctorswithoutborders.org/",
        images: ph("msf"),
        verifications: [
          CW("doctors-without-borders-usa", "A", "85%", "$15", "November 2026"),
          CN("13-3433452", "96%", "Four-Star Charity", "2024"),
          { kind: "independent", status: "rated", abbr: "BBB", source: "BBB Wise Giving Alliance", short: "BBB WGA: Standards not met",
            scope: "The 20 Standards for Charity Accountability.", result: "Did not meet several standards (the report lists standards 1, 4, 6, 7 and 14). MSF USA is not BBB-accredited. Read the report for details.",
            date: "Issued August 2026; valid until August 2028.", url: "https://give.org/charity-reviews/health/doctors-without-borders-usa-in-new-york-ny-9999-783", urlLabel: "Open BBB report" },
          CANDID("13-3433452"),
          { kind: "self", abbr: "FS", source: "MSF USA finances & reporting", short: "Audited statements 2025 published",
            scope: "2025 financial statements, Form 990 and annual report of MSF USA.", result: "Published by MSF USA.", audited: "Yes — published by MSF USA",
            date: "2025.", url: "https://www.doctorswithoutborders.org/who-we-are/finances-reporting-accountability", urlLabel: "Open finances page" },
          { kind: "self", abbr: "IFR", source: "MSF International Financial Report", short: "Audited combined statements published",
            scope: "Audited combined financial statements of the MSF movement.", result: "Published on msf.org. MSF reports 79% of resources went to its social mission in 2025.", audited: "Yes — audited combined statements",
            date: "2025 report.", url: "https://www.msf.org/reports-and-finances", urlLabel: "Open international reports" }
        ],
        reports: [
          { title: "MSF USA: finances, reporting & accountability", note: "2025 financial statements, Form 990, annual report", url: "https://www.doctorswithoutborders.org/who-we-are/finances-reporting-accountability" },
          { title: "MSF International: reports & finances", note: "Audited combined International Financial Report", url: "https://www.msf.org/reports-and-finances" }
        ],
        impact: {
          mode: "share", pct: 85, pctLabel: "to medical humanitarian programs",
          pctSource: "MSF USA: “on average over 85 cents of every dollar” since 2009",
          items: ["Emergency surgery and trauma care", "Epidemic response and vaccination", "Maternal, child and nutrition care in crises"],
          caveat: "The share is MSF USA's published long-run average (since 2009), not a guarantee about any single gift. MSF does not publish a cost-per-patient figure for donations, so no outcome count is estimated.",
          source: "MSF USA finances", sourceUrl: "https://www.doctorswithoutborders.org/who-we-are/finances-reporting-accountability"
        }
      }
    ]
  };
})();
