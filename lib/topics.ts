export function slug(title: string) {
  return title.toLowerCase().replaceAll(" ", "-");
}
export type Lesson = {
  title: string;
  intro: string;
  question: string;
  choices: string[];
  names: string[];
  terms: string[];
  unit: string;
  method: string;
  checks: string[][];
};
export const lessons: Lesson[] = [
  {
    title: "Landlord insurance",
    intro:
      "If a burst pipe leaves a rental home uninhabitable, repairs may be only part of the cost. See how a loss of rent limit affects the gap.",
    question: "How long are repairs expected to take?",
    choices: ["One month", "Three months", "Six months"],
    names: ["Buildings", "Buildings plus rent"],
    terms: [
      "£220 annual premium · No rent cover",
      "£340 annual premium · Up to £4,000 rent cover",
    ],
    unit: "Premium and lost rent",
    method:
      "Assume £1,000 rent a month and an accepted claim with no waiting period. Both examples pay for the same repairs. We leave repair excesses out of this calculation.",
    checks: [
      [
        "Would missed rent be covered?",
        "Loss of rent after insured damage is different from a tenant failing to pay. Check whether rent guarantee cover is separate.",
      ],
      [
        "What happens between tenancies?",
        "Look for limits on empty days, heating requirements and how frequently someone must inspect the property.",
      ],
      [
        "Who covers furniture?",
        "List any furnishings you provide. Landlord contents cover generally excludes tenants’ own possessions.",
      ],
    ],
  },
  {
    title: "Car insurance",
    intro:
      "A smaller premium can mean a bigger bill after an accident. Explore how the total excess changes what you pay.",
    question: "What happens during the year?",
    choices: ["No claim", "£400 repair", "£1,500 repair"],
    names: ["Lower premium", "Lower excess"],
    terms: [
      "£480 a year · £550 total excess",
      "£620 a year · £200 total excess",
    ],
    unit: "Annual outlay",
    method:
      "We add the annual premium to the smaller of the repair cost and total excess. Assume one covered own-damage incident with no recovery from another driver. Future renewal costs are excluded.",
    checks: [
      [
        "What makes up the excess?",
        "Add voluntary and compulsory excesses. Check whether a younger driver or a windscreen claim has different terms.",
      ],
      [
        "Do you drive to work?",
        "Check commuting and business use separately. Driving between work sites may need a different class of use.",
      ],
      [
        "Would you get a replacement car?",
        "Check whether a courtesy car depends on using an approved repairer and whether theft or a write-off qualifies.",
      ],
    ],
  },
  {
    title: "Travel insurance",
    intro:
      "Compare the cost of buying a new policy for every holiday with a year of multi-trip cover.",
    question: "How many trips are planned in a year?",
    choices: ["One trip", "Two trips", "Four trips"],
    names: ["Single trip", "Annual multi-trip"],
    terms: [
      "£32 for each trip · 31 days per trip",
      "£85 for a year · 21 days per trip",
    ],
    unit: "Annual premium",
    method:
      "Each example holiday lasts seven days in the same covered region. Both examples assume identical activities and no additional premiums.",
    checks: [
      [
        "When does cancellation cover begin?",
        "Check the start date before you book. A future annual policy may leave a gap between booking and the first day of cover.",
      ],
      [
        "Are all destinations included?",
        "Check stopovers, cruises and the insurer’s definition of Europe or worldwide cover. Check the maximum length of each trip too.",
      ],
      [
        "What about health and activities?",
        "Read the insurer’s medical declaration rules and check any sports exclusions. Never enter health information in this demo.",
      ],
    ],
  },
  {
    title: "Energy",
    intro:
      "Electricity bills combine a fixed daily charge with a price for each unit you use. See when a cheaper unit rate makes up for a higher standing charge.",
    question: "Example yearly electricity use",
    choices: ["1,000 kWh", "2,700 kWh", "5,000 kWh"],
    names: ["Lower daily charge", "Lower unit price"],
    terms: ["30p per day · 27p per kWh", "60p per day · 23p per kWh"],
    unit: "Yearly electricity cost",
    method:
      "We multiply the daily charge by 365 and add the unit price times annual usage. Example rates include VAT and stay fixed for a year. Gas, discounts and exit fees are excluded.",
    checks: [
      [
        "Where can I find usage?",
        "Look for annual consumption in kWh on your statement. A direct debit may include a credit balance or a repayment.",
      ],
      [
        "Which costs can change?",
        "A fixed tariff usually fixes the rates. Your bill still changes with consumption. Check the end date and early exit charge.",
      ],
      [
        "What if I have two rates?",
        "For a time-of-use meter, split consumption by period. A single average rate can hide the effect of overnight usage.",
      ],
    ],
  },
  {
    title: "Broadband",
    intro:
      "Compare the full cost of two 24-month packages, including installation and a price increase after the first year.",
    question: "Example monthly rise from month 13 on the faster plan",
    choices: ["No increase", "£3 increase", "£6 increase"],
    names: ["100 Mbps", "500 Mbps"],
    terms: [
      "£28 a month · £49 setup · Fixed",
      "£29 a month · Free setup · Variable",
    ],
    unit: "24-month cost",
    method:
      "We add setup to 24 monthly charges. The selected rise applies for the final 12 bills only. Both speed figures are illustrative download rates.",
    checks: [
      [
        "How much speed do I need?",
        "Consider how many people stream, work or game at once. Upload speeds matter for video calls and cloud backups.",
      ],
      [
        "What speed reaches my rooms?",
        "A minimum speed to the router is different from a Wi-Fi guarantee. Check whether boosters cost extra.",
      ],
      [
        "What happens when I move?",
        "Read the early termination rules and check whether the provider can supply your new home.",
      ],
    ],
  },
  {
    title: "Mortgages",
    intro:
      "Explore how the interest rate changes monthly repayments on a fictional £180,000 repayment mortgage.",
    question: "Example repayment term",
    choices: ["15 years", "25 years", "35 years"],
    names: ["4% interest", "5% interest"],
    terms: ["£180,000 borrowed · No fee", "£180,000 borrowed · No fee"],
    unit: "Monthly repayment",
    method:
      "We use monthly interest and equal payments, assuming a constant rate for the whole term. A longer term reduces the monthly payment but increases total interest. Real rates can change. This does not assess affordability or eligibility.",
    checks: [
      [
        "How do fees affect a deal?",
        "Compare the product fee, valuation and legal costs over the same period. Adding a fee to the loan can mean paying interest on it.",
      ],
      [
        "What happens after a fixed period?",
        "Check the follow-on rate and estimate how repayments could change. Look for early repayment charges if you might move.",
      ],
      [
        "Where can I get advice?",
        "Speak to a suitably authorised mortgage adviser about your circumstances. Your home may be repossessed if you do not keep up repayments.",
      ],
    ],
  },
];
export const company: Record<string, string[][]> = {
  "About Marketwise Compare": [
    [
      "Our purpose",
      "Marketwise Compare is a TELOS project for UK households. We want you to see the costs you might face after buying a product, from paying a claim excess to absorbing a broadband price rise.",
    ],
    [
      "What you can do today",
      "Try a fictional home insurance comparison, shortlist two policies or change an example in our guides. You cannot buy a policy or switch providers here.",
    ],
    [
      "What comes next",
      "Before introducing real products we need provider agreements, tested pricing, customer support and regulatory review. No launch date has been set.",
    ],
  ],
  "How we make money": [
    [
      "Today",
      "There are no paid placements, provider referrals or sales in this demo. None of the fictional providers pays us.",
    ],
    [
      "Potential fees",
      "A future provider might pay us a commission for a referral or a fee when a customer completes a purchase. We intend to explain who pays us and when before customers leave the site.",
    ],
    [
      "Ownership",
      "TELOS is also considering a separate insurance business called WARDEN. It supplies no products here. If it joins in future, shared ownership must be disclosed and must confer no ranking advantage.",
    ],
  ],
  "How we compare": [
    [
      "What shapes the price",
      "Four fictional home policies start at £155, £212, £291 and £198 a year. We add £1 per £5,000 of requested buildings cover and £1 per £1,000 of contents, rounding the sum to whole pounds. Any past claim adds £35. Other property questions illustrate the process.",
    ],
    [
      "How the list works",
      "Annual premium sets the starting order. Sorting by excess or cover changes the order. Filtering removes examples that miss your thresholds. Check exclusions and optional extras separately.",
    ],
    [
      "What the numbers leave out",
      "Monthly amounts are annual prices divided by 12. Actual instalments can include interest. No real insurer supplied these figures. A saved comparison recalculates examples when opened.",
    ],
  ],
  Privacy: [
    [
      "What stays on your device",
      "Use fictional answers only. Unsaved selections stay in the current page. Saving keeps your selected answers, a random reference and a date in browser storage. Shared browser users and other pages on this hosting origin may have access.",
    ],
    [
      "How to delete examples",
      "Open Saved, find an example and choose Delete. Clearing site data also removes local comparisons. Finishing a questionnaire clears the active form only.",
    ],
    [
      "Hosting and feedback",
      "GitHub Pages may log request details such as IP addresses. We use no analytics or advertising cookies. GitHub issue reports are public. Never include personal details in a report.",
    ],
  ],
  "Terms and conditions": [
    [
      "Using this demo",
      "Use the example scenarios to explore comparisons. All prices and product descriptions are fictional. No contract, insurance cover or application results from using these tools.",
    ],
    [
      "Limitations",
      "The examples omit some costs, exceptions and eligibility criteria. Check actual provider documents and seek qualified advice before making decisions.",
    ],
    [
      "Availability",
      "Examples may change or be removed. Browser saves are device-specific and can be lost. These draft notes require legal review before a commercial launch.",
    ],
  ],
  Accessibility: [
    [
      "Using a keyboard",
      "Use Tab and Shift+Tab to move between controls. Use the arrow keys to change a range or selection. Escape closes the Saved dialog and navigation menus.",
    ],
    [
      "Reading the examples",
      "Each cost bar has a text amount. You can zoom the page in your browser. The site targets WCAG 2.2 AA and has not undergone a full independent audit.",
    ],
    [
      "Report a barrier",
      "Tell us which page, device and browser you used and what you were trying to do. Avoid personal details in public reports.",
    ],
  ],
  Contact: [
    [
      "Report a problem",
      "Use our public GitHub issue tracker for bugs, accessibility barriers and suggestions. Include the page and steps to reproduce the issue. You need a GitHub account to post.",
    ],
    [
      "Protect your information",
      "Do not post addresses, policy numbers, financial information or screenshots containing personal data. There is no private support inbox for this demo.",
    ],
    [
      "Existing policies",
      "For a claim, cancellation or change to a real policy, contact the provider listed on your documents. Marketwise Compare cannot access or change a policy.",
    ],
  ],
  "Regulatory information": [
    [
      "Current status",
      "Marketwise Compare is a demonstration. It does not arrange insurance, introduce customers to lenders or provide personal recommendations. No regulatory authorisation is claimed.",
    ],
    [
      "Before dealing with a firm",
      "Check the firm’s identity, permissions and contact details on the FCA Financial Services Register before sharing information.",
    ],
    [
      "Before launch",
      "Trading entity details, relevant permissions, complaints procedures and eligibility for any protection schemes require confirmation. No such protections are promised here.",
    ],
  ],
};
