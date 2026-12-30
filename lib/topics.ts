import { privacy } from "./market";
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
        "Check the policy for separate amounts that may apply to younger drivers or glass damage.",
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
    title: "Energy",
    intro:
      "Electricity bills combine a fixed daily charge with a price for each unit you use. See when a cheaper unit rate makes up for a higher standing charge.",
    question: "Example yearly electricity use",
    choices: ["1,000 kWh", "2,700 kWh", "5,000 kWh"],
    names: ["Lower daily charge", "Lower unit price"],
    terms: ["30p per day · 27p per kWh", "60p per day · 23p per kWh"],
    unit: "Yearly electricity cost",
    method:
      "We multiply the daily charge by 365 and add the unit price times annual usage. Example rates include taxes and stay fixed for a year. Gas, discounts and exit fees are excluded.",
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
    title: "TV",
    intro:
      "Compare a flexible streaming subscription with an annual TV package, including the cost of sports.",
    question: "How many months would you watch sports?",
    choices: ["None", "Six months", "All year"],
    names: ["Flexible streaming", "TV with sports"],
    terms: [
      "£10 a month plus £18 per sports month",
      "£24 a month including sports",
    ],
    unit: "12-month cost",
    method:
      "Both plans run for 12 months. We add the sports fee only for selected months on the flexible plan. Equipment and internet charges are excluded.",
    checks: [
      [
        "Can you watch every game?",
        "Check channel rights, blackout restrictions and whether you need an extra subscription.",
      ],
      [
        "Can you cancel?",
        "Check the minimum term, notice period and when a promotional price ends.",
      ],
      [
        "What about extra screens?",
        "Compare simultaneous streams, picture quality and charges for additional rooms.",
      ],
    ],
  },
  {
    title: "Phones",
    intro:
      "Compare mobile plans for a phone you already own. See when extra data makes a smaller plan more expensive.",
    question: "How much mobile data do you use each month?",
    choices: ["5 GB", "15 GB", "30 GB"],
    names: ["10 GB plan", "Unlimited data"],
    terms: ["£9 a month plus £1 per extra GB", "£18 a month"],
    unit: "12-month cost",
    method:
      "We assume the same usage each month for a year. The first 10 GB are included in the smaller plan. Neither plan includes a handset or roaming fees.",
    checks: [
      [
        "Where will you use your phone?",
        "Check indoor coverage at home and work before switching networks.",
      ],
      [
        "Is unlimited data always full speed?",
        "Look for speed caps, hotspot limits and restrictions during busy periods.",
      ],
      [
        "Can you keep your number?",
        "Ask about number transfers and any outstanding device payments before cancelling.",
      ],
    ],
  },
];
export const company: Record<string, string[][]> = {
  "About Marketwise Compare": [
    [
      "Our purpose",
      "Marketwise Compare is a TELOS project for UK and US households. We want you to see the costs you might face after buying a product, from paying a claim excess to absorbing a broadband price rise.",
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
      "UK household bills",
      "Energy estimates use published Octopus Energy and Good Energy rates. Ofcom lists the selected broadband and mobile social tariffs. Streaming prices come from Apple UK. We list a limited selection without paid ranking. Check the date and eligibility on each page.",
    ],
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
      "Bill calculators",
      "Usage and prices stay in the page. Refreshing rates connects your browser to Octopus Energy, which can see your IP address. The request does not include your region or usage.",
    ],
    ["Country selection", privacy],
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
      "Use the example scenarios to explore comparisons. Insurance and example scenarios are fictional. UK bill calculators also use selected public prices. These may change and eligibility varies. Verify terms with the provider. No contract, insurance cover or application results from using these tools.",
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
