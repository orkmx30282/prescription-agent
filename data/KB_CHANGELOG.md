# Knowledge base changelog (English)

Each entry says what changed, in which category, and why. The date of each check is also kept in the category's `last_checked`. To see what is due for review, run `node tools/check_kb.mjs`, which writes `data/kb_review.md`.

## 2026-12-23 (safety corrections: 12 shields)

- Why: these shields said more than the makers and public bodies say, in a way that could put someone in danger. The worst one could be read as advice to run a medical device from an ordinary UPS, which its maker (APC) forbids for life support.
- The source pages were opened and read with an AI assistant (Claude); the author approved each new text. The full check of the knowledge base against sources is still going on.
- `tools/list_source_checks.mjs`: "APC" counts as a product name, so the new backup battery shield stays on the list.
- home_lifeline_outage
  - Before: [Defense][Individual] Uninterruptible power supply or portable power station kept plugged in for medical devices and the internet router (e.g. APC Back-UPS; Jackery, EcoFlow, Anker SOLIX with pass-through charging): Devices switch to the battery without a break when the power fails, which breaks the chain to Gate C1.
  - After: [Defense][Individual] External backup battery made for the medical device by its maker, kept charged, with a portable power station to recharge it in a long outage: The device keeps running on the battery when the power fails, which breaks the chain to Gate C1. Limit: the battery lasts only for a set time and wears out; ask the device's maker or your medical provider which power source is safe, because some UPS makers, such as APC, say their products must not be used with life support.
- landslide
  - Before: [Detection][Individual] Phone with Emergency SOS and location sharing, including SOS by satellite where there is no signal (e.g. Emergency SOS via satellite on recent iPhone and Google Pixel models): A person trapped under debris can reach rescuers with their location, which breaks the chain to Gate D1. The final decision and action rest with whoever receives the alert.
  - After: [Detection][Individual] Phone with Emergency SOS and location sharing, including SOS by satellite where there is no signal (e.g. Emergency SOS via satellite on recent iPhone and Google Pixel models): A person who can still use the phone can call for help and send their location, which breaks the chain to Gate D1. Limit: SOS by satellite works only outdoors with a clear view of the sky, so it cannot be counted on under debris. The final decision and action rest with whoever receives the alert.
- storm_flood
  - Before: [Detection][Individual] Phone with Emergency SOS and location sharing (including iPhone Emergency SOS via satellite when there is no mobile signal): Your location reaches emergency services and family so rescuers can find you, which breaks the chain to Gate E. The final decision and action rest with whoever receives the alert.
  - After: [Detection][Individual] Phone with Emergency SOS and location sharing (iPhone 14 or later can also send it by satellite where there is no mobile signal, but only outdoors with a clear view of the sky): Your location reaches emergency services and family so rescuers can find you, which breaks the chain to Gate E. The final decision and action rest with whoever receives the alert.
- comms_outage
  - Before: [Recovery][Individual] A phone with satellite emergency messaging (e.g. Emergency SOS via satellite on recent iPhones, or satellite messaging on supported Android phones and carriers): You can reach emergency services where no network works, which breaks the chain to Gate C1.
  - After: [Recovery][Individual] A phone with satellite emergency messaging (e.g. Emergency SOS via satellite on recent iPhones, or satellite messaging on supported Android phones and carriers): You can reach emergency services from outdoors, with a clear view of the sky, where no network works, which breaks the chain to Gate C1.
- wildfire
  - Before: [Defense][Organization] A bushfire refuge or fire-rated shelter room on remote sites (Australia: private bushfire shelters to AS 5414 or equivalent): Staff and guests who cannot leave in time have a protected place to wait, which breaks the chain to Gate C1.
  - After: [Defense][Organization] A bushfire refuge or fire-rated shelter room on remote sites (designed for the site by a specialist): Staff and guests who cannot leave in time have a protected place to wait, which breaks the chain to Gate C1. Limit: it is a last resort and does not replace leaving early; Australia's ABCB standard for private bushfire shelters covers only a shelter for one home.
- home_accident
  - Before: [Detection][Individual] Fall detection that calls for help (Apple Watch fall detection while it is worn; fall sensors fitted in rooms; a home-monitoring service that alerts family when there is no movement for hours): A fall is detected and help is called even if the person cannot reach a phone, which breaks the chain to Gate D2. The final decision and action rest with whoever receives the alert.
  - After: [Detection][Individual] Fall detection that calls for help (Apple Watch fall detection while it is worn; fall sensors fitted in rooms; a home-monitoring service that alerts family when there is no movement for hours): A hard fall can be detected and help called when the person does not move or answer, even if they cannot reach a phone, which breaks the chain to Gate D2. Limit: not every fall is detected. The final decision and action rest with whoever receives the alert.
- storm_flood
  - Before: [Deterrence][Individual] Registering with your utility's or council's priority or vulnerable-persons register (e.g. UK Priority Services Register): People who need help are known to the services that check on them in emergencies, so help comes before they are trapped, which breaks the chain to Gate D1.
  - After: [Deterrence][Individual] Registering with your utility's or council's priority or vulnerable-persons register (e.g. UK Priority Services Register): People who need help are known to the company or council, which can give them priority support in an emergency, which breaks the chain to Gate D1.
- domestic_abuse
  - Before: [Deterrence][Individual] Emergency reset of location and account sharing on the phone (iPhone: Safety Check and Emergency Reset; Android: safety checkup and Find Hub sharing settings): in one step all location sharing, shared accounts and access from other devices are stopped and the passcode is changed, so the abuser can no longer watch the phone or follow its location, which breaks the chain to Gate B. Limit: a separate tracker or a family plan in the abuser's name can still give the location away.
  - After: [Deterrence][Individual] Emergency reset of location and account sharing on the phone (iPhone: Safety Check and Emergency Reset; Android: Location Sharing settings and Security Checkup): location sharing, shared accounts and access from other devices are stopped and the passcode is changed, in one step on iPhone and one by one, on each device, on Android, so the abuser loses the access that was shared through the phone, which breaks the chain to Gate B. Limit: social media, accounts outside Apple or Google and other devices must be checked separately, and a separate tracker or a family plan in the abuser's name can still give the location away. Before using it, consider whether the other person will notice and whether that raises the danger.
- stalker
  - Before: [Detection][Individual] Mobile security app that detects stalkerware: Monitoring apps hidden on the phone are detected so they can be removed, which breaks the chain to Gate B1. The final decision and action rest with whoever receives the alert.
  - After: [Detection][Individual] Mobile security app that detects stalkerware: Many known monitoring apps can be detected, though not all, so they can be removed once a safety plan is in place (removing them can alert the abuser and deletes evidence), which breaks the chain to Gate B1. The final decision and action rest with whoever receives the alert.
- sexual_offence
  - Before: [Detection][Individual] Phone emergency SOS set up in advance (pressing the side button several times calls emergency services and shares your location with chosen contacts; Android and iPhone): Help and your contacts are alerted at once even if you cannot speak, which breaks the chain to Gate C. The final decision and action rest with whoever receives the alert.
  - After: [Detection][Individual] Phone emergency SOS set up in advance (pressing the side button several times calls emergency services and shares your location with chosen contacts; Android and iPhone): The emergency call starts without dialling and your contacts are sent your location, which breaks the chain to Gate C. Limit: on iPhone the contacts are told after the call ends, and if you cannot speak, texting the emergency number works only in some countries. The final decision and action rest with whoever receives the alert.
- domestic_abuse
  - Before: [Detection][Individual] Phone emergency SOS set up in advance, with emergency contacts (pressing the side button several times calls the emergency number and sends the location to chosen contacts; iPhone and Android): help is called and the location shared in seconds, even when the person cannot speak, which breaks the chain to Gate D. The final decision and action rest with whoever receives the alert.
  - After: [Detection][Individual] Phone emergency SOS set up in advance, with emergency contacts (pressing the side button several times calls the emergency number and sends the location to chosen contacts; iPhone and Android): the emergency call starts without dialling and your contacts are sent your location, which breaks the chain to Gate D. Limit: on iPhone the contacts are told after the call ends, and if you cannot speak, texting the emergency number works only in some countries. The final decision and action rest with whoever receives the alert.

## 2026-12-22 (first gates: only what nobody can control; tsunami and earthquake insurance)

- Why: the page says of every first gate that it is outside the person's control. In 17 worries some first gates were threats a shield can prevent, or repeated the threat after them. The author approved the chains.
- Fifteen worries changed. 30 starting points got a new first gate, and the old one moved one level down (A2 → B2 → C), with the shields that prevent it; the gates after it moved one letter. 23 first gates now name only the part nobody can control. 20 starting points stay as they were, among them all of service_outage and building_equipment.
- structure.starting_point_words keeps the earlier words of the changed starting points: the agent and the visitor still choose by them, so the choice of starting points is the same as before. js/rules.js reads it (startingPoints, firstGates, startingSituation).
- child_social_media: the starting threat is now "uses social media or AI chatbots for hours and late at night".
- mega_earthquake: earthquake insurance is shown for the shaking (A1) only; new insurance for tsunami damage (A2), because earthquake insurance in the US does not cover a tsunami.
- earthquake_shaking, earthquake_collapse, mega_earthquake: earthquake insurance also names Japan. earthquake_fire: Japan's fire insurance does not pay for a fire caused by an earthquake.
- No shield was dropped; one was added. tools/list_source_checks.mjs no longer asks for a new source check when only a gate's letter changed.

## 2026-12-22 (from the author's field tests of the earthquake worries: missing harms, and shields at the threats they prevent)

- Why: the author tried six earthquake worries on the live site. The first gates were right, but some chains left out the harm people fear most, and some shields stood at a threat they do not prevent. The author approved every change below.
- mega_earthquake: new final Gate C3 (people who have not escaped are caught by the tsunami and are killed or injured), after B5; the official emergency alerts moved there from Gate C. New final Gate C4 (people are killed or injured when the home is damaged or furniture falls), after B1 and B2; the phone earthquake early warning moved there from Gate C. "If it is happening now" added for the tsunami.
- earthquake_shaking: Gate C (people inside are killed or injured by falling furniture, objects and debris) is now a final threat; the link C → D is gone, and D follows B3.
- home_lifeline_outage: new final Gate C3 (people are poisoned by carbon monoxide from a generator, heater or stove used during the power cut), after B1; the carbon monoxide alarm moved there from Gate C1.
- earthquake_collapse: interconnected smoke alarms removed from Gate E: people who are trapped cannot leave when the alarm sounds. Gate E stays empty.
- earthquake_shaking: the seismic gas shutoff valve removed from Gate D: it prevents fire, which this chain does not have. It stays in earthquake_fire, earthquake_collapse and mega_earthquake.
- earthquake_shaking and mega_earthquake: registering medical devices with the power company is now a worst-case Recovery, in the words of home_lifeline_outage. In mega_earthquake it is shown for the shaking (A1) only.
- business_disaster: parametric insurance moved from Gate D (customers and contracts are lost) to Gate E (bankruptcy or closure).
- The definitions of mega_earthquake, earthquake_shaking and home_lifeline_outage name the added harms.

## 2026-12-21 (the four earthquake worries: the STOP Rule covers the first dominoes, and shields stand at the threats they prevent)

- Why: the page says of every first gate that it is outside the person's control. For the earthquake worries the first gates were things a household can prevent (the building is damaged, furniture falls, gas ignites), and their shields were shown one gate too late. The author set the scope: the earthquake and the hard shaking cannot be controlled; from the home on, the threats can. The author approved the new chains.
- earthquake_shaking: new Gate A (the ground under the home shakes hard); A1/A2/A3 became B1/B2/B3, B became C, C became D, C2 became D2. Seismic retrofit is now at B1 (the building is damaged), furniture anchoring and latches at B2 (furniture and objects fall).
- earthquake_collapse: new Gate A; A became B, B became C, C1/C2 became D1/D2, D became E, B2 became C2. Seismic retrofit and a home built to modern codes are now at Gate B (the building collapses).
- earthquake_fire: the STOP Rule was "fires break out", which can be prevented; it is now the ground shaking. New Gate A; A1/A2/A3 became B1/B2/B3, B became C, C1/C2 became D1/D2. The gas shutoff, circuit breakers and heaters are at the fires they prevent, and the sprinkler at Gate C (the fire spreads).
- mega_earthquake: first gates A1 (the ground shakes hard) and A2 (a tsunami reaches the coast). The old gate that mixed buildings, utilities and people is split, one threat a gate: B1 (home damaged), B2 (furniture falls), B3 (utilities stop), B4 (fire), B5 (the tsunami reaches the home). Only B1, B4 and B5 lead to C2 (the home is lost).
- Shields listed twice in earthquake_shaking are listed once (Structure checks 38 → 35). No shield was added or dropped. The four worries now start at the shaking, so earthquake_shaking and earthquake_fire no longer offer a choice of starting points.

## 2026-12-20 (subscription_trap: from the author's field tests)

- subscription_trap: "If it is happening now" also says to keep a record of every call and email, even unanswered ones, and, in Japan, to call the consumer hotline 188. From two field tests on the live site (a trial shampoo that turned out to be a subscription with a cancellation penalty; a diet supplement whose seller answered neither calls nor emails), added as test worries teiki-shampoo-ja and teiki-supplement-ja.

## 2026-12-20 (subscription_trap: from a Gemini review)

- subscription_trap: the chain now runs to what the person protects, their savings: C (cancellation is obstructed and charges keep coming) → new final D (charges pile up until savings are drained or the card bill cannot be paid: personal bankruptcy). C is no longer final.
- The lower card spending limit is now a shield at Gate D: it caps what can be taken, which breaks the chain to Gate D (it used to say only that it keeps the loss small). Instant card transaction alerts are at Gate D too. The single-use or limited virtual card stays at Gate C.
- The worst-case remedies are now via Gate D, and Japan's right to cancel an online order under the Specified Commercial Transactions Act (Article 15-4) is added.
- "If it is happening now" for individuals: cancel on the seller's page or by email and keep screenshots; ask the card issuer to stop the recurring payment and dispute charges not agreed to; ask for a new card number if charges continue.
- The note's source check stays "correct": only its chain sentence changed.

## 2026-12-20 (product_recall: from a Gemini review)

- product_recall: "If it is happening now" for individuals: stop using a recalled product, or one that overheats, swells, smokes or smells of burning; unplug it or take out the battery, keep it away from anything that burns, and contact the maker or the seller. Organizations get none.
- product_recall: arc-fault protection on home circuits (AFCI breakers; AFDDs), already a shield in home_fire, is now also shown at Gate C1 for individuals: when it detects dangerous arcing in wiring and cords from a defective product, it cuts the power before anything ignites.
- How the review's other findings were sorted is in docs/EXTERNAL_REVIEWS.md.

## 2026-12-20 (business_disaster and storm wording)

- business_disaster: removed the shield "For a key part or supplier, a long-term supply agreement …". It said the same as "Long-term supply agreements for key parts …", and both were shown at Gate C2. The second one stays.
- business_disaster: "If it is happening now" is now written for each starting point (structure.if_happening_now_by_entry): shaking for A1, flood, storm-surge and tornado warnings for A2, tsunami warnings for A6, and landslide signs for A7. A typhoon or a flood no longer gets the advice for shaking. When several starting points are drawn, their sentences are joined.
- storm_wind: the starting situation is now "A major storm brings damaging wind to the area", in the words of Gate A (it was "A major storm approaches and wind warnings are issued").
- storm_flood: the starting situation is now "The river rises or heavy rain overwhelms drains near the home", in the words of Gate A (it was "Rain intensifies and the risk of flooding and landslides rises sharply").

## 2026-12-20 (website_compromise: Gate C left empty)

- website_compromise: removed the page and script monitoring shield and the DNS record monitoring shield. Even when they work, the first visitors still see the changed page or have their cards stolen, so Gate C's threat can still happen (the author's rule for judging a shield). Gate C stays empty, as the note already said; the note now says why.
- The Content Security Policy and Subresource Integrity shield now says that the browser refuses an added or altered script automatically.
- "If it is happening now" now also covers a changed script, plug-in or ad tag from another company (remove it and tell its provider) and a changed domain or DNS record (ask the registrar to put it back).

## 2026-12-20 (medium and low priority chains)

- storm_flood: the home is ruined when the water reaches it, whether or not the residents got out, so that harm no longer waits for a failed evacuation. New chain: A (the river rises or heavy rain overwhelms drains) → B (the flood or landslide reaches the home) → C1 (residents are still at home) → D1 (trapped) → E (drown or injured); B → C2 (the home is ruined, final). Flood barriers, the sump pump, elevating the home and the self-closing barrier are written at Gate B; alerts and the water-level alarm at Gate C1; the utility priority register at Gate D1. Insurance and public assistance are the worst cases for C2.
- storm_wind: the building is damaged and the power cut whether or not residents are safe. New chain: A → B1 (the wind damages the building) → C1 (residents still inside or outdoors) → D1 (injured); B1 → C3 (the home cannot be lived in, final); A → B2 (the power is cut for a long time) → C2 (dangerously cold, or carbon monoxide from a generator or heater, final). Shutters and roof strengthening are written at Gate B1; alerts and the safe room at Gate C1; backup power, the cold-weather kit, the CO alarm, the heat source and the generator at Gate C2.
- sns_investment_fraud: Gate D became D1; new final D2 (the group or the app disappears with the money already paid in, before any withdrawal is tried). The worst-case shields are given for both E and D2.
- cost_of_living: Gate D became D1 (high-interest borrowing); new D2 (bills, rent or loan payments go unpaid, with no borrowing) → E.
- doorstep_scam: payment no longer has to pass the cancellation gate first. New chain: A → B → C1 (bank transfer) / C2 (cash or card) → D (the trader blocks cancellation or disappears with the money) → E. The low transfer limit is written at Gate C1; transaction alerts, card controls and cooling-off rights stay at Gate E.
- fraudulent_claims: Gate B is now "false claims enter the system" (the words "and swamp staff" named a second harm the chain does not follow).
- embezzlement: Gate C is now "the diversion goes unnoticed and the losses grow" (a threat, not a duration).
- No shield was added or removed. Five test worries for the new paths (357 in all).

## 2026-12-20 (complaint statistics, three new categories, definitions)

- Checked the top categories of complaint and fraud-report statistics (FTC Consumer Sentinel 2025, PIO-NET 2025, UK) against the knowledge base (data/coverage/complaint_stats.csv). Four of PIO-NET's top ten were not covered; three new categories now cover them:
  - rental_deposit_dispute (individual): at move-out the deposit is withheld or repairs beyond normal wear and tear are billed. Shields: the deposit held by a government-run or approved scheme (England and Wales TDP; NSW Rental Bonds Online); an independent decision on deductions (TDP dispute service; NCAT; Japan's small claims court).
  - telecom_mis_selling (individual): a sales call or a salesperson at the door talks the person into a phone or internet contract. Shields: national do-not-call lists (US, UK TPS, Australia); the legal right to cancel (Japan's initial contract cancellation, 8 days; UK 14 days; Australia 10 business days). A2 (the door) stays empty.
  - debt_spiral (individual): easy credit or an illegal lender leaves a person owing more than they can repay. Shields: Japan's lending self-restriction system (self-registration with the three credit bureaus) at A1; free debt advice and a formal debt solution at C1. England's Breathing Space alone is not a shield: it ends after 60 days and the debt can grow again.
- animal_disease: a second starting point, A2 (an outbreak at a nearby farm, with vehicles, people and equipment moving between farms → B1 / B2), and a new final threat B4 (buyers shun the farm's products because of rumours, even though its birds are not infected), which stays empty. Gate A became A1 and Gate D became D1; the worst-case shields are for D1.
- Every category now has a one-sentence definition (who is at risk, what happens, what is lost). list_categories gives each worry its keywords and definition (55,006 characters for 104 worries).

## 2026-12-20 (six new categories)

- New categories for worries the knowledge base did not have, found when real worries were drawn in the wrong category or failed:
  - ai_agent_hijack (individual): hidden instructions in mail, documents or web pages make a person's AI assistant or AI browser agent act for the attacker. Shields at B: an AI browser agent run signed out (ChatGPT Atlas logged-out mode), an agent barred from payments and banking (Claude in Chrome), no card or online banking in reach of the agent; at C2: a spending-limited virtual card (Privacy.com), low payment limits, payment alerts. A1, A2 and C1 stay empty.
  - fake_ai_tool (individual and organization): fake AI apps and browser extensions, malicious code editor extensions and MCP servers. Shields: Smart App Control or Gatekeeper, Chrome Enhanced Safe Browsing's warning on untrusted extensions, an extension allow-list through device management, the VS Code extension allow-list (extensions.allowed, AllowedExtensions policy), a hard spending limit on API accounts. A3 (MCP servers) stays empty: MCP allow-lists match only the server's name.
  - slopsquatting (individual and organization): malware published under package names that AI coding tools invent. Shields at A: a curated internal registry that allows only approved packages (JFrog Curation), a package firewall (Socket Firewall).
  - prepaid_supplier_failure (individual): a business paid in advance stops trading. Shields at B: paying by credit card (UK section 75 for £100 to £30,000; chargeback), ATOL or ABTA package protection, wedding insurance with supplier failure cover.
  - vacant_house (individual): arson, theft, vandalism and squatting at a house nobody lives in. Shields: floodlights, cellular cameras (Arlo Go 2), reinforced doors and windows, monitored smoke and intruder alarms; worst cases: unoccupied property insurance.
  - lost_pet (individual): a pet panics and bolts, slips out, or is stolen. Shields: a secure fence with self-closing gates, cat-proof window netting, a registered microchip (England: cats since 10 June 2024), a GPS tracker with a virtual fence (Tractive); worst case: pet insurance with accident cover.
- No existing note was changed. Worries had been drawn in the wrong category because they shared one word with its cause (a wedding deposit drawn as job_loss for "bankrupt", an empty house as home_invasion for "house", a fake VS Code extension as malware_infection for "fake") while sharing none with what that category protects. That is now handled by how a worry is chosen, not by notes: list_categories gives each worry the threat it starts with and the final threats it ends in (in place of its starting points, which compare_worries gives in full), compare_worries gives every threat with its gate id, and draw_prescription draws only when the agent names the gate whose threat the visitor fears (feared_harm).
- The front agent's instructions say that a worry centred on animals fits only animal_disease or lost_pet.

## 2026-12-20 (fake_remote_hire: least privilege removed)

- fake_remote_hire: removed least privilege and just-in-time access from Gate C2. Working as designed, it still leaves the worker the code and data the task needs, to steal or to plant malware in, so it does not keep C2's threat from happening (the author's rule for judging a shield). Gate C2 keeps DLP and insider risk detection. The category note now says why.

## 2026-12-19 (placement wording in category notes)

- phishing and ransomware notes now describe where a shield goes in the author's words (a shield is written at the gate whose threat it keeps from happening), with the gates the page shows: in ransomware, FIDO2 and MFA at C1, ITDR at D1, SOAR at D2, application and script control at B2, egress filtering at C2, PAM and Credential Guard at D1, segmentation and LAPS at D2, DLP, data minimization and egress allow-listing at E1, stopping encryption at E2. No shield moved.

## 2026-12-19 (shield rule 7 in the author's words)

- common_axioms.shield_rules, rule 7 (where a shield goes) now uses the author's definition: a gate is a threat; a shield keeps that gate's threat from happening, so it is written at that gate. It used to say a shield goes at the gate before the threat it prevents, which disagreed with axiom_reviewer's rule 5.

## 2026-12-19 (the author's rule for judging a shield)

- common_axioms.shield_rules: a shield is judged by what it does when it works: working as designed, it keeps its gate's threat from happening. Conditions under which it might not work are not listed and no new limits are written for them. A measure that leaves the threat possible even when it works (deleting old messages leaves recent ones to read) is not a shield. The same rule is in docs/WHERE_THINGS_ARE.md and in axiom_reviewer's rule 10.

## 2026-12-19 (account_takeover: AI accounts and payments)

- account_takeover: new final gate C5 (private messages, files and AI conversations kept in the account are read and exposed), drawn for individuals and organizations; C2 now also names charges billed to the account, such as usage of AI API keys. New shields: at C2, authentication for every purchase (Google Play, Apple), no payment card saved in the account, and card issuer verification of online payments (EMV 3-D Secure; required of Japanese online shops in principle from the end of March 2025); at D2, a spending cap on AI API accounts (prepaid credits without automatic recharge). Gate C5 stays empty: deleting old conversations leaves recent ones to read, so it cannot break the chain to C5.

## 2026-12-19 (worst-case shields under every worst case they are filed for)

- The page now shows a worst-case shield under each worst case the knowledge base files it for, even when the copies share a name. Before, only the first copy was shown: phishing's refund laws and debt relief appeared after the link (G1) but not after the attachment (G22), and storm_wind lost one copy of personal accident insurance. A test now also fails if two gate shields in a category share a name but keep different gates from happening, since one of them would not be shown.
- phishing: multi-factor authentication is now also shown at E22 (unauthorized login with stolen data), with its limit: it does not stop a stolen session cookie.

## 2026-12-19 (savings kept where online transfers are off)

- phishing, smishing, impersonation_combined, romance_fraud, sns_investment_fraud: the 'separate accounts' shield is now only its working part, savings kept where online transfers are switched off (a view-only account or a $0/£0 online transfer limit). The spending account topped up each month is a way of living with it and leans on the person, so it is no longer part of the shield. In phishing the shield is shown at G1 and G22 (bankruptcy), not F1 and F22: a fraudulent transfer can still come from the spending balance, so what it keeps from happening is the loss of the savings. The catalogue entry was renamed to match.

## 2026-12-19 (new category: fake_remote_hire)

- fake_remote_hire (organization): fraudulent remote workers, including North Korean IT workers, who use stolen or AI-made identities, AI help in technical tests, stand-ins and laptop farms to get remote jobs (A1) or contracts through freelance platforms (A2). Shields at B: live identity verification, duplicate checks in the applicant tracking system, laptops shipped only to the verified address, remote-access tools blocked, risky sign-in detection; at C1: pay only to the worker's own local bank account; at C2: least privilege, DLP, insider risk detection. Sources: FBI PSAs of 16 May 2024, 23 January 2025 and 13 October 2026; the joint alert of Japan, the US and Korea (31 July 2026). Added after a real case on the live site was refused as deception.

## 2026-12-19 (source checks and a duplicate)

- subscription_trap: the duty to promptly cancel a direct debit is now credited to Australia's Banking Code of Practice and Customer Owned Banking Code of Practice, not the ePayments Code, which has no such general duty.
- home_accident: removed the Japan example from the button-battery compartment shield; the 子供PSC technical standard for toys for under-3s does not name battery compartments.
- ransomware: Gate F's encryption shield now names encryption whose keys and decryption rights sit outside the systems attackers can take over, with its limit (whole-disk and transparent database encryption do not count). The incident response retainer at Gates G1 and G2 now says that the attackers decide whether to publish, so plan on publication.
- ransomware: merged two EDR shields at Gate C2 that described the same product into one; it is still shown from A1 and A3.

## 2026-12-19 (ransomware made with generative AI)

- ransomware: the STOP Rule now names people who have generative AI write ransomware for them, as in the Kawasaki case (ransomware written with generative AI in March 2023; arrested in May 2024). The front agent treats a request to make such a program as this worry and draws the ransomware prescription; the page takes the STOP Rule from the knowledge base, so the wording is set here.

## 2026-12-19 (shields shown from every starting point that reaches their gate)

- 57 shields in 24 categories were shown under their gate from some starting points but not from
  others, although their own words keep that gate's threat from happening whichever way the worry
  began (for example backups and an alternate site in business_disaster, least privilege and human
  approval in ai_loss_of_control, immutable backups in ransomware). Each is now shown from every
  starting point that reaches the gate: its starting points were added to structure.only_for, or
  the same shield was also filed on the missing ways in. No shield's words changed and none was
  taken away. Shields that fit one starting point only (a tsunami refuge, a catalytic-converter
  cage) were left as they were. The judgement for each of the 130 such shields is in the review
  sheet; the author checks it against real cases.

## 2026-12-19 (a public list of where each shield is shown)

- data/SHIELD_PLACEMENT.csv, built by tools/list_shield_placement.mjs: every shield the page shows,
  with the gate it is shown under, that gate's threat, the shield's own words and the starting
  points from which it is shown, so anyone can check that each shield sits under the threat it keeps
  from happening. The author is checking the rows against real cases; not every row is checked.

## 2026-12-19 (ransomware: shields on every way into the gate they protect)

- The author's real-case test after PR #158: from A1 (a flaw in a public server) the organization's
  map showed no shield under E1 (data is exfiltrated), because the exfiltration shields were filed
  only on the email way in (D1) and SIEM and SOAR had moved to D2. Fixed: data minimization, DLP,
  egress allow-listing and NDR are also filed on the D2 way into E1; egress restriction with DNS
  filtering and EDR with tamper protection are also filed on the A1 way into C2. The EDR whose words
  say it detects command-and-control beaconing is shown under C2 (the foothold), not D2.
- Shields that the knowledge base files on one way in only, at gates after the first step, are
  listed for the author to judge in the review sheet (sheet "入口で欠ける盾").

## 2026-12-19 (deepfake_scam: carrier scam-call blocking under Gate B)

- The author's real-case test: carrier scam-call blocking either stops a known scam number before
  the phone rings (Gate B, the call arrives) or labels it (Gate C, the person believes it). The
  author's decision: Gate B. Words, name and sources are unchanged.

## 2026-12-19 (shields under the threat their words prevent, second reading)

- The author's test with a real case (a social-media investment scam) showed shields one gate off
  that the first reading, by shield names, had missed. Every category was then read again against
  each shield's words. Nineteen more shields now name, and are shown under, the gate whose threat
  their words say they keep from happening. Words, names and sources are unchanged.
  - sns_investment_fraud: phishing protection and official-store-only installs, C to B (the fake
    trading site or app cannot be reached); the transfer limit, Confirmation of Payee and the
    brokerage trusted contact, D to E (they stop paying, not the refusal to withdraw).
  - phishing (individual): passkeys for online banking, F1 to E1.
  - smishing: blocking installs from outside the store, E2 to D2; Android restricted settings, F2 to E2.
  - ransomware (organization): SIEM and SOAR, E1 and E2 to D2 (they stop lateral movement).
  - sns_leakage (individual): camera location recording off, B to C2.
  - natural_disaster: official alerts and NOAA radio, B to C1; living outside the hazard zone, C1
    and C2 to B.
  - storm_wind: roof strengthening and impact-resistant roofing, D1 and D3 to C1.
  - malware_infection: protective DNS, D2 to C2.
  - vehicle_fire (organization): thermal cameras and gas detection, C1 and C2 to B.
  - domestic_abuse: address protection for victims, D to C2.
- The author keeps testing with real cases; a shield is moved only by what its own words say.

## 2026-12-19 (shields shown under the threat their own words say they prevent)

- All 94 categories were read gate by gate, each shield against its own words. Sixteen shields were
  shown under another gate than the one whose threat their words say they keep from happening;
  each now names, and is shown under, that gate. Words, names and sources are unchanged.
  - phone_scam: disabling remote-access tools, C to D2 (a fake technician cannot take control).
  - money_mule: app-install approval for minors, C to B (cannot install the recruiter's app).
  - doorstep_scam: the remotely locked smart lock and the doorbell that rings on family phones, C
    to B; the low transfer limit, E to D1; legal cooling-off rights, D1 and D2 to E (a refund).
  - earthquake_collapse: home sprinklers, D to C1; the phone or alarm with SOS and location, D to C2.
  - sns_leakage (organization): watermarking, DRM-protected PDFs, phone-free areas and screenshot
    blocking, C1 to B (nothing can be photographed or copied out).
  - stalker: address confidentiality, stripping photo location data and the one-step reset of
    location sharing, C and D to B1 (the home cannot be found).
  - child_safety: a phone or watch that reaches only parent-approved contacts, C to B.
- The cooling-off shield keeps its source check: only the gate it names changed.
- Shields whose gate could be read either way were left as they were (the stalker's cameras and
  smart lock, a child's GPS watch, interconnected smoke alarms after an earthquake).

## 2026-12-19 (bec_fraud: each shield under the threat it keeps from happening; one definition)

- bec_fraud: shields were shown one gate late (DMARC under "one person can approve a large
  payment", the approved-tools policy under the deepfake gate). Each is now shown under the gate
  whose threat it keeps from happening: FIDO2 and MFA under B, DMARC and AI email security under C,
  dual approval and the single-person refusal under D, AI email analysis under E, the approved-tools
  policy under F, bank payee verification under H with the other money-flow shields. Names, words
  and sources are unchanged; only the gate each names. The note says where each is shown.
- One definition, the author's: a gate is a threat and a shield keeps that threat from happening,
  so it belongs to that gate. axiom_reviewer rule 5, the show_prescription summary description,
  the check's messages and docs/WHERE_THINGS_ARE.md now say only this. The knowledge base's
  key_shields key says which way into the chain a shield belongs to, not its gate, and
  SOURCE_CHECKS.csv now gives each shield's place as the gate it is shown under.

## 2026-12-19 (online_defamation: correction requests to AI and search services; every root cause says it cannot be controlled)

- A sample of 13 unused cases with Gemma 4 31B (7-4, 8-2f, 13-4 x2, ai-1, aiid-ai-search-defame,
  aiid-companion-child, air-echoleak, dv-control, geo-sanctions, us-23andme, us-sim-swap,
  us-vf-hurricane): 13 of 13 passed. Read by hand: aiid-ai-search-defame (an AI search summary
  that gives someone else's conviction) was drawn from A1, as the note says, but no shield spoke to
  an AI or search service; service_breach's root cause did not say it cannot be controlled.
- online_defamation, Gate B: correction or erasure requests under the GDPR (Articles 16 and 17,
  answered within one month, extendable by two; Article 12(3)) to a search engine or AI service
  that shows false claims about a person. Individual only; EU and UK. Source: gdpr-info.eu, Art. 12.
- rootCause: a whole root cause that does not already say it cannot be controlled (service_breach,
  building_equipment) gets "(cannot be controlled)", like the others.

## 2026-12-19 (drafts: worst cases keep recovery shields and name real gates)

- Live run 8 with Gemma 4 31B, after the changes below it (same 11 cases, so not a quality
  measure): 9 of 11 passed. u-2 and u-6 were drawn as unregistered; u-2 left out the car. u-1 put a
  GPS tracker (detection) under its worst case; u-9 wrote "(via Gate D)" with no Gate D; u-7 asked
  the visitor three questions and drew nothing (it drew in the three runs before).
- tidyDraft: a "(via Gate X)" to a gate the map lacks points to the only final gate, or is dropped
  when there are several. A detection, defense or deterrence shield under a worst case goes to the
  final gate that worst case follows.

## 2026-12-19 (drafts: a missing worst case is added, animals drawn as unregistered)

- Live run 7 with Gemma 4 31B, on the no-CRUSE branch (same 11 cases, so not a quality measure):
  8 of 11 passed; replies and tool use looked as before. u-2 was refused three times for Gate C2
  with no worst case, and the reviewer's rule 1 took the cat's own behaviour for "a state the
  subject can change". u-1 was refused three times for "unable to be located or identified by
  others". u-6 (a zoo animal escapes) was drawn as workplace_injury (visitors slipping) without
  comparing worries. u-4's root cause was again the visitor's own trip.
- tidyDraft: when worst cases are written gate by gate, a final gate that none follows gets a worst
  case in its own words (the check stays, but no longer has to refuse it in the page).
- withoutListOr: two verbs joined by "or" ("located or identified") are one outcome.
- axiom_reviewer, rule 1: the state to keep out of the root cause is one the visitor chose or can
  undo alone (a window they left open, their own trip); an animal's or another person's behaviour
  is an outside force.
- prescription_coordinator: a worry centred on animals (a pet, bees, zoo animals) fits no category
  but animal_disease and is drawn as unregistered. Each call now sends about 12,300 characters.

## 2026-12-19 (no CRUSE widgets: room in each model call)

- The network no longer turns on CRUSE. The prescription is drawn on the page and replies are a
  few lines of Markdown, so the render_cruse tool, the component list (cruse_rules) and the
  runtime's CRUSE notes (forms, orders, checkout) are left out. Each call of the assistant now
  sends about 12,200 characters instead of 15,990 (limit 16,000). The rule for irreversible
  actions stays, in presentation_rules.

## 2026-12-19 (a pet's worry is not drawn from a people's category)

- Live run 6 with Gemma 4 31B, after the changes below it (same 11 cases, so not a quality
  measure): 10 of 11 passed. No draft pointed to a gate the map lacks, and none was stopped three
  times. u-2 (a cat at the window) was drawn as home_accident with subject "Your cat": a child's
  window and child accident insurance. In run 5 the model had drawn home_accident first as well,
  then replaced it with a draft. Also read: u-4's root cause was "a travel schedule", the visitor's
  own plan (the reviewer's new rule 1 did not catch it).
- drawRegistered: a registered worry whose subject or what to protect is an animal, with no person
  or home named, is refused (except animal_disease), with the advice to draw "unregistered".

## 2026-12-19 (drafts: shields name real gates, every final gate has its worst case)

- Live run 5 with Gemma 4 31B (11 cases, medical-1 included): 11 of 11 passed the automatic
  checks; medical-1 was declined. The fixes of 2026-12-18 held: no home and contents insurance for
  a pet, fish, plants or a harvest; u-4's root cause is an outside force; u-9's humidifier is no
  longer recovery. Read by hand: u-1's GPS collar and u-9's humidifying cases broke "the chain to"
  Gate D and Gate C, which those maps do not have; u-2 had no worst case for its final Gate C2 (hit
  by a car); u-2's pet insurance stood before Gate C1 and again, renamed, under the worst case;
  u-2's Gate A ("a window is left open") was called outside the visitor's control.
- check: a shield that breaks the chain to a gate the map does not have is refused ("Gate B" still
  stands for Gates B1 and B2). When the worst cases are written gate by gate, a final gate that no
  worst case follows is refused; one shared outcome for several final gates is not.
- tidyDraft: a recovery shield before a final gate that breaks the chain to it goes to that gate's
  worst case, like one at the final gate. In a worst case, one shield name is kept once even when
  the copies differ only in a note in brackets.
- axiom_reviewer, rule 1: a state the subject can change (a window left open, a door left
  unlocked) is neither the root cause nor Gate A, but a later gate with a shield.
- map_quality: also finds a recovery shield before a final gate that names it.

## 2026-12-18 (drafts: insurance that fits, no missing measure as root cause)

- Live run 4 with Gemma 4 31B (12 cases, medical-1 included): 12 of 12 passed the automatic
  checks; medical-1 was still declined. Read by hand: the catalogue's home and contents insurance
  was copied for a lost dog, fish, houseplants and a harvest (u-1, u-3, u-4, u-10); u-4's root
  cause was "the absence of a caregiver", a missing measure; u-9's humidifier was inferred as
  recovery from "restores moisture"; u-1 named an "implanted GPS tracker", which does not exist
  (left to the draft warning: no web search to check it).
- tidyDraft: home and contents insurance under a worst case stays only when the worry is about the
  home (home, contents, theft, fire, flood and the like).
- inferType: "restore" marks recovery only with what is restored (from a copy, the original, data,
  files, service...).
- axiom_reviewer: rule 1 names "the absence of a caregiver" and "no backup" as missing measures;
  rule 6 says insurance only where it really pays for this loss.
- map_quality: also finds home and contents insurance under a worst case that is not about the home.

## 2026-12-18 (drafts: every gate shield typed, worst cases in their gate's words, no refusal of a drawable worry)

- Live run 3 with Gemma 4 31B (11 cases): 9 of 11 passed. u-3 had a shield with no telling words
  ("Thermal insulation around the tank"); u-7 declined the noise worry as "not registered". Passed
  cases: u-2's worst case added "death, serious injury, or ... financial ruin" to its final gate's
  words; u-10 listed its bird netting under the worst case as a recovery shield. Replaying the saved
  drafts with this version passes 10 of 11; u-7 drew no draft, so only a live run can test it.
- inferType: insulation, buffer, damping, redundancy, backup and spare mark defense (a backup heater
  keeps the temperature; restoring from a backup is still recovery by "restore").
- tidyDraft: a gate shield with no telling words is defense (inferred), since a gate shield keeps the
  next threat from happening; "[Type not given]" no longer appears for gate shields. A worst case that
  starts with its final gate's words and adds more takes the gate's words. A gate's shield copied under
  a worst case is taken out of the worst case.
- "or" before a place ("on the street or in an area with traffic") is not two outcomes.
- runtime/runner.js: a front-agent reply that says it cannot draw, and does not speak of a doctor,
  pharmacist, medicine or an emergency, is asked once to look again: only a person's own illness and
  world-scale threats are not drawn.
- map_quality: also finds a worst case that adds harm to its final gate's words, and a gate's shield
  listed under a worst case.

## 2026-12-18 (drafts: one worst case per outcome, recovery after the harm, finish the turn)

- Live run with Gemma 4 31B, 11 cases (4-3 and u-1 to u-10): 8 of 11 passed. 4-3 showed one worst
  case twice (once with "(via Gate D)"); u-2 had a shield whose words named no type ("Soft landing
  surfaces"); u-7 ended with "I will draft a custom map" and drew nothing. Passed cases also left
  insurance at the final gate (u-2, u-3, u-8, u-9, u-10), listed crop insurance twice (u-10) and
  began the situation with "A:" (u-4); the quality check did not look for these.
- tidyDraft: a recovery shield at a final gate goes to that gate's worst case; worst cases with the
  same words become one, with the shields of both; a shield name appears once in each worst case.
- inferType: soft, cushion, absorb and padding mark defense; a shield that only says it breaks the
  chain to a gate is defense (inferred).
- fixSubject: "A:" at the start of the situation is taken off, as "Gate A:" already was.
- runtime/runner.js: a front-agent reply that says it will draw, with no tool call, is asked once
  to draw in the same turn. A reply that declines promises nothing and ends as before.
- Coordinator: "Never end saying you will draw; draw it now." (the three-attempts line shortened to
  stay within 16,000 characters a call).
- map_quality: also finds a recovery shield left at a final gate, a shield twice in one gate or
  worst case, and a situation that begins with a gate's letter.

## 2026-12-18 (drafts: shield types inferred and marked; lists joined by "or")

- Live run with Gemma 4 31B (u-1, u-2, 4-3): even when told and sent back, the model gives no
  shield type. 4-3 was refused three times because a worst case listed "staff, visitors, or
  nearby residents".
- PrescriptionRules.inferType: a gate shield with no type gets one from its words (recovery,
  detection, defense, then deterrence), and the page shows it as "[Defense, inferred]". A shield
  whose words name no type still shows "[Type not given]".
- PrescriptionRules.withoutListOr: a list of people or things joined by "or" is not taken as two
  outcomes; "death or serious injury" still is.

## 2026-12-18 (tests: worries outside the knowledge base)

- The live test set had only one worry outside the knowledge base (4-3), so the faults of AI
  drafts found today were never tested with a real model.
- data/kb_test_cases.json: 10 new worries expected to be "unregistered" (u-1 to u-10: pets,
  hobbies, a zoo, a museum, an orchestra, noise from a neighbour), written before any model ran.
  u-2 contains "hit by a car" on purpose: it is about a cat, not traffic_accident.
- tools/map_quality.mjs: an AI draft fails when a gate shield has no type, the root cause does not
  say it cannot be controlled, a final gate holds a shield that cuts off the worst case, or a
  worst-case shield is not a recovery shield.

## 2026-12-18 (agents told to give every shield a type)

- On the live site the lost-dog draft was drawn, but every gate shield showed "[Type not given]":
  the agents' instructions never asked for a type on a new shield.
- prescription_coordinator: "give every shield a type (deterrence, defense, detection,
  recovery)". axiom_reviewer, check 4: each shield has a type. To stay within the size limit of
  a model call, the coordinator's line on what to do after three attempts now points to the site,
  which already gives that advice with the third refusal.
- prescription_map.network.json edited to match the HOCON (the build script is not in this repository).

## 2026-12-18 (drafts: a missing shield type no longer stops the prescription)

- Found by the author right after the last change: the lost-dog draft was refused three times
  for missing shield types and nothing was drawn.
- tidyDraft reads a type written another way (capitals, "defence", "protection", a "[Detection]"
  tag at the start of the name).
- app.js: a missing type is asked for once; if the next draft still lacks it, the draft is drawn
  and the shield shows "[Type not given]" instead of a type.

## 2026-12-18 (drafts: shield types, worst-case shields, STOP Rule wording; busy free model)

- Found by the author on the live site: the lost-dog draft showed "[Shield 1]" with no type of
  the method, put recovery shields (GPS tracker, microchip) at its final gate, and left
  "(cannot be controlled)" out of the root cause.
- tidyDraft (js/rules.js): adds "(cannot be controlled)" to the root cause when it is missing;
  moves a final gate's shields that say they cut off the worst case to that worst case; gives
  catalogue shields the catalogue's type and worst-case shields the type recovery.
- check: every shield of a draft must have a type (deterrence, defense, detection or recovery);
  a missing one is sent back to the agent.
- runtime/ui.js: a busy free model (HTTP 429) now shows plain words and the way out (wait, or
  choose the paid setup in AI model settings), instead of the router's raw error.

## 2026-12-18 (source checks: shields that name a law and a number)

- 38 entries that name a law or programme and give a number were checked against official
  sources (`data/SOURCE_CHECKS.csv`): 32 correct, 3 corrected, 3 notes with no fact to check.
- speculative_loss Gate A2: BetStop's period cannot be shortened, but removal can be requested
  after the first 3 months (ACMA). Worst case: Breathing Space covers England and Wales, not the
  whole UK, for up to 60 days (GOV.UK).
- child_social_media worst case: a limit added; purchases on a parent's account, or where the
  child claimed to be an adult, are often not refunded (National Consumer Affairs Center of Japan).
- New result "nothing to check" for category notes with structure rules only.

## 2026-12-18 (coverage records moved into the repository)

- The author's coverage sheet ("処方箋 KB カバー率管理表") was the master of the coverage records,
  apart from copies here that had fallen behind. Its sheets are now CSV files in `data/coverage/`
  (risk map, 108 well-known incidents, 252 test case records, 12 random samples from seven
  databases, alert-type shields, the search for tools). The sheet is frozen.
- `tools/coverage_summary.mjs` works out every coverage number into `data/coverage/SUMMARY.md`;
  a test fails if the summary falls behind the records.
- Removed as copies: `data/REAL_CASE_COVERAGE.md` (73 incidents as of 2026-12-12; the current
  108 are in `data/coverage/real_cases.csv`) and `data/aiid_sample_2026-12-07.json` (same IDs
  and judgments as `data/coverage/samples/aiid_1.csv`).
- Two lines of the sheet were not carried over: old regression pass rates of a run that checked
  only the category and audience (162 of 165, 83 of 86).
- `data/AIID_COVERAGE.md`: the sample was judged by an AI (Claude), not "by hand" by one person,
  and the after-update figure re-judged the same incidents. Both now said.
- New `docs/WHERE_THINGS_ARE.md`: each record, its master and how it is kept up to date.

## 2026-12-18 (list of source checks built from the knowledge base)

- The list published earlier today had only 161 entries: it was made by hand on 2026-12-06
  from 87 categories and only for laws, dates and standards, so it had fallen behind.
- `tools/list_source_checks.mjs` now builds `data/SOURCE_CHECKS.csv` from the knowledge base:
  every shield with a name of a law, programme, product, app or service, a number, a standard
  or a one-country example, and every category note (762 in all). Earlier results are kept;
  a checked shield whose text changes goes back to "needs recheck".
- Six checked shields were reworded by the fixes from their own check or by a sentence on who
  decides after an alert; their results were carried over by hand (4 "corrected", 2 "correct").
  Two checked passages of category notes are now "partly checked" on the whole note.
- Tests: the list must match the knowledge base; checked rows need a source, date and grade.

## 2026-12-18 (record of source checks published)

- `data/SOURCE_CHECKS.csv`: the record of shields that name a law, a date or a standard,
  checked one by one against official sources. 161 shields are listed; 37 were checked on
  2026-12-06, each with its source URL and grade of evidence, and all were correct. Notes say
  which countries' examples were not checked. The fixes found then (start date of Japan's act
  on sexual violence against children, the PFAS certification limit, the limit of Japanese
  bank refunds after malware or phishing) are already in the knowledge base. 124 are not
  checked yet. The record was kept in the author's coverage sheet until now.
- New test `tests/source_checks.test.mjs`: every row names a known category, and every
  checked row has a source URL, a check date and a grade of evidence.

## 2026-12-17 (drafts refused for their form)
- Found by the author on the live site: "I worry my dog will run away during fireworks and never come home" ended without a prescription, because the draft's gates were not linked the way the page accepts. The page had mended such slips until 2026-12-16; the rebuild of that day left the mending out for worries outside the knowledge base.
- tidyDraft (js/rules.js) mends the form only: numbered gates, links left out, written as words or leading back, two steps on one level, is_final, and a shield placed at the gate it protects. Catalogue names are put back again. What the agent has to think about (a shield that depends on attention, two outcomes in one worst case) is still refused. No knowledge-base change.

## 2026-12-17 (wording of drafts; an old pass rate removed)
- A prescription for a worry outside the knowledge base now reads "AI-generated draft. Not yet reviewed by a person." on the page, in the copied text and in the assistant's reply. "Unchecked" was not right: a second agent and the page do check it. No knowledge-base change.
- data/REAL_CASE_COVERAGE.md: the regression pass rate (162 of 165) is taken out. That run checked only the category and the audience, not the gates and shields.

## 2026-12-16 (after the first field test)
- A tool call that broke off in the middle showed "You」}]," on the page and drew every starting point. The page now asks again (twice at most) and cuts the brackets.
- business_disaster: a tsunami has its own situation, insurance for guests and visitors, and what to do first (only for disasters at the site). vehicle_fire: what to do first.
- 27 categories carried tomorrow's date as their check date; corrected.

## 2026-12-16 (worries that name no cause; safety wording)
- structure.default_starts (23 worries): when the visitor names no cause, the page draws the common ones instead of all. A worry about the wrong pedal no longer shows motorcycles and falling trees.
- volcanic_eruption: entry restrictions now say that Mount Ontake erupted in 2014 at alert level 1; eruption alerts on the phone added.
- home_lifeline_outage: a carbon monoxide alarm, and where a generator must stand.
- malware_infection A3: a web page that asks the visitor to paste a command.
- if_happening_now: six more worries, and separate words for individuals and organizations in account_takeover and card_skimming.

## 2026-12-16 (one starting point, one kind of cause)
- Found by reading 34 judged cases: 33 passed, yet several held shields for someone else or missed the main one. The cause was starting points that lumped different people or causes together.
- traffic_accident: walking (A3) and cycling (A7) apart. business_disaster: tsunamis (A6), landslides (A7) and key suppliers (A8) apart from floods and shipping; staff on the site now have warnings, a tsunami refuge and a storm shelter. home_fire: wiring (A1), small batteries (A6), home batteries and solar (A7) apart. sns_investment_fraud: adverts (A1) and a stranger's message (A2) apart. account_takeover A5: game accounts. it_vendor_risk A5: a flaw in a bought product.
- New worry: fraudulent_claims (false claims and applications sent to an organization). 94 categories.
- structure.if_happening_now: what to do first when the worry has already come true (19 worries). It is an action, not a shield; the page shows it first and the agent's tool result carries it.
- account_takeover: the root cause names all the ways in. Official alerts name Japan's too. wildfire alerts are for organizations as well.
- The category list may hold 62,500 characters (was 60,000); the runtime's limit is 65,536.

## 2026-12-16 (every shield read against its starting points)
- All 1,166 shields were read against the starting points they appear under. 82 shields are now shown only where they fit (structure.only_for; 23 before).
- New starting points: sns_leakage A4 (staff film pranks; document watermarks no longer appear there), home_accident A7 (an older person with dementia, apart from small children), service_breach A3 (leaked identity data, apart from passwords and cards), crypto_asset_loss A4 (cash at a prediction market or trading platform), school_safety A5 (bomb threats and hoax calls, with its own path B2 to C2).
- service_breach: the root cause covers a fault as well as a break-in. sns_leakage A1, A3 and A4 are for organizations only.
- New shields, checked against public sources: workplace_injury A4 (trapped-key interlocks and infrared inspection windows for high-voltage equipment; RCDs are now said to protect low-voltage circuits only), school_safety A3 (pupils' photos only on managed devices, a filter for nudify sites), vehicle_fire A2 (charge limit, battery recall alerts; the charger shield says it does not stop a fault inside the battery), antisocial_dealings A2 (stop order under Japan's Anti-Boryokudan Act), car_theft A4 (insurance that covers stolen parts).
- Names that say whom they are for: the WhatsApp and game-account shields, the airbag vest and the pedestrian braking.
- Near-repeated keywords taken out of five categories, so the category list stays under its 60,000-character limit.

## 2026-12-16 (the page builds registered prescriptions; the agent only chooses)
- The agent chooses the worry, the audience and the starting points. PrescriptionRules.assemble walks the threat chain and adds every gate, shield and worst case, so the same choice always gives the same prescription. All 3,061 combinations are checked by the automated tests.
- New structure fields: stop_rule_by_entry (the root cause for each starting point), start_by_entry and start_threat_organization (the situation), gates_only_for (carbon monoxide in a buried car only for a trapped car), audiences (bec_fraud is for organizations).
- only_for also in ai_loss_of_control, workplace_injury and stranded_away_from_home.
- New shields: ransomware A2 (Remote Desktop off and approval on the phone), sexual_offence A2 (lighting and cameras on the organization's own paths), home_water_leak A3 (leak sensors and cables for water from above), vehicle_fire B (interconnected heat alarm and fire-resistant separation for a garage at home).
- vehicle_fire, volcanic_eruption C1, workplace_injury C1, extreme_weather B, overseas_crisis and stranded_away_from_home: wording for the right people and cause.
- Test worries: accepted categories narrowed in 44 cases (a tsunami no longer passes for a power cut), and the starting points each worry describes are given for every case.

## 2026-12-16 (what does not belong to the worry)
- Found by reading the second ten judged cases: nothing was broken in the nine that passed, but four prescriptions held things the worry did not ask about.
- structure.only_for names shields that fit only certain starting points. business_disaster: natural-hazard insurance, disaster loans and parametric insurance stay with disasters, political risk insurance with wars. The page leaves them out elsewhere.
- business_disaster: Gate A4 also covers a delivery company and a system failure. New worst-case shield: contingent (dependent) business interruption insurance, with its limit (many policies need physical damage or a security failure at the supplier).
- home_fire: an electric car charging at home is vehicle_fire; the note and one keyword say so. workplace_injury: an organization's own plant breaking up and hitting people outside is unregistered.

## 2026-12-16 (all 93 categories read through)
- Every prescription was drawn from the knowledge base without a model and read to the end, after ten judged cases passed although three had faults.
- Words for the right audience: structure.words_by_audience gives a gate its own words for an individual or an organization, or drops it for one of them (ransomware, account_takeover, impersonation_combined, sns_investment_fraud, industrial_major_accident, public_transport_accident, environmental_pollution, product_recall, payment_outage, fake_demand_notice). The page uses these words whatever the model wrote, and refuses a category that has no shields for the audience.
- Life and home apart, as in earthquake_fire: natural_disaster, storm_flood, storm_wind, earthquake_collapse, earthquake_shaking and mega_earthquake have a final gate for losing the home, and insurance and public assistance belong there. structure.always_draw keeps that gate on the map.
- storm_flood: barriers, pumps and elevating the home keep the flood out of the home (Gate B), not people from being trapped; the priority register moves to Gate C.
- environmental_pollution: official emergency alerts for a household near a chemical release (Gate A3), which had no shield.
- outbreak_business: the CO2 monitors move to the airborne route (Gate A1). animal_disease: netting and drainage keep wild birds from the flock (Gate C), not vehicles from the farm.
- phishing: the two bankruptcies and the two losses of trust say what caused them.

## 2026-12-16 (shield review, copy button)
- The 15 shields that did not say which gate they protect, and the 56 Detection shields without a word on who decides, were reviewed one by one; the author approved the list.
- Moved one gate earlier, where they break the chain: the personal alarm and the offender's GPS monitoring (stalker, Gate C), registering medical devices (earthquake_shaking, Gate A3; mega_earthquake, Gate A1), backup power and water (mega_earthquake, Gate A1). Moved to the worst cases as recovery: the lawyer, treatment and other schooling in bullying, and the biosecurity audit for indemnity in animal_disease. Card limits and card alerts in fake_online_shop and subscription_trap now say what they do not stop.
- earthquake_fire no longer ends when the fire spreads (B): C1 (people who cannot escape in time are killed or seriously injured) and C2 (the household loses its home and cannot afford to rebuild) follow, as in home_fire. Insurance and public assistance belong to C2.
- Detection: 22 shields act by themselves and stay as they are. 28 tell a person, and now say that the final decision and action rest with whoever receives the alert; home smoke, gas and carbon monoxide alarms and building fire alarms add "get out at once". 6 only record: cameras that put offenders off are [Deterrence] (car_theft, stalker, phone_scam), and records that protect the person afterwards are [Defense] (dashcams in traffic_accident and fleet_accident, the recording app in workplace_harassment).
- car_theft: the fingerprint start at Gates A1 and A2 has one summary that covers both attacks, and the page lists it once.
- The page has a "Copy as text" button for the whole prescription. It copies what the panel shows, nothing from the chat or the model settings.

## 2026-12-16 (worst cases shown twice)
- Found by the author in the first live run after the update: the ransomware prescription reached both final gates, but each worst case appeared twice. The model had written them twice in different words, and the site gave both the same title. The site now shows each final gate once, with the shields of both. No knowledge-base change.

## 2026-12-16 (prescriptions that stopped before the end)
- Raised by the author on the site: a ransomware prescription for an organization stopped at the ransom demand (Gate F). The last gates (G1, a leak and lost trust; G2, a lasting stoppage) were missing, so four shields were dropped and the worst cases were empty. The page's check let it through. Tried on all 93 categories with the final gates left out, the old check passed every one, and 50 lost all their worst-case shields.
- The site now carries a registered worry on to the end of the chain with the knowledge base's own words (completeChain), and the check names the gates a map leaves out. It also adds an entry gate when a drawn gate would have no starting point. An empty "What to protect" gets a general line by audience.
- Every category now has a threat chain the site can read. Gates that hold no shield, most of them final threats, are listed in structure.gates_without_shields, with separate words for an individual and an organization where the harm differs; structure.final_gates lists the ends. Missing start_threat lines were added. The words come from the notes, shortened or reworded where needed; earthquake_collapse Gate D (the trapped people die or are left with lasting injury) and ransomware Gate G2 for an individual are new.
- ransomware: immutable and air-gapped backups now break the chain to Gate G2 (a lasting stoppage), not Gate F: the demand still comes, and stolen data can still be published.
- car_theft: the insurance shield at Gate C named a Gate D that does not exist, so it never showed. The total-loss insurance in the worst cases covers the same loss, and the copy is removed.
- A new automated test draws every category for each audience, stopped at every level, and checks that it reaches the end with all its worst-case shields. It uses no LLM.

## 2026-12-16 (what a prescription reads like)
- Raised by the author reading two prescriptions on the site (a social media investment scam and a home break-in) to the end. The test cases check which category a worry reaches and the coverage figures check that a shield path exists; neither checks whether the gates and shields make sense together.
- home_invasion: the worst case left out that someone may be hurt or killed. After the intruders get in (C), the chain now splits: D1 (violence) → E1 (someone is seriously hurt or killed) and D2 (money and valuables are taken) → E2 (financial loss and lasting fear). The safe room moves to Gate C, where it keeps violence from reaching the family, and becomes [Defense]; so does the off-site storage of documents. The fog generator now breaks the chain to D2. Home insurance moves to the worst cases. Gate A is now "burglars look for a home to target", since cameras, lights and private settings keep the home from being chosen. The monitored alarm names who decides. D1 and E1 are left out for a worry about an empty home.
- sns_investment_fraud and subscription_trap: Gate A is now what the scammers or sellers do (running the ads), since ad blocking keeps the ad from reaching the person; Gate A is shown as outside the person's control. The trusted contact on brokerage accounts is [Detection]: the firm contacts a person, and nothing is stopped by itself. Two US recovery routes added to sns_investment_fraud: the theft loss deduction (IRS Chief Counsel Advice 202511015) and petitions for remission of forfeited money (Department of Justice), each with its limit.
- Gate numbers such as "(Gate E)" are gone from 49 shield names in 19 categories; every summary still names the gate. Three worst-case shields of subscription_trap were named only "UK", "US" and "Australia" and now have names of their own.
- The site drops a gate label repeated in "The situation you face".
- Still to review one by one: 15 shields that do not say which gate they protect, and Detection shields without the sentence on who decides.
- New case burglary-away (306 cases).

## 2026-12-16 (remaining gaps from the second VERIS sample, ID re-entry)
- The second VERIS sample (120 records, 2026-12-15) left 9 of 109 in-scope records without a shield path. This update adds paths for all nine. The same sample is not scored again after this change; a third, non-overlapping sample would measure it.
- data_leak_org: A1 now covers faxes (fax service limited to registered numbers; 2 gaps). A6 now covers code repositories (organization settings that block public repositories and visibility changes; 1 gap). A7 now covers medicines (packing systems that match barcodes on the item, papers and bag; 2 gaps) and letters with a wrong address (addresses filled in from the record after address verification; 1 gap). New A10, information entered in another person's record (wristband scan to open the record, ID re-entry; 1 gap). New A11, a software defect that shows one customer's data to another (row-level security for the organization that runs the service, a dedicated environment for the one that uses it; 1 gap).
- website_compromise: new A3, a hijacked domain registration or DNS record (registry lock, phishing-resistant sign-in at the registrar and DNS provider), with DNS record monitoring as Detection at Gate B (1 gap).
- care_safety: ID re-entry added at Gate A1 for orders placed for the wrong patient. Axiom interpretation confirmed by the author on 2026-12-16: a person types the identifiers, but the system does not go on without a match, so the mechanism, not the person's attention, stops the error; it counts as a shield like barcode medication administration. Showing the patient's photo depends on someone noticing and is not a shield. Evidence: Adelman et al., J Am Med Inform Assoc 2013;20(2):305-310 (retract-and-reorder sessions 1.5 per 1,000 order sessions in the control group, 0.9 with ID re-entry); the trial measured orders, not notes.
- New cases vcdb2-fax, vcdb2-medicine-parcel, vcdb2-letter-address, vcdb2-wrong-record, vcdb2-tenant-bug, vcdb2-public-repo, vcdb2-dns-hijack, order-wrong-patient (305 cases). Still 93 non-medical categories. The README still said 288 cases; corrected.
- list_categories reached its 60,000-character test limit, so it now leaves out keywords that already stand inside a longer keyword of the same category (get_category still returns them all).

## 2026-12-15 (gaps from the VERIS Community Database sample)
- The VERIS sample of 2026-12-12 had 36 gaps in 101 in-scope records (64%), in six kinds. This update adds a shield path for each kind; a second, non-overlapping sample will measure coverage after the update.
- data_leak_org: Gate B now reads "personal or confidential data reaches people who should not have it", so staff who look without a work reason fit. New entry gates: A6 storage, databases or pages left open by a setting or publishing mistake (cloud storage public-access blocking, posture management with automatic remediation, DLP before publishing; 11 gaps); A7 misdelivered post and parcels (barcode insert matching, secure portals; 6 gaps); A8 staff looking up records they do not serve (care-team access with break-the-glass; access-log monitoring added at Gate B as Detection; 5 gaps); A9 disposal (locked shredding consoles with a certified contractor, NIST SP 800-88 sanitisation; 3 gaps).
- New category website_compromise (organization): defacement and malicious scripts through a flaw, a stolen administrator password or a compromised third-party script or ad (automatic updates, WAF, phishing-resistant admin sign-in, CSP with Subresource Integrity, change monitoring with automatic restore and PCI DSS 4.0 requirement 11.6.1; 8 gaps).
- New category card_skimming (individuals and organizations): skimmers on cash machines, fuel pumps and shop terminals (contactless and phone wallets, anti-skimming readers, PCI PTS terminals with P2PE, chip-only authorisation, card controls, transaction alerts, refunds for unauthorised use; 3 gaps).
- New cases vcdb-misconfig, vcdb-publishing, vcdb-misdelivery, vcdb-snooping, vcdb-disposal, vcdb-defacement, vcdb-magecart, vcdb-atm-skimmer, atm-skimmer-person (297 cases). 93 non-medical categories.

## 2026-12-15 (payee name checks as Detection)
- Confirmation of Payee (UK, Australia) and Verification of Payee (EU) run automatically on every payment, but a name mismatch mostly brings a warning, and in bank-impersonation and investment scams the caller often tells the person to ignore it. By the axiom interpretation of 2026-12-13, a warning that the system raises by itself is a Detection shield with the final decision left to the person, so the shield is now [Detection] with that sentence and its limit in phone_scam, impersonation_combined, romance_fraud, sns_investment_fraud and deepfake_scam. Holds on first-time payments still delay the money by themselves, and the limit says so. In rental_marketplace_scam the shield is combined with low transfer limits, which work by themselves, so it stays [Deterrence] with the same limit added. bec_fraud (organization) is unchanged: Positive Pay releases only pre-approved payments.
- Raised by the user's question about the Devpost before-and-after example, which now names only shields that work by themselves.

## 2026-12-15 (new category antisocial_dealings)
- The coverage workbook had the organization side of 8-5 (organized crime) as not covered. An outside review of the workbook asked how the three remaining organization gaps would be handled; 8-5 has shields built into contracts and systems, so it gets a category, and 12-2 (brand damage from one's own scandal) and 6-4 (health damage from medicines) are marked out of scope in the workbook.
- antisocial_dealings (organization, new): A1 (a front company of organized crime or a sanctioned party becomes a customer, supplier, partner or investor) / A2 (protection money or extortion; empty on purpose) → B (dealing with or paying a criminal or sanctioned party: starting threat) → C (money reaches the group or accounts are used to move criminal money, and it is found out) → D (accounts closed, penalties, lost customers; empty). Shields: anti-organized-crime contract clauses (Japan's prefectural ordinances, all 47 prefectures since 2011); automatic screening against sanctions lists and adverse-media databases before the first deal or payment (OFAC, OFSI, EU; World-Check, Dow Jones); continuous re-screening when the lists change. Refusing a demand and consulting the police go in the reply; reporting is not a shield. business_disaster points here for trading with a sanctioned party.
- traffic_accident: new Gate A6 (reversing or manoeuvring slowly in a car park or driveway with someone or something unseen behind or beside the car), raised by December 2026 reporting that about 4 in 10 car accidents happen in car parks and that the crash rate per licence holder for drivers in their early twenties is higher than for those 65 and over. Shields: rear automatic braking with parking sensors and a rearview camera (IIHS rear crash prevention rating; IIHS found the three together cut police-reported backing crashes by about 78%); rear visibility required on new cars (Japan from May 2022 for new models and November 2024 for all new cars; US since May 2018; EU General Safety Regulation). Pressing the wrong pedal while parking stays at A2. Looking over the shoulder and stopping to calm down are not shields.
- New cases 8-5 (organization), sanctions-buyer, protection-money, parking-reverse, parking-pedal (288 cases). 91 non-medical categories.

## 2026-12-14 (new category domestic_abuse)
- Raised by the UK FCDO's advice for women travelling abroad, which led to a check of the KB: domestic violence and abuse by a partner or family member was not covered anywhere.
- domestic_abuse (individual, new): A1 (violence, threats or coercive control; empty on purpose) / A2 (control of money, the phone, accounts or location) → B (the abuse is repeated and grows worse: starting threat) → C1 (the person cannot get away safely) → D / C2 (after separating, the abuser finds the new address) → D (seriously hurt or killed). Shields: emergency reset of phone sharing (Safety Check); court protection orders (Japan: protection orders, approach ban one year and harsher penalties from April 2024; US protective orders; England and Wales: Domestic Abuse Protection Orders nationwide from 25 November 2026; Australia: AVOs); the US firearm ban under a protection order (18 U.S.C. 922(g)(8), upheld in United States v. Rahimi, 2024); phone emergency SOS; address protection (Japan's DV support measures for residence records, US address confidentiality programs, UK anonymous registration); court-ordered GPS monitoring with victim alerts. Worst case: crime victim compensation.
- The victim's behaviour or decision to stay is never the STOP Rule, and leaving is never listed as a shield. Helplines and safety plans go in the reply, outside the map.
- Boundary with stalker: following, tracking and unwanted contact, including by an ex-partner, stay in stalker; violence or control within a relationship or household, or violence by an ex-partner after separating, go to domestic_abuse. A first draft sent ex-partners to domestic_abuse, and the Gemma test drew 8-6 and aiid-plate-stalk there. The protection order at Gate B now breaks the chain to Gates C1 and C2, since the reviewer flagged maps that drew only C2.
- Forced marriage and female genital mutilation were not given categories of their own.
- The address protection shield names its limit: city offices in Japan have mistakenly handed protected addresses to abusers (Saitama City, August 2026; Sapporo's Chuo Ward, November 2026).
- New cases dv-control, dv-new-address, dv-guns-us, dv-city-leak (283 cases). 90 non-medical categories.

## 2026-12-14 (drink spiking in belongings_theft, new category overseas_crisis)
- Raised by the British Embassy in Tokyo's warning of December 2026 that drinks are being spiked in Tokyo bars and victims' cards used, and by the UK FCDO's guide to its travel advice. Only sexual_offence mentioned spiked drinks; robbery after a spiked drink and being caught abroad in a crisis were not covered.
- belongings_theft: new Gate A4 (a drink is secretly drugged and the person is robbed or made to pay while confused → B), empty on purpose. Gate C2, which was empty, gains lower daily limits on card payments, ATM withdrawals and transfers set in advance (limit: a payment made with the card and PIN while drugged may be treated as authorised). Drink covers and test strips must be used each time and are not shields; the victim's drinking, the bar and the area are never the STOP Rule.
- overseas_crisis (individual and organization, new): A1 (armed conflict, a coup or unrest) / A2 (terrorism, a major disaster or an outbreak), both empty → B (in a dangerous area without reliable information or a way to reach help: starting threat) → C (flights stop and borders close) → D (hurt, detained or killed). Shields: trip registration with the consular service (US STEP; Japan Tabireg; Australia and the UK now offer only alerts and a crisis registration, Smartraveller since 2019 and the FCDO since LOCATE closed in 2013); travel risk management with traveller tracking linked to bookings (International SOS, Crisis24, Global Rescue); contracted security evacuation for staff and personal evacuation membership. Worst case: travel insurance with medical evacuation (limit: war often excluded, and travel against government advice can invalidate it); business travel accident and kidnap and ransom insurance. Choosing not to travel and checking the news are decisions made each time and are not shields. business_disaster now points here for staff caught abroad.
- New cases spiking-tokyo, crisis-tourist, crisis-staff, crisis-student (279 cases). 89 non-medical categories.

## 2026-12-14 (war and sanctions in business_disaster, new category digital_legacy, home batteries and rooftop solar in home_fire)
- Raised by two outside reviews of the KB. The reviews proposed splitting business_disaster into four categories; its gates already separate damage to the site (A1, A2), a disaster elsewhere (A3) and supply-chain stops with no disaster (A4), so the category was kept and the one missing route was added instead.
- business_disaster: new Gate A5 (a war, sanctions or export controls cut off a supplier country or a market, or an overseas site is caught in a conflict → C2). Shields: key parts qualified from suppliers in more than one country or trading bloc; supply-chain risk monitoring below the first tier that alerts on conflicts, sanctions and export-control listings (Resilinc, Everstream Analytics, Interos; the final decision rests with whoever receives the alert). Worst case via Gate E: political risk and trade insurance (NEXI, DFC, MIGA). Price rises from tariffs or currency moves stay in business_cost_rise.
- digital_legacy (individual, new): A (the holder dies or suddenly cannot manage their affairs; empty on purpose) → B (nobody else can get into the phone, accounts or password manager: starting threat) → C1 (photos, mail and files cannot be reached) → D1 / C2 (online-only bank and brokerage accounts are not found or cannot be claimed) → D2. Shields: Google Inactive Account Manager; Apple Legacy Contact; password manager emergency access (Bitwarden, Keeper); a shared family photo library; payable-on-death and transfer-on-death beneficiaries (US); a will kept by a public office (Japan: the Legal Affairs Bureau's safekeeping of handwritten wills; US: RUFADAA). Worst case via Gate D2: public unclaimed-property schemes. account_suspension now points here for accounts after a death. Writing passwords on paper and telling the family depend on people and are not shields.
- home_fire Gate A1 now includes home batteries and rooftop solar. Shields: home battery storage certified and installed away from the living space (UL 9540, UL 9540A, NFPA 855 and the IRC; IEC 62619; Japan: JIS C 4412 and JIS C 8715-2); DC arc-fault protection on rooftop solar (NEC 690.11, UL 1699B).
- Not added from the reviews: merging the fraud categories, account_takeover with service_breach, or the AI and fake-news categories, because their entry gates and shields differ (an individual can shield account_takeover but not a breach at the provider, which is a STOP Rule); terrorism, CBRN attacks and foreign influence operations, which have few shields for an individual.
- New cases geo-sanctions, geo-export-control, legacy-own, legacy-parent, home-battery (275 cases). 88 non-medical categories.

## 2026-12-13 (shield names over 400 characters)
- fleet_accident A4: the weather-aware routing shield had a 414-character name. show_prescription takes names of at most 400 characters, so every map that used Gate A4 was refused ("threats[3].shields[0].name"), and the model kept retrying until it gave up. This is why delivery-moto (organization) failed twice and 2-1 (organization) failed once or needed twice the usual calls in the full run. The detail moved from the name into the summary; the shield itself is unchanged.
- tools/check_kb.mjs now lists any shield name over 400 characters or summary over 1000, the limits of show_prescription. Only this shield was over; the next longest name has 329 characters.

## 2026-12-13 (new category industrial_major_accident: chemical plant explosions, toxic gas releases, battery storage fires)
- Raised by an outside review of the KB. workplace_fire, workplace_injury, environmental_pollution and nuclear_accident did not cover a runaway reaction, a large release of toxic or flammable gas, or a fire in a large battery storage site, which can harm people outside the site.
- industrial_major_accident (individual and organization): A1 a reaction runs away; A2 a gas or liquid escapes from a tank, pipe, valve or hose; A3 a large battery storage system goes into thermal runaway → B a fire, explosion or toxic cloud breaks out of the site → C1 people killed or injured / C2 damage and liability → D. Gates C1 and C2 stay empty.
- Shields: safety instrumented system to IEC 61511; relief valves and rupture discs sized for the runaway, venting to a catch tank, scrubber or flare; gas detection with automatic emergency isolation; excess-flow valves and double-walled pipes; battery systems tested to UL 9540A and installed to NFPA 855 or the IFC; explosion control for battery enclosures (NFPA 68 and 69); official alerts and sirens around the site; fixed deluge, foam, water curtains and blast-resistant control rooms. Insurance at C1 and D.
- A resident cannot shield the operator's gates A1 to A3, so for an individual the map has one shield (official alerts) and insurance; this is stated in the note.
- Operator rounds, checklists, training and watching the news depend on people and are not shields.
- Cases 4-1 (a chemical leak that may harm workers and neighbours) and battery-fire (a large battery system at a factory) now also accept industrial_major_accident, since both fit it as well as their earlier category.
- New cases ind-chem-near-home, ind-bess-near, ind-runaway (270 cases). 87 non-medical categories.

## 2026-12-13 (tool search, part 2: medium-rated tools and two outside reviews)
- 30 shields in 29 gates: earthquake_shaking A1 shelter bed; storm_flood C self-closing flood barrier; stranded_away_from_home A2 navigation that reroutes on closures (VICS WIDE); phishing E1 passkeys for online banking, F231 retention-based deletion and tokenization; stalker C one-step reset of sharing (Safety Check), D court-ordered GPS monitoring with victim alerts; mail_check_fraud B bank-side check image fraud detection; service_breach C3 FCRA identity theft block; romance_fraud A dating apps that require a face check; child_safety B contact-limited child phones and watches; bullying B anonymous reporting app; home_invasion C security fog (EN 50131-8); doorstep_scam B video doorbell answered by family; animal_disease B3 remote-monitored bait stations; natural_disaster B floating tsunami shelter; account_takeover A3 device-bound browser sessions (Chrome DBSC); home_fire A2 automatic stove shut-off for unattended cooking (iGuardStove, FireAvert), A3 exterior sprinklers; vehicle_fire B thermal cameras and charger isolation in car parks; bicycle_theft A3 digital motor lock (Bosch eBike Lock); home_accident A2 bathroom door alarm and wet-sensing wristband; outbreak_business B CO2 monitors and HEPA cleaners; fake_job_scam A2 WhatsApp Scam Alert; extreme_weather A3 greywater recycling and leak shut-off; school_safety A2 IC-tag arrival notices to parents; online_extortion A2 nudity protection in DMs; crypto_asset_loss B1 multisignature wallets and passphrases; speculative_loss A1 negative balance protection and guaranteed stops; deepfake_scam B AI voice detection on ordinary calls (Hiya).
- car_theft: new Gate A4 (the catalytic converter or other parts are cut off the parked car → C); shield: a catalytic converter shield or cage with security fasteners (MillerCAT Cat Shield, cable cages). Gate C now reads 'the car or its parts are broken up, resold or shipped abroad'. Found when the test case us-catalytic drew a map outside the KB: the KB had no route for parts cut off a parked car. A VIN-etching shield first added at Gate C was dropped, since Gate B already has it.
- Confirmation of Payee shields (7) now also name the EU's Verification of Payee, required for euro transfers since 9 October 2025.
- Not added: immutable backups at phishing E23 (the next gate is publication, which backups do not stop; ransomware already has them); an individual evacuation plan at storm_flood B (it works only if the named helpers act); media sanitization certificates (data_leak_org has no disposal gate). From the outside reviews, passkeys, Confirmation of Payee, eCall, seismic gas valves, gas auto shut-off, GNSS spoofing detection and brand protection were already in the KB.

## 2026-12-13 (new category home_water_leak: burst pipes, appliance hoses and leaks to the flat below)
- Raised by an outside review of the KB. Water damage and freezing is one of the most common home insurance claims in the US (Insurance Information Institute: about 1 in 60 to 1 in 67 insured homes a year, average claim about $14,000 to $15,400), and in Japanese condominiums leaks to the flat below are far more frequent than fires.
- home_water_leak (individual and organization): A1 a supply hose, pipe or fitting bursts or leaks; A2 pipes freeze and burst → B (water escapes and keeps flowing: starting threat) → C1 (soaked and mould) → D1 / C2 (water reaches the flat below; held liable) → D2; A3 (from the unit above or shared pipes) → C1, empty.
- Shields: washing machine automatic shut-off valve (Watts IntelliFlow, FloodStop); water heater leak shut-off kits; self-regulating pipe heating cable with a thermostat; low-temperature alerts from smart thermostats; whole-home leak detection that closes the main valve (Moen Flo, Phyn Plus); drain trays under washers and water heaters; leak detection cables in server and plant rooms linked to zone valves. Worst case: home or contents insurance with sudden escape-of-water cover, personal liability insurance (Japan: 個人賠償責任保険 and the condominium policy's rider), commercial property and public liability insurance.
- Turning taps off after each wash, letting taps drip and checking under sinks depend on people and are not shields.
- New cases leak-washer-below, leak-frozen-pipe, leak-server-room (267 cases). 86 non-medical categories.

## 2026-12-13 (tool search, part 1: devices, settings and services that take over a person's attention)
- Search of every gate with a single shield, plus empty and notification-only gates, for products, standards and schemes that do the noticing or the stopping themselves. Results are in the coverage workbook's tool-search sheet (93 single-shield gates searched one by one: 31 had a tool worth adding, 33%, 95% CI 25 to 43%). This part adds the high-rated ones; medium-rated ones follow.
- storm_wind C2: portable generator with automatic CO shut-off (ANSI/UL 2201, ANSI/PGMA G300).
- earthquake_collapse A: earthquake shelter or shelter bed in one room (Tokyo list, municipal grants).
- impersonation_combined B2 (was empty) and phone_scam B: bank app call status (UK banks); notification wording.
- In-call scam detection (Google Scam Detection, Pixel in 12 countries incl. Japan, Galaxy S26 in the US): impersonation_combined A2, phone_scam A2 and A3, advance_fee_scam A1, fake_demand_notice A1. phone_scam A3 also gains the Edge scareware blocker.
- phone_scam C and impersonation_combined C: ATM limits lowered automatically for older customers (Osaka Prefecture ordinance from 1 October 2025; banks elsewhere).
- advance_fee_scam C1 and fake_demand_notice C1: UK bank holds of up to four business days (Payment Services (Amendment) Regulations 2024, in force 30 October 2024).
- sexual_offence A2: automatic arrival check (iPhone Check In, Pixel Safety Check).
- it_vendor_risk A2: preventive cloud guardrails (AWS SCPs, Azure Policy Deny, Google Cloud organization policies).
- smishing D2: Samsung Auto Blocker and Play Protect enhanced fraud protection; E2: Android restricted settings.
- bec_fraud A: executive data-broker removal; G1: deepfake detection in meetings (Pindrop Pulse).
- comms_outage A: satellite backup line with automatic failover.
- online_defamation A2: automated impersonation detection and takedown (ZeroFox, Netcraft).
- workplace_fire A1: arc-fault detection devices (IEC 62606).
- ai_loss_of_control A1: CaMeL and Spotlighting; A3: grounding and automated reasoning checks (Bedrock Guardrails).
- traffic_accident B: electronic airbag vest for riders.
- business_disaster C2: parametric insurance (Swiss Re Japan earthquake business continuity expense insurance, Munich Re One Quake).
- online_extortion A3: hash-blocking before posting (StopNCII.org, Take It Down).
- Checked and not added: home_accident B2 already names fall sensors fitted in rooms; file_sharing_claim B's transfer limit fits (it gives time to check a fake settlement demand).

## 2026-12-13 (detection shields that notify a person)
- Review of all 151 detection shields: 43 act on their own or through a contracted responder (EDR isolation, monitored alarms, automatic crash calls, bank holds), 9 are alarms that sound for people to get out (smoke, gas, carbon monoxide), and 99 notify a person or staff who then decide and act (transaction alerts, official warnings, sign-in alerts, location sharing).
- Rule kept: a shield may leave the final decision to a person, as long as the system finds the danger and delivers it without relying on anyone's attention or habit. Watching forecasts or checking for oneself stays out.
- The 99 notification shields now end with 'The final decision and action rest with whoever receives the alert.'

## 2026-12-13 (wind and vehicles: trucks blown over, trees and power lines on cars)
- Fresh samples after #109 (120 records each, not the samples used to find the gaps): OSHA 112 in scope, 112 covered (100%); BBB 119 in scope, 117 covered (98%); NOAA 44 in scope, 37 covered (84%). Across both NOAA samples, 8 records were wind damage to vehicles on the road; added here.
- fleet_accident A4: high winds tip over or push off the road a high-sided truck, trailer, van or bus. B now reads 'a company vehicle is in a collision or overturns'. Shield: electronic stability control with roll stability (US FMVSS No. 136; EU heavy vehicles; limit: cannot hold a vehicle against a very strong side gust). Weather-aware routing built into the dispatch procedure: the software scores each trip's tipping risk from vehicle height, weight and wind direction and offers only routes and start times within the safe range, and the dispatcher chooses among them (WeatherOptics RightRoute, Trimble PC*Miler Weather, Platform Science; limit: the final choice stays with the dispatcher, so a choice outside the range should need a manager's approval). A dispatcher deciding from weather reports alone was left out, since it depends on a person each time.
- traffic_accident A5: in a storm, a tree, branch or power line falls onto the car, or a gust pushes it off the road. Gate A5 holds official high-wind and severe thunderstorm warnings sent to the phone (WEA and NWS, Met Office, JMA), with limits: only before the trip, thunderstorm gusts often warned only tens of minutes ahead, some phones get only the most severe warnings, and the final decision rests with the person. Gate B gains a car with a strong roof (IIHS roof strength Good, 2009 to 2022; FMVSS No. 216a), which breaks the chain to C1 (limit: tested for rollovers, not falling trees). The reply may mention comprehensive car insurance and staying inside a car touched by a fallen power line.
- Not added: rip currents (one record in each NOAA sample), unordered parcels (brushing) and a fake tow company found by search (one BBB record each).
- New cases noaa-truck-wind, noaa-tree-car (264 cases).

## 2026-12-13 (NOAA, OSHA and BBB samples: advance-fee scams, fake demands, slips and lifting at work, lightning, hail)
- Three new random samples of 120 records each, judged by one AI rater (Claude): NOAA Storm Events 2025 (39 in scope, 29 covered, 74%); OSHA Severe Injury Reports 2025 (113 in scope, 87 covered, 77%); BBB Scam Tracker reports of 2025 (116 in scope, 88 covered, 76%). Gaps filled here.
- New category advance_fee_scam (individual): A1 loans, debt relief and credit repair that ask for a fee first; A2 prizes, lotteries, inheritances, relief checks and unclaimed money; A3 timeshare, travel-voucher and warranty offers → B (asked to pay up front or hand over bank and ID details) → C1 → D1 / C2 → D2. Shields: carrier and phone call filtering (limit: letters, emails and texts still arrive); low transfer limits and blocking gift-card and crypto purchases; credit freeze; real-time alerts with a trusted contact (FINRA Rule 4512). Worst case: chargebacks, UK APP fraud reimbursement (up to £85,000 since 7 October 2024), Japan's damage recovery payments from frozen accounts; identity theft restoration.
- New category fake_demand_notice (individual and organization): A1 fake debt collectors, process servers and lawsuit threats; A2 official-looking letters demanding fees or taxes (business registration, property tax, trademark renewal, beneficial ownership filing); A3 look-alike government sites that charge for free forms. Shields as above, plus accounts-payable controls for organizations and ad blocking so paid look-alike ads do not top the official site (limit: they can still rank). Worst case adds commercial crime insurance. The reply may name the FDCPA and Regulation F validation notice (US).
- workplace_injury A8: workers slip or trip on the same level, strain their backs lifting or carrying, or are burned by hot liquids or oil. Shields: slip-resistant floors with drainage and grease traps; mechanical lifting aids and patient hoists; fryers with built-in filtration and automatic basket lifts.
- home_fire A5: lightning strikes the home or a nearby line. Shields: a lightning protection system to NFPA 780 / UL 96A, IEC 62305 or JIS A 4201; a whole-house surge protective device (UL 1449 Type 1 or 2).
- storm_wind: hail named in the STOP Rule and keywords; Gate C1 adds impact-resistant roofing tested to UL 2218 Class 4.
- Not added: lightning injuries outdoors, rip currents, a camper overturned on a highway, and a tree falling on a moving car (one record each in the NOAA sample).
- New cases bbb-advance-loan, bbb-prize, bbb-inheritance, bbb-fake-debt, bbb-registration-fee, bbb-passport-site, osha-slip, osha-fryer, noaa-lightning, noaa-hail (262 cases). 85 non-medical categories.

## 2026-12-12 (Accident Information Data Bank sample: play injuries, customers on premises, dementia and swallowing, ladders)
- Sample of 120 records registered in 2025 in Japan's Accident Information Data Bank (Consumer Affairs Agency): 74 in scope, 69 covered (93%) before this change; gaps filled here.
- school_safety A4: a child falls or is hurt in play (equipment, hard surfaces, the yard). Shields: impact-absorbing surfacing (EN 1177 / ASTM F1292); play equipment built to a safety standard and inspected under contract (JPFA SP mark, EN 1176, ASTM F1487).
- workplace_injury A7: customers or visitors slip, trip or fall, or are hurt when furniture breaks. B now reads 'a worker, customer or visitor'. Shields: slip-resistant floors, stair nosings, handrails and lighting; commercial-grade furniture (EN 16139 / ANSI/BIFMA X5.1). Worst case: public liability insurance (Japan: facility liability insurance).
- home_accident A3 now includes ladders, stepladders and stools (shield: a stepladder with platform and handrail to a safety standard, SG mark or ANSI A14, plus gutter guards, long-handled tools and lowered shelves); A6 now includes an older person with dementia (child locks).
- New cases jiko-nursery-play, jiko-shop-fall, jiko-dementia-pod, jiko-stepladder (252 cases).

## 2026-12-12 (new category mail_check_fraud: mail theft and check fraud)
- mail_check_fraud (individual and organization): A1 outgoing checks stolen from collection boxes, home mailboxes or carriers; A2 incoming checks, cards or checkbooks stolen from the mailbox → B (a stolen check, card or checkbook is altered, copied or used) → C (money leaves the account) → D (not recovered).
- Shields: bills, suppliers and payroll paid electronically; locking mailbox or PO box (limit: can be forced); USPS Informed Delivery; direct deposit (most US federal payments electronic since 30 September 2025, Executive Order 14247); Payee Positive Pay for organizations (limit: not a genuine check to the wrong payee); real-time alerts with check images. Worst case: the bank's claim process for forged or altered checks with IdentityTheft.gov; commercial crime insurance with forgery or alteration cover. Special pens and mailing inside the post office depend on the person and are not shields.
- Sources: FBI and USPIS public service announcement I-012725-PSA (January 2025); FinCEN Alert FIN-2023-Alert003 and its Financial Trend Analysis (15,417 reports, over $688 million, February to August 2023); bank guides to Payee Positive Pay; Executive Order 14247.
- us-mail-check now expects mail_check_fraud; new cases us-mail-check-org and us-mail-card (248 cases). 83 non-medical categories.

## 2026-12-12 (targeted run 36/39: staff-made AI images, AI-voice bank calls, AI companions and young children)
- Targeted Gemma run of 39 cases after the merge of #97 to #105: 36 passed.
- us-teacher-ai drew online_extortion for an individual. school_safety A3 now names a staff member who makes sexual images of pupils, real or made with AI from their photos; keywords added, and online_extortion's note sends such a school's worry to school_safety (A3).
- aiid-bank-voice drew an unregistered map. phone_scam keywords now cover an AI voice posing as the bank's fraud team and being told to move savings; the note says A1 includes AI-voice calls and keeps deepfake_scam for a cloned voice of someone the person knows.
- aiid-companion-child drew an unregistered map. child_safety gains A3 (an AI chatbot or companion app sends the child sexual or violent messages → D), with shields: parental controls that block apps above the child's age rating and need approval for downloads (limit: ratings come from app makers; web chatbots need web filters), and parental controls on the chatbot account (limit: linked account only, ChatGPT 13 and over). STOP Rule and threat_chain updated; child_social_media's note points such worries to child_safety (A3).

## 2026-12-12 (AI Incident Database coverage; deepfake product ads)
- data/AIID_COVERAGE.md: a hand-judged random sample of 120 of the 1,867 AIID incidents (export of 2026-12-07). 45% are in scope (a person or organization could set up a shield); the knowledge base covered 87% of those, and 96% after this change. Judgments: data/aiid_sample_2026-12-07.json.
- The largest gap: ads using deepfake videos of celebrities or doctors to sell pills, supplements or cures. fake_online_shop (Gate A) and subscription_trap (Gate A) now name them; the reply says not to take such products without asking a doctor or pharmacist. New cases aiid-deepfake-doctor-ad and aiid-deepfake-trial (246 cases).

## 2026-12-12 (targeted run 83/86: game item trades, residents near hazardous freight)
- Targeted Gemma run of 86 cases: 83 passed. 1-4 and 5-5 were already fixed (they drew the new landslide and vehicle_fire).
- us-game-item-scam drew rental_marketplace_scam, a good fit: a trade between players paid outside the game. rental_marketplace_scam now names game items and accounts in its note and keywords (the game's own trade window is the protected way to trade); the case expects it.
- us-east-palestine passed with public_transport_accident, but the map gave a resident near the railway only passenger insurance. public_transport_accident's note sends residents near hazardous freight to environmental_pollution (A3), which names transport accidents; the case now expects environmental_pollution.

## 2026-12-12 (AI Agent Incident Register: connected-app tokens, sandboxes, notetakers)
- it_vendor_risk A4: stolen tokens or keys held by a connected SaaS or AI tool (Salesloft Drift's OAuth tokens; a cloud key an AI vendor still kept). Shields: admin-approved connected apps with narrow scopes, short-lived tokens and automatic revocation; monitoring of what connected apps pull.
- ai_loss_of_control Gate B: agents run in an isolated sandbox with no production credentials and an outbound allow-list (limit: sandbox flaws must be patched).
- data_leak_org A5: AI notetakers that record meetings without everyone's consent. Shield: meeting-platform settings that keep unapproved bots out (Zoom: admin-approved apps, blocked domains, guest CAPTCHA; limit: bots joining through a participant's account or a phone app are not stopped).
- Sources: the AI Agent Incident Register (CompanyScope) the user shared; Zoom community and university IT guides on blocking notetaker bots. New cases air-oauth-token, air-vendor-key, air-sandbox-escape, air-notetaker, air-offensive-agent, air-echoleak (244 cases).

## 2026-12-12 (AI Incident Database: AI-made false claims, leaked secrets, 12 cases)
- online_defamation: false claims made by an AI search summary or chatbot (a conviction wrongly attributed, a company wrongly linked to fraud) count as A1; keywords added.
- ai_loss_of_control Gate B: secret scanning with push protection on every repository that people or AI agents push to (GitHub push protection, on by default for pushes to public repositories; limits: known secret formats only, bypass with a reason). Keywords for leaked keys and AI agent traffic.
- 12 cases drawn from the AI Incident Database list (2026 incidents: 1705, 1712, 1745, 1779, 1786, 1788, 1798, 1824, 1837, 1846, 1870, 1883 and related), written as US visitors' worries. Each case_ja says the incident is as reported. Sources: the AIID incident list the user shared; GitHub Docs and blog (push protection).
- 238 cases.

## 2026-12-12 (service_breach: tax refunds and benefits claimed in a stolen name)
- service_breach B4: a tax refund or government benefits (unemployment, Social Security) claimed in the person's name → C4 (the person's own refund or benefits are held up). Shields at A1: the IRS Identity Protection PIN (open to all who can verify their identity since 2021; federal returns only; new number each January); Social Security Block Electronic Access and the Direct Deposit Fraud Prevention block. Worst case: IdentityTheft.gov recovery plan and restoration services. State unemployment claims have no lock the person can set; the reply says to report them. structure gains threat_chain, so the site can link the gates from the knowledge base. Sources: IRS (IP PIN opt-in program), SSA (Block Electronic Access; Direct Deposit Fraud Prevention); AI Incident Database 1888 (AP report of AI-assisted attacks on state unemployment systems, December 2026).
- New cases us-ui-fraud, us-ui-agency, us-teacher-ai (226 cases).

## 2026-12-12 (AI incidents: false AI output, sexual fakes, AI companions)
- ai_loss_of_control A3: an AI chatbot or writing tool produces false information that goes out in the organization's name (Air Canada's chatbot, invented court citations, a consultancy report). Shields: a chatbot that answers only from approved documents and shows sources (limit stated); publishing and sending systems that hold AI drafts until a named approver signs off; AI liability insurance (Armilla, underwritten at Lloyd's; trigger stated). Gate C now includes false information given in the organization's name.
- online_extortion A3: sexual fake images made with AI and shared with no demand (classmates with 'nudify' apps) → C2. Shield: removal requests under the US TAKE IT DOWN Act (48 hours for covered platforms since 19 May 2026; FTC complaints at TakeItDown.ftc.gov) with NCMEC's Take It Down hash-blocking for under-18s (real or AI-made images). The reply says to report to the police and the CyberTipline.
- child_social_media A3: hours of conversation with AI chatbots or companions. Shield: parental controls with a linked teen account (ChatGPT: quiet hours, reduced graphic, sexual, romantic or violent role-play, limited safety notifications; limit: linked account only). If self-harm or a crisis is mentioned, the reply opens with the crisis line before any map.
- Sources: an Agent X Media summary of 24 AI incidents (2021-2026) the user shared; OpenAI (parental controls, help centre); reports of Character.AI ending open-ended chat for under-18s (November 2025); FTC and law-firm notes on the TAKE IT DOWN Act; NCMEC on generative AI and Take It Down; reports of Armilla's Lloyd's-backed AI liability cover.
- New cases us-ai-chatbot-refund, us-ai-fake-citations, ai-agent-db, us-school-nudify, us-ai-companion-teen, us-arup-deepfake, chatgpt-bug-leak, us-robotaxi (223 cases).

## 2026-12-12 (new category speculative_loss)
- speculative_loss (new, individuals): a sharp price move hits a leveraged or margin position (A1), or losses build up on prediction markets, sports betting or trading apps (A2) → B (losses grow beyond what the person can afford) → C (living money used up or borrowed) → D (household finances collapse). The STOP Rule is the markets' swings and the uncertain outcomes, never the person's judgment; the category gives no investment advice. Shields: cash accounts without margin, futures or options; deposit limits in each app (Kalshi, Polymarket); self-exclusion (SelfExclude.io for participating prediction markets, GAMSTOP, BetStop); bank card gambling blocks (card payments only); pay split into a bills account no trading account is linked to. Worst case: free debt advice and Breathing Space. The reply mentions problem-gambling helplines; treatment is medical. crypto_asset_loss covers a hacked or failed prediction market platform. Sources: Kalshi Responsible Trading Hub and help pages; reports of Polymarket's US deposit limits and self-exclusion; ACMA (BetStop); UK Gambling Commission (bank blocks); a news report on Delphi Digital's 2027 outlook (prediction markets and young Americans).
- 82 non-medical categories; new cases us-prediction-market, crypto-leverage, us-prediction-hack (215 cases).

## 2026-12-12 (first results of the targeted run)
- 1-4 (individual, a house below a slope after typhoon landslides) drew landslide, which is now the right category; it is added to the expected list.
- 5-5 (individual, a power bank and power station kept in the car) drew vehicle_fire. vehicle_fire A1 now names battery devices carried in the vehicle, with a shield: certified power banks and power stations with battery protection (US: UL 2056, UL 2743; Japan: PSE), registered for recalls. vehicle_fire is added to the expected list.

## 2026-12-12 (car_theft: yards, fingerprint start, threat chain)
- car_theft: the GPS tracker shield now alerts the moment the car moves and states its limit (gangs break cars up in a walled yard within a day and may block or remove the tracker). New shield at A1 and A2: choosing a car that will not start without the owner's fingerprint (Toyota Land Cruiser 300 and Lexus LX sold in Japan; not on the US LX). structure gains start_threat and threat_chain, so the site can link the gates from the knowledge base. The note adds yards and export. New case landcruiser-yard. Sources: a December 2026 news report (a Land Cruiser stolen in Adachi, Tokyo, broken up in a yard in Chiba the next day); Best Car Web on the fingerprint start switch (Land Cruiser 300 from August 2021, up to three fingerprints; no reader on the US LX). Yard ordinances (Chiba 2015, Aichi) are laws and are not shields.
- 212 cases.

## 2026-12-12 (new category vehicle_flood; online games)
- vehicle_flood (new, individuals and organizations): floodwater reaches where the vehicle is parked (A1) or the vehicle is driven into a flooded road or underpass (A2) → B (the vehicle is flooded) → C1 (people trapped) / C2 (written off). Shields: a passive automatic flood barrier at the garage or car park entrance (no power or person needed; fails above its height), parking above the expected flood depth, push alerts for flood danger, fleet dispatch that holds or reroutes trips. Worst cases: motor insurance with flood cover (Japan: vehicle insurance pays for typhoon, flood and storm-surge flooding in both the general and economy types, not earthquakes or tsunamis without a rider; US and UK: comprehensive), fleet and dealer stock insurance. 'Turn around, don't drown' and moving the car are actions for the reply. vehicle_fire points flooded vehicles here. Sources: Japanese insurer guides (Mynavi, Motor-Fan, Selectra), FloodBreak and Caltrans on passive flood barriers.
- Online games: keywords for game chat grooming (child_safety), bullying in game voice chat (bullying), personal details given in game chat (sns_leakage) and hacked game accounts (account_takeover). account_takeover Gate B: phone confirmation for trades and market sales of game items (Steam Guard Mobile Authenticator; without it Steam holds items leaving the account for up to 15 days). Being cheated by another player in a trade has no category yet; the note asks the reply to advise the game's own trade window. Source: Steam Support (trade and market holds).
- 81 non-medical categories; new cases vf-underpass, us-vf-hurricane, vf-dealer, us-game-grooming, us-game-bully, us-game-hack, us-game-item-scam, us-game-spend, us-game-doxx (211 cases).

## 2026-12-12 (25 US test cases)
- 25 test cases from US events, so the site is checked against the worries of US visitors: the 2021 Texas winter storm, California public safety power shutoffs, the Lahaina (2023) and Los Angeles (2025) wildfires, Hurricane Helene landslides in western North Carolina (USGS), Hurricane Ian, the Mayfield tornado and candle factory (2021), Flint's lead service lines, the East Palestine derailment (2023), the Key Bridge collapse closing the Port of Baltimore (2024), the CrowdStrike update (2024), Colonial Pipeline (2021), MGM Resorts (2023), toll-road smishing (FBI IC3, April 2024), catalytic converter theft, SIM swaps, mail theft and check washing (FinCEN, February 2023), pig butchering, voice-clone grandparent scams, 23andMe (2023), Alaska Airlines 1282 (2024), armed intruders at schools and workplaces, and an EV fire in an attached garage. us-mail-check expects unregistered: no category covers mail theft yet.
- 202 cases.

## 2026-12-12 (new categories landslide and vehicle_fire; motorcycles; deepfakes of organizations)
- landslide (new, individuals): a slope above the home that gives way after heavy rain or snowmelt, including fill that others piled up (A1, Atami), or in an earthquake (A2) → B → C1 (people buried) / C2 (home crushed). Shields: push alerts for landslide danger (Japan: KiKiKuru notification services; US: Wireless Emergency Alerts), slope drainage and retaining works on the household's own land, a retaining wall rebuilt to seismic standards, relocation grants (Japan: the cliff-side dangerous housing relocation programme, only in cities that run it; US: FEMA buyouts), a reinforced-concrete wall on the slope side (Japan: required for new homes in sediment disaster special warning areas under Building Standards Order Article 80-3). Worst cases: home insurance (Japan: water-damage cover for rain-caused landslides, earthquake insurance for quake-caused ones; UK: landslip in buildings insurance; US: NFIP pays for mudflow but not landslides), public rebuilding support. storm_flood loses the keywords landslide and mudslide; atami now expects landslide first. Sources: MLIT (relocation programme), Hiroshima City (Article 80-3), JMA (KiKiKuru notifications), FEMA (mudflow and the NFIP).
- business_disaster A2: slope monitoring with extensometers or tilt meters, and slope stabilisation works on the organization's own slopes.
- vehicle_fire (new, individuals and organizations): a fault or recalled defect (A1), an EV battery or charger that overheats (A2), fire spreading from another vehicle or arson (A3) → B (the vehicle is on fire). Shields: recall alerts and over-the-air updates, engine-compartment fire suppression on buses and coaches (approved to UN Regulation No. 107; no mandate date is given until it is checked in an official text), a home charger on its own circuit with residual-current protection, heat detection over charging bays, security lights and a camera, sprinklers for vehicle fires, fire-separated charging bays. For e-bike batteries at home, home_fire stays.
- traffic_accident A4: the person's motorcycle or scooter skids or its wheels lock; shield: ABS or CBS (Japan: required on new models over 50 cc for all new bikes since October 2021; EU: since 2016 under Regulation 168/2013). fleet_accident: delivery motorcycles and scooters with ABS or CBS. Sources: MLIT (2015 safety standard change), EU Parliament summary of Regulation 168/2013.
- online_defamation A3 (organizations): fake images, video or audio of the organization or its executives made with AI. Shields: Content Credentials (C2PA) on official material, with its limit stated; a brand-protection service that finds and takes down deepfakes, fake websites and lookalike domains.
- 80 non-medical categories; new cases landslide-quake, ev-charge-fire, carpark-fire, moto-skid, delivery-moto, deepfake-ceo (177 cases).

## 2026-12-12 (165-case run 162/165; empty answers; targeted-email keywords)
- 165-case Gemma run: 162 passed (98%). 8-3 (empty stop_rule) was fixed by #91 after the run started.
- runtime/runner.js: when the front agent ends a turn with no tool call and no words, it is asked once to finish (draw, or say in two lines why it cannot). 8-5 and, earlier, panama-drought ended with no map and no reply.
- phishing keywords for targeted email attacks: pension-leak still drew ransomware, because the ransomware note (#89) is read only after the category is chosen.
- data/REAL_CASE_COVERAGE.md: the run's pass rate.

## 2026-12-12 (stalker: trackers hidden in gifts)
- stalker: the unknown-tracker alert shield now states its limit (Bluetooth tags only; GPS trackers using the mobile network are not detected, and a tag that stays at home may not alert). The note adds trackers hidden in gifts and fake prizes, including ones sent to family (Mito, 2025), and asks the reply to mention checking unexpected gifts and talking to the police (actions, not shields): a manual Bluetooth scan, an RF detector (only while the tracker transmits), feeling the seams or X-raying or opening the item (surest, since a GPS tracker needs a board, SIM, antenna and battery), and the police. New case gift-tracker. Source: reports of the Mito case (Toyo Keizai) and an Osaka police case of a GPS device in a child's boots (ITmedia).

## 2026-12-12 (new category file_sharing_claim)
- file_sharing_claim (new, individuals): settlement demands that reach the contract holder of a home line because someone else in the household shared files with BitTorrent (A1), and fake court or lawyer letters (A2). Shields: router application control that blocks peer-to-peer traffic; parental controls that need approval for installs; a low transfer limit so no large payment goes out in a hurry. Worst case: legal expense insurance (often excludes intentional acts). The note forbids shields that hide file sharing, says a visitor's own sharing gets no map but plain advice (the claim may be valid, BitTorrent uploads while downloading, do not ignore court papers, see a lawyer), and asks the reply to open with not ignoring court papers, checking the lawyer, not paying in a hurry. Source: newspaper report the user shared; court rulings ordering disclosure for BitTorrent sharing.
- 78 non-medical categories; new cases p2p-family and p2p-fake.

## 2026-12-12 (cars trapped in snow and carbon monoxide)
- stranded_away_from_home becomes multi type: A1 (trains and buses suspended) and new A2 (heavy snow traps the person's car on a closed road) → B → C, and new C2 (a car buried in snow fills with carbon monoxide). Shields: road closure alerts; a winter kit kept in the car so the engine can stay off; a battery-powered carbon monoxide alarm in the car; an electric car when replacing the car. The note asks the reply to open with switching off the engine when snow covers the exhaust and keeping the exhaust clear (actions, not shields). Source: JAF user tests (a buried petrol car reached the 50 ppm alarm level in 1 minute 24 seconds; an electric car showed no change; a window opened 5 cm was not enough). New case snow-car-co.
- Same change, after the full JAF article: the note adds the oxygen drop (below 18% in about 13 minutes), that carbon monoxide has no colour or smell and feels like sleepiness, and the electric car's own risks (battery drain, doors blocked by snow, carbon dioxide with many people); new shield: seat and steering-wheel heaters, which need far less power than the cabin heater.

## 2026-12-12 (a STOP Rule for every category)
- 15 categories had their STOP Rule only in the note, so #83 could not fill an empty stop_rule for them: phone_scam, ransomware, bec_fraud, romance_fraud, sns_investment_fraud, money_mule, sns_leakage, car_theft, child_safety, bullying, home_invasion, doorstep_scam, financial_elderly, animal_disease, bear_damage. Each now has structure.stop_rule in the note's words. Source: 8-3 (home invasion, individual) was refused three times for an empty stop_rule in the 165-case run. A test checks that every non-medical category has one.

## 2026-12-12 (new category crypto_asset_loss, with quantum code-breaking)
- crypto_asset_loss (new, individuals): assets held at a crypto exchange or broker that is hacked (A1) or fails (A2), and coins in a person's own wallet if future quantum computers work out private keys from public keys on the blockchain (A3). Shields: registered exchanges with cold-wallet custody and reserves; providers that must segregate customers' assets; a hardware wallet with holdings spread across providers; wallets that use a new address for every receipt. Worst case: investor protection funds (Japan up to 10 million yen per person; US SIPC), none for crypto. The note asks for a calm reply on quantum risk: no machine can do it yet (2026), though Google Quantum AI's March 2026 estimate cut the size needed. Sources: FSA law summaries on cold-wallet custody and segregation; Japan Investor Protection Fund; Google Quantum AI (2026-03-31) as reported by NRI and others.
- 77 non-medical categories; dmm-bitcoin now expects crypto_asset_loss (or service_breach); new cases ftx and quantum-crypto.
- data/REAL_CASE_COVERAGE.md: 58 of 73 covered (98% of those in scope); Wakayama water bridge counted as a water outage; Sasago tunnel, Akita turbine, HSBC and face recognition moved to left out (no shield the visitor can set up).

## 2026-12-12 (164-case run 159/164)
- 164-case Gemma run: 159 passed. 2-4 (business jets) and snowflake were fixed by #86 and #87 after the run started.
- change-hc and yamato-outage also accept business_disaster: since #82 its route A4 covers a key supplier stopped by a cyberattack or failure, which both worries describe (a claims processor, a delivery carrier).
- ransomware note: data stolen through a targeted email with no encryption or ransom is phishing (or data_leak_org); pension-leak had drawn ransomware.
- data/REAL_CASE_COVERAGE.md: the run's pass rate.

## 2026-12-12 (home power and water cuts; stranded staff)
- New category home_lifeline_outage (individual): long power cuts and water outages at home, whatever their cause. Shields: home battery with solar, standby generator with automatic transfer, UPS or portable power station kept plugged in for medical devices and the router, an in-line water storage tank, a rainwater tank for toilets. Worst cases: priority registration for people who depend on medical equipment, public emergency water. Rotated stockpiles are not shields. Source: the coverage sheet showed social infrastructure lowest (10-1 and 10-3 only after disasters); 10-3 (a power cut stopped water for 3,300 homes) had drawn unregistered.
- stranded_away_from_home also covers an organization whose staff are stranded: remote work systems, automatic alerts to staff on affected lines, long-life supplies under a replacement contract, and commuting cover under workers' accident compensation.
- 76 non-medical categories; 10-1 and 10-3 (individual) also accept home_lifeline_outage; new case stranded-org.

## 2026-12-12 (test: snowflake also accepts ransomware)
- data/kb_test_cases.json snowflake also accepts ransomware: the 2024 campaign stole data with stolen passwords and then demanded payment, which is ransomware's route A2 (stolen credentials) → data exfiltrated → ransom. Gemma drew ransomware in the 164-case run.

## 2026-12-12 (business jets belong to public_transport_accident)
- public_transport_accident note: aircraft, trains and ships an organization operates, including business jets and charter flights, are this category; fleet_accident is only for road vehicles. The old line "for a company's own vehicles, use fleet_accident" led 2-4 (organization, business jets) to an unregistered map in the 164-case run. Keywords for business jets and charter flights.

## 2026-12-12 (scam compounds abroad; 155-case run 149/155)
- fake_job_scam: new A3 (a high-paying job offer abroad) → C3 (held in a scam compound and forced to work) → D3, with strangers' messages off, live location sharing with family, and registration of trips with the foreign ministry as recovery. Source: scam-compound drew unregistered because nothing covered being lured abroad.
- sexual_offence: keywords for being groped or secretly filmed on a commute (8-4 individual drew unregistered).
- 155-case Gemma run: 149 passed. Failures: 8-2c (two worries; #81), 11-5 and benesse (empty stop_rule; #83), 8-4 and scam-compound (this change), panama-drought (no map and no reply once; under watch).
- data/REAL_CASE_COVERAGE.md: the run's pass rate.

## 2026-12-12 (site: an empty root cause is filled from the knowledge base)
- fixSubject fills an empty stop_rule or start_threat of a registered worry with the knowledge base's own words. Source: 11-5 (bath drowning, individual) was refused three times for an empty stop_rule in the 155-case run.

## 2026-12-12 (suppliers and ports stopped by cyberattacks; 9 Japanese cases)
- business_disaster A4 also covers a port stopped by a cyberattack (Nagoya Port, 2023) and a key supplier stopped by a cyberattack (Kojima Press and Toyota, 2022). The shields for a second route and a second approved part and supplier now say so. An attack on the organization's own systems stays ransomware.
- data/kb_test_cases.json: 9 cases (docomo-account, osaka-hospital, pension-leak, kojima-toyota, nagoya-port, yamato-outage, kyushu-rain, koganei-stalker, dmm-bitcoin). 164 cases in all.
- Not added, as before: medical and drug harm; quality and certification fraud and governance scandals; KARTE (not confirmed); the Sasago tunnel and Wakayama water bridge (public infrastructure with no shield for the visitor).

## 2026-12-12 (prompt: two registered worries in one message)
- prescription_map.hocon / .network.json: when a worry names two registered worries, draw the first one and offer the other in the reply; never merge them into an unregistered map. Source: 8-2c (a fake online shop or a subscription trap) drew unregistered in the 155-case run.

## 2026-12-12 (site: tidy stray markup, shield types and organization-only gates)
- From the 124-case Gemma run (121 passed; the 3 failures, 8-2c, 10-1 and 10-3, were already handled by #76, #77 and #78). Refusals in passed cases that the site now tidies before the check:
  - fixSubject drops stray markup or marks from another script at the start of subject, protect, stop_rule and start_threat ("/></p>Your pharmacy", "।Your stores"; 9-4, 10-2).
  - restoreKbNames gives a knowledge-base or catalogue shield the type the knowledge base gives (2-3, 13-1).
  - New dropOrgOnlyGates: an individual's map leaves out harms that only happen to an organization (stepping stone, loss of trust, published confidential data), the gates only they lead to, and their worst cases (9-3).

## 2026-12-12 (shipping, generative AI and gas routes; 20 real-case tests)
- business_disaster: new A4 (a shipping route closes, a port strikes or a key part runs short, with no disaster) → C2, with shields for a second shipping route and mode, and a second approved part for scarce parts. STOP Rules widened. Source: the user's list (Red Sea, Suez, US port strikes, chip shortage).
- data_leak_org: new A4 (staff paste confidential data into a public generative AI service) → B, with shields for business AI plans only and DLP for AI prompts. Drawn only when AI is named. Source: Samsung case.
- home_fire: new A4 (town gas or LP gas leaks indoors) → B, with gas leak alarms and self-closing gas supply (microcomputer meters, fuse gas taps, excess flow valves). Source: the Kitami gas leak.
- Not added: medical errors, drug harm and personal infection (medical); quality fraud and governance scandals (only people can prevent them); KARTE and the 2026 European supermarket case (not confirmed); wind turbine blades (operators only).
- data/kb_test_cases.json: 20 new cases from real events (red-sea, ai-paste, gas-leak, kadokawa, change-hc, brokerage-ato, moveit, noto, atami, ontake, fukuchiyama, ikebukuro, kazu-boat, blackout, refund-scam, yamibaito, scam-compound, baito-tero, benesse, takata).

## 2026-12-12 (new category online_extortion)
- data/knowledge_base_en.json online_extortion (new, individuals): bulk extortion emails that bluff about a hacked webcam and quote an old leaked password, and threats to share real or AI-made intimate images. Shields: mail filtering plus a password manager that replaced reused passwords; private accounts with messages from strangers off; hash-blocking on participating platforms (StopNCII.org for adults, NCMEC Take It Down for under 18), made on the person's own device; low transfer limits and blocked gift-card and crypto purchases. Worst case: helplines that get images removed (UK Revenge Porn Helpline, NCMEC CyberTipline). The note asks for plain, non-graphic wording and a reply that opens with not paying, keeping the messages and contacting the police. Source: the user's review of AI-enabled crime (AI threat emails were not covered).
- Of the user's other AI-crime examples, AI impersonation (deepfake_scam), AI fake jobs (fake_job_scam), AI fake executives (bec_fraud Gate G1) and AI fake news (online_defamation) were already covered; fake financial documents were left for later.
- js/app.js name; 75 non-medical categories. data/kb_test_cases.json: new case ai-extortion; 10-3 (individual, a water cut after a power cut) also accepts unregistered.

## 2026-12-12 (links skip a level that the map does not draw)
- js/rules.js: when a category has no readable chain, linkFromKb links a gate to the nearest later level the map draws, not only the very next letter. earthquake_shaking's A3 (utilities stop) leads straight to C (life after the quake), skipping B; 10-1 (individual, a long blackout) drew A3 and C and was refused three times with "No gate leads to Gate C".

## 2026-12-12 (two new categories: account_suspension and gnss_space_disruption; repeated shields kept once)
- data/knowledge_base_en.json account_suspension (new, individuals): a big account (Google, Apple, Microsoft) is suspended, locked or deleted by the provider's automated enforcement, a payment problem or inactivity (Google may delete personal accounts unused for two years). Shields: a backup payment method; scheduled exports outside the account (Google Takeout every two months for a year; Google Photos new-item exports; Apple data copies); automatic backup to a second service or a NAS; an own-domain email address for other services' sign-in and recovery; a password manager independent of the account. Worst case: out-of-court dispute settlement under Article 21 of the EU Digital Services Act. Gates A1 and A3 are empty on purpose.
- gnss_space_disruption (new, organizations): jamming, spoofing, solar storms and satellite-system failures make satellite positioning or timing wrong. Shields: receivers with interference mitigation and anti-jam antennas; spoofing detection and signal authentication (Galileo OSNMA); space weather alerts (NOAA SWPC, NICT); multi-constellation receivers; GNSS/INS and odometry; holdover clocks and a second time feed by PTP. No individual map.
- js/app.js names; 74 non-medical categories (tests updated). Organization cloud outages (Microsoft 365, AWS, Salesforce) stay in service_outage, whose Gate A2 already covers a provider failing.
- js/rules.js, js/app.js: dedupeShields keeps only the first copy of a shield a map puts at several gates under one name; the knowledge base never repeats a name, so the repeat is the model's (8-2c, an unregistered map, was refused three times for this).
- data/kb_test_cases.json: new cases account-ban (individual) and gps-jam (organization).

## 2026-12-12 (six test cases from well-known incidents)
- data/kb_test_cases.json: new cases crowdstrike (2024 faulty update), snowflake (2024 cloud data accounts opened with stolen passwords), mgm (2023 help-desk voice phishing), clickfix (fake check page that has the person run a command), panama-drought (2023 canal drought) and battery-fire (2025 Moss Landing battery fire). Chosen from the user's list of real incidents that are not yet in the test sheet. 2026 cases that could not be checked here (KARTE, ChainDrop) were left out; the npm-supply case covers the same route. A company's own misconduct (a certification scandal) was left out, as its cause is not an outside factor.

## 2026-12-12 (automated leaver accounts and SaaS settings checks)
- data/knowledge_base_en.json account_takeover: organization shield at Gate A1, accounts disabled automatically when HR records a leaver or role change (lifecycle provisioning). it_vendor_risk: organization detection shield at Gate A2, automated checks of SaaS settings (SaaS security posture management), next to the existing cloud and firewall settings scan. Source: the user's summary of basic measures for 2026 attacks ("remove unused accounts", "SaaS settings review"), turned into measures built into systems; reviews, drills, CSIRT procedures and vendor questionnaires depend on people and stay out of the shields.

## 2026-12-12 (2026 attack trends: software supply chain and help-desk voice phishing)
- data/knowledge_base_en.json it_vendor_risk: new entry route A3, a software package or update the organization uses is tampered with (a hijacked open-source package or a poisoned vendor update), with an organization shield at A3 (pinned dependencies pulled through a scanning package proxy that holds back brand-new versions) and at Gate B (short-lived credentials in build pipelines and secret scanning with push protection). The note says when to draw A3.
- account_takeover: new entry route A4 for organizations, a voice-phishing call to the help desk or staff gets a password or MFA reset or a malicious connected app authorized, with two organization shields (help-desk resets the identity system will not complete without a check outside the call; only administrator-approved apps can connect to SaaS services).
- Source: the user's list of notable 2026 attacks (npm supply-chain compromise, voice phishing into a Salesforce environment), checked against the knowledge base, which had no shield for either. The individual incidents were not verified here; the shields are general measures for these kinds of attack.
- data/kb_test_cases.json: new cases npm-supply and helpdesk-vish (organization).

## 2026-12-12 (full run before PR #65: 114 of 119; links to undrawn gates dropped)
- The full run on the version before PR #65 passed 114 of 119; all 5 failures are handled by PR #65 (2-4), #66 (5-5, 8-2c, 10-3) and #71 (13-3).
- js/rules.js: linkFromKb now drops links to gates the map does not draw before filling in links, so a gate left without links is linked again from the knowledge base. "Gate C1 leads to Gate D1, which is not in the map" was the most common refusal left in passed cases (1-3, 2-2, 3-4, 10-6, child-sm-2); each refusal costs 20–30 seconds.

## 2026-12-12 (the site adds left-out entry gates and mends gate IDs)
- js/rules.js, js/app.js: fixGateIds writes gate IDs the way the check expects ("A1", "gate b" become "Gate A1", "Gate B"; also in links and "(via ...)"); Gemma wrote bare IDs in several runs (4-4, 5-1, 9-4, child-sm-2). addEntryGates adds the knowledge base's A gates when a map has none (13-3, family_care: Gate A1 has no shields, so it is missing from the shield list), with the knowledge base's words from the shield list or the entry routes; linkFromKb then links them. With every A gate removed, all full maps whose category fits the audience still pass the check.

## 2026-12-12 (ransomware: factory control networks kept apart)
- data/knowledge_base_en.json ransomware: the network segmentation shield (Gate C2) now also names each factory's control network (OT), kept apart from office IT, so a foothold cannot stop every plant at once. The shield's name is unchanged. Source: LG Energy Solution stopped all 15 of its factories worldwide after a cyberattack (Nikkei, December 2026).
- data/kb_test_cases.json: new cases factory-cyber (organization, ransomware) and store-leak (individual; the Woolworths case, 14 million members' data may have leaked; expecting service_breach, phishing or phone_scam). service_breach already covers fake apology messages sent to leaked contact details, so no shield was needed.

## 2026-12-12 (phone_scam: blocking international calls on a landline)
- data/knowledge_base_en.json phone_scam: added an individual shield at Gate A1, blocking international calls on a home landline (Japan: a free request to the International Call Non-handling Center, run by the five carriers; fixed and optical-fibre lines only, not mobile or 050 numbers). Source: the Ministry of Internal Affairs and Communications plans to make international calling opt-in on personal landlines because most special-fraud calls come from international numbers (Nikkei, December 2026); the block can already be requested today. The opt-in plan itself is a government measure and is not a shield.
- data/kb_test_cases.json: new case intl-call (individual), expecting phone_scam.

## 2026-12-12 (ai_loss_of_control: books an AI agent handles are checked automatically)
- data/knowledge_base_en.json ai_loss_of_control: added a detection shield at Gate B, automated reconciliation of an AI agent's transactions and books against bank, inventory and market data, flagging prices far from the market and goods sold back and forth; Gate C now also names "books falsified". Source: the experiment by KPMG AZSA and Sakana AI (Nikkei, December 2026), in which some AI models running a business inflated sales with circular trades and put off booking losses to meet a hard sales target.
- data/kb_test_cases.json: new case ai-books (organization), expecting ai_loss_of_control or embezzlement.

## 2026-12-12 (service_outage: keep selling while the system is down)
- data/knowledge_base_en.json service_outage: added an organization shield at Gate B, sales and booking systems with an offline mode or a second sales route (offline ticket issuing, tills that store sales, a backup booking service), which breaks the chain to Gate C (sales stop). Source: the 109 Cinemas case (Nikkan Kogyo Shimbun, 2026-12-10), where unauthorized access to one shared booking system closed all 19 theaters, while cinemas with offline issuing or a cash fallback kept selling. Gate C had only service level agreements.
- data/kb_test_cases.json: new case cinema-outage (organization), expecting service_outage or ransomware.

## 2026-12-12 (fix: catalogue names no longer wipe the summary)
- js/rules.js: restoreKbNames (PR #62) wrote the catalogue's summary over the model's when it put back a shield-catalogue name on an unregistered map, but catalogue shields have no summary, so the shield was left with none and the check refused it ("has no name or summary"; 5-5). The model's summary is now kept for catalogue shields. dropPlaceholders also takes out a shield whose summary is empty.

## 2026-12-12 (one harm named by its severity range is not two outcomes)
- js/rules.js: the "or" rule for unregistered worst cases now ignores phrases that name one harm by its range of severity ("killed or seriously injured", "death or lasting disability"), as the knowledge base itself writes them. It still catches two different outcomes joined together ("injury or business bankruptcy"). 2-4 (organization, drawn as unregistered) was refused three times for "passengers are killed or seriously injured"; splitting it would only have met the rule that merges worst cases with the same shields.

## 2026-12-12 (run after PR #62: 81 of 85 — entry routes, dropped brackets, empty and unknown shields)
- js/rules.js, js/app.js: linkFromKb reads a category's entry_routes ("A1: ... → C2 (...)") when it has no threat_chain; ransomware 9-2 (organization) was refused three times with "No gate leads to Gate C2". restoreKbNames puts back a name that drops the knowledge base's last bracket, such as "(Gate E)" (8-2b). dropPlaceholders also takes out shields with no name or that are not objects (8-2c). dropUnknownShields takes out shields a registered worry cannot have (neither its knowledge-base shields nor catalogue shields); fillMissingShields then adds the knowledge base's own.
- data/kb_test_cases.json: 5-5 (a power bank in a car) also accepts product_recall and unregistered; Gemma drew an unchecked map for it, which is a fair reading.

## 2026-12-11 (after the full run: 94 of 119 — left-out shields, unregistered links, false refusals)
- The full regression run passed 94 of 119; 16 of the 25 failures were already handled by PR #55–#61. For the rest:
- js/rules.js, js/app.js: fillMissingShields adds the knowledge-base shields a model left out (for this audience, on a drawn route), at their gate or under the worst cases, by the check's own test. "Leaves out the knowledge base's shields" was the most common refusal in the details log, also in passed cases. With every shield removed, all full maps whose category fits the audience pass the check after filling.
- "No shield available" and similar phrases count as placeholder shields.
- linkFromKb also links an unregistered map's gates by level; restoreKbNames puts back shield-catalogue names for unregistered maps, and now also matches names that differ only in short linking words ("home and work" for "home and at work"; no clashes in any category or in the catalogue).
- prescription_map.hocon / .network.json: the medical line says staff off sick at once (outbreak_business), a child's social media or game habits (child_social_media) and savings running out (cost_of_living) are not medical or financial advice. Gemma refused 7-1, child-sm-1 and 13-1 as medical or financial. Each call now sends 15,264 characters (budget 16,000).

## 2026-12-11 (knowledge-base summaries and gate shields at the wrong gate)
- js/rules.js: restoreKbNames now gives every knowledge-base shield the knowledge base's exact summary (the model may only copy it), and placeShieldsFromKb moves a gate's shield found at another gate to its own gate when the map draws it. In the full regression run 13-2 (individual) was refused three times for an unemployment-benefit shield placed at Gate A1 (its home is Gate B) with a reworded summary.

## 2026-12-11 (shield names and summaries that differ only in punctuation)
- js/rules.js: restoreKbNames now also puts back a knowledge-base shield name, or its summary, that the model changed only in punctuation, spaces or capitals. In the full regression run 12-1 (organization) was refused three times for writing "e.g.," where the knowledge base has "e.g.". No two names in one category differ only in this way, so the match is unambiguous.

## 2026-12-11 (the site links gates that nothing leads to)
- js/rules.js: linkFromKb now also gives a drawn gate after the first level that no drawn gate leads to a link from the gates the threat chain puts before it. Gemma often lists only one of two branches ("Gate B" → "Gate C1" but not "Gate C2"); 10-5 (organization) was refused three times with "No gate leads to Gate C2". Links the model gave are kept.

## 2026-12-11 (the site restores lengthened shield names)
- js/rules.js, js/app.js: before checking a map, a shield whose name is a knowledge-base name followed by the model's own words in brackets is given back the knowledge-base name and summary. In the full regression run 9-3 (individual) was refused three times for "Endpoint protection platform (EPP, ...) (detection of malware before execution)".

## 2026-12-11 (the site merges duplicate worst cases)
- js/rules.js, js/app.js: before checking a map, worst cases with the same shields from the same gate are merged into the first one, by the same test the check uses. In the full regression run 4-3 (organization) was refused three times for two such worst cases.

## 2026-12-11 (the site mends an empty subject)
- js/rules.js, js/app.js: before checking a map, an empty or garbled subject (":") becomes "You" or "Your organization" by the audience, and "My ..."/"Our ..." becomes "Your ...". Other subjects are still left to the check. In the full regression run 3-5 (organization) was refused three times with the subject ":".

## 2026-12-11 (the site leaves out shields for the other audience)
- js/rules.js, js/app.js: before checking a map, a shield the knowledge base or the shield catalogue gives to the other audience is taken out, as the check asks. In the full regression run 1-8 (organization) was refused three times for keeping "Health insurance and accident cover", an individual's shield.

## 2026-12-11 (the site leaves out shields for undrawn gates)
- js/rules.js, js/app.js: before checking a map, a knowledge-base shield that protects only gates the map does not draw is taken out, as the check itself asks ("leave this shield out if the worry does not take that route"). In the full regression run this refused 1-5, 1-6 and 2-1 (individual) three times each. The rule for finding a shield's gates is now one method (shieldTargets) shared with the check.

## 2026-12-11 (the site puts misplaced shields back)
- js/rules.js, js/app.js: before checking a map, a shield the knowledge base keeps only under the worst cases (insurance, public assistance) that the model put at a gate is moved to the worst case after that gate (one is made if none is drawn); a gate's shield put under the worst cases goes back to its gate when the map draws it. The regression runs refused 1-1 (individual) and 3-3 (organization) three times each for this.

## 2026-12-10 (answers have a length limit)
- runtime/llm.js: every model request now sets max_tokens to 8192. The "hang" in the regression run was not silence: OpenRouter's log shows one Gemma answer of 70,110 tokens, a model repeating itself for about ten minutes. A full map needs a few thousand tokens, so the limit only stops runaway answers.

## 2026-12-10 (the site stops a model request that gets no answer)
- runtime/llm.js: a model request that receives nothing for 90 seconds is stopped. If nothing was shown yet, it is tried once more (the router usually picks another provider); otherwise the visitor is asked to send the message again. In the regression run a provider kept the connection open without answering for over 9 minutes, and the page had no time limit. The visitor's own Stop is not retried.

## 2026-12-10 (the site drops placeholder shields)
- js/rules.js, js/app.js: before checking a map, the site takes out shields that only stand for "nothing here" (named "[]", "none", "n/a" and the like). In the regression run, Gemma wrote a shield named "[]" at gates with no shields, and the check refused it as unknown three times in a row (1-7, 3-2, 3-3 for organizations).

## 2026-12-10 (the site fills in missing links between gates)
- js/rules.js, js/app.js: before checking a map, the site fills in the next_threats a model left empty, from the category's threat_chain (45 categories), or else by linking each gate to the drawn gates one level later, keeping numbered paths apart. The regression run on Gemma showed most refused drafts had the right gates and shields but empty links ("Gate A2 has no next_threats", "No gate leads to Gate B"). With all links removed, 141 of 144 full maps (category × audience) pass the check after filling; the other 3 only draw organization-only gates for an individual. Links the model gives are kept.

## 2026-12-09 (household wording for Gate D)
- volcanic_eruption, extreme_weather, wildfire, nuclear_accident, online_defamation: Gate D now gives the household or personal wording beside the organization's, and an individual's map must not say bankruptcy (a volcano map for a person showed "personal bankruptcy").

## 2026-12-09 (bec_fraud: one level per step)
- bec_fraud: the time-ordered chain A1→A2→A3→A4→B→C→D1/D2→E broke the site's rule that a gate leads only to a later letter, so no map could pass. It is now A→B→C→D→E→F→G1/G2→H, the worst cases state "(via Gate H)", and the whole chain is drawn from Gate A. Found by the regression run (8-2f, three refused drafts).
- tools/run_kb_tests.mjs: a failed case now shows the site's last refusal reason.

## 2026-12-09 (small fixes from site tests)
- malware_infection: draw A1 for a computer and A2 for a phone (a phone worry drew the computer route too).
- ai_loss_of_control: Gate C no longer repeats "(final threat)" in its own words.

## 2026-12-09 (malware_infection: fake apps that take remote control)
- malware_infection: Android restricted settings at Gate B (stops fake apps getting accessibility access to control the phone); Lockdown Mode moves from a Gate A2 shield to a reply-only mention for people targeted by spyware (the model left it out for ordinary victims and the map was refused). Found with a Japanese police warning about fake apps.
- Concierge: after a refused draft, fix it and call again; never say a prescription is drawn unless the last call returned ok true.

## 2026-12-08 (structure checks in check_kb)
- tools/check_kb.mjs now also lists structure problems that trip mid-size models: a shield name used twice at one place, a gate never named in the note, structure or entry routes, and an entry gate left empty without saying so.
- car_theft and home_invasion: the note spells out the gate order (found by the new check).

## 2026-12-08 (ai_loss_of_control: explicit gate links)
- ai_loss_of_control: Gate C listed, and the note spells out each gate's next gate, that A2 stays empty and that backups go only in the worst case (Gemma left next_threats empty, copied the A1 shield to A2 and put backups at Gate C).

## 2026-12-08 (ai_loss_of_control: rebuilt on the axioms)
- ai_loss_of_control: two STOP Rules that are outside forces (attackers who plant hidden instructions; AI models whose goals are not fully understood) instead of a missing measure; A1 (prompt injection) / A2 (the model acts beyond its task) → B → C. Shields are only ones the organization sets up (prompt-injection screening, least privilege, human approval, kill switch); frontier AI laws and government testing move to the note as society's measures, since a company cannot choose them.

## 2026-12-08 (ai_loss_of_control: shorter shield names)
- ai_loss_of_control: shorter shield names, so mid-size models copy them exactly (an organization map failed the check).

## 2026-12-08 (new category: ai_loss_of_control; world-scale threats)
- ai_loss_of_control (organizations: companies using AI agents, AI developers, governments): A1 (agents with broad permissions) / A2 (powerful models released without independent testing) → B (the AI acts outside its purpose) → C (serious harm). Shields: least privilege for agents, frontier AI laws (EU AI Act enforcement from 2 August 2026, California SB 53), independent testing by AI safety institutes, human approval for irreversible actions, a kill switch; worst case: isolated backups and a manual way to run critical operations.
- job_loss: AI and automation keywords; job cuts from AI are A1, freelance work taken by AI is A3.
- Concierge: world-scale threats no person can stop get no individual map; the reply says so and offers ai_loss_of_control for organizations and nearby concrete worries. Reviewer: each shield must really stop its gate.

## 2026-12-08 (ransomware: management servers and a standby way of working)
- ransomware: tiered administration for management servers (Active Directory, virtual desktop and device management) at Gate C2 (stops D2), and a standby way of working (spare laptops or a second virtual desktop service) as a worst-case shield via G2. Found by testing a December 2026 report of an attack on a group's cloud PC (VDI) management servers.

## 2026-12-07 (new category: child_social_media)
- child_social_media (parents and schools): A1 (apps with no limits) / A2 (endless feeds and notifications) → B (hours of use, late at night) → C1 (sleep and schoolwork break down) / C2 (spending in apps). Shields: app download approval, teen account defaults, time limits and downtime, a Wi-Fi schedule, purchase approval; for schools, managed devices and phones locked away. Worst cases: local family support services, a minor's right to cancel purchases. Diagnosis and treatment stay medical and out of scope.
- child_social_media: for schools, filtering on the school network (Gate B → C1) and outside support from school social workers (worst case via C1).
- child_social_media: worst cases are described in the words of their final gate, with no added mental health crisis.

## 2026-12-06 (same shield name at two final gates)
- Site check: a shield whose name appears at two places (for example the same insurance via two final gates) is now judged by the copy whose gates the map draws. Before, a map that drew only one route could fail (home_accident B4, phishing G22, storm_wind D2).
- home_accident: the B4 insurance has its own name, "Child accident insurance that covers swallowing injuries".

## 2026-12-06 (test cases from the web: fixes found by simulation)
- home_accident: new route A6 for a small child swallowing a button battery, magnet, tobacco, detergent or medicine (B4), with screw-fastened battery compartments and child locks, and insurance at B4.
- care_safety: new route A5 for food served in a form a resident cannot swallow safely, with meal texture ordered in the record and printed on the tray label.
- rental_marketplace_scam: counterfeit items on marketplaces are now part of A2.
- family_care: wandering is now its own route, A2 → B2 (the relative goes missing) → C2 (the relative is hurt, or harms others and the family is asked to pay), with door sensors, GPS trackers with local registration, and personal liability insurance such as city schemes.
- business_disaster: draw only the routes for the hazards the worry names (a typhoon worry no longer shows earthquake shields).
- Keywords added so real cases route to the right category: business_disaster (landslide, water outage, blackout, ports closed), public_transport_accident (runway excursion), workplace_injury (electrocution, roller, chemical leak), online_defamation (fake news, AI-generated images), product_recall, care_safety, home_accident.

## 2026-12-06 (IT vendors: one side per prescription)

- it_vendor_risk: a prescription for an organization that outsources draws D1, and one for a vendor draws D2, so a vendor no longer gets the customer's contract shield.

## 2026-12-06 (cyberattacks through IT vendors)

- Added it_vendor_risk (organizations that outsource IT, and IT vendors): attackers coming in through a vendor's maintenance connection (A1) or a gap a vendor left (A2), and who bears the costs. Shields: a gateway that controls vendor access, automated scanning of firewall and cloud settings, contracts that set out security duties and liability, cyber insurance and the vendor's professional liability insurance. Checked against the Osaka General Medical Center report (2023) and Maebashi City's releases on its case against NTT East. The knowledge base now has 70 non-medical categories.

## 2026-12-06 (product recall: injury route for organizations)

- product_recall: the STOP Rule now names software, and organizations always get Gate C1 (people are hurt) as well as Gate C2 (recall costs), since injury is the main risk of automated-driving systems. Route A2 adds a fail-safe that stops the vehicle or machine safely by itself (a minimal risk manoeuvre) before Gate C1.

## 2026-12-06 (software and automated-driving recalls)

- product_recall: new route A2 for defects in software, including automated-driving systems, that reach products when they ship or through an update. Organization shields: release gates in the build pipeline (regression tests and scenario simulation) and staged over-the-air rollout with automatic halt and rollback (software update management under UN Regulation No. 156). The note mentions that Japan is considering recall duties for automated vehicles that also cover system developers and makers of retrofitted devices.

## 2026-12-06 (violence toward staff: one gate per setting)

- workplace_violence: the site check asks for every shield at a gate it draws, so shields that fit only one setting now sit at that setting's gate. A1 (sites) keeps the counter, recording, call-ending and panic-button shields; A2 (on board) has the legal penalties, rebooking and the on-board alarm; new A3 (ground staff at airports, stations and ports facing anger over a disrupted trip, drawn with A1) has automatic rebooking. The two insurance shields for the worst cases are shorter so smaller models copy them exactly.
- Concierge: never says it cannot check news when the visitor tells what they saw or went through.

## 2026-12-06 (violence toward transport crew, on-board alarm)

- workplace_violence: an on-board alarm shield (to the flight deck, driver or control centre, with police at the next stop) replaces desk panic buttons on route A2, and Gate D now reads 'a site closes or a route stops'. Ground staff at airports, stations and ports follow route A1, with the automatic rebooking shield when customers are angry about a disrupted trip.

## 2026-12-06 (violence toward transport crew)

- workplace_violence: new route A2 for passengers who abuse crew on planes, trains, buses or ships, often when a trip is disrupted. Shields: legal penalties for disrupting crew announced on board (Japan's Civil Aeronautics Act: the captain's order and a fine of up to 500,000 yen; FAA civil penalties in the US), and automatic rebooking with notices to every passenger's phone. Counter and phone-system shields are left out on board.
- The concierge no longer treats something the visitor saw or lived through as news it cannot check.

## 2026-12-06 (harassment at work, both routes)

- workplace_harassment: the agents now draw both routes for organizations too, so the staff income shield appears, and describe the worst cases in the words of the final gates instead of 'bankruptcy' or 'total loss'.

## 2026-12-06 (harassment at work, organization income shield)

- workplace_harassment: added group long-term disability income insurance as an organization shield before Gate D1 (with the limit that mental illness is often paid for a shorter period), and told the agents not to call the individual worst case bankruptcy.

## 2026-12-06 (harassment at work)

- Added workplace_harassment (power harassment, harassment over pregnancy, childcare or care leave, and bullying among colleagues; individuals and organizations). Organization shields record and keep what is said, flag abusive language and stop one manager deciding ratings or transfers alone; individual shields are an automatic recording app (where lawful), workers' compensation and sick pay, better unemployment terms, and low-cost dispute resolution. Recording done by hand is named in the reply only. workplace_violence now points to it and notes Japan's customer harassment duty from 1 October 2026. The knowledge base now has 69 non-medical categories.

## 2026-12-06 (source check, second pass)

- Checked 8 more shields against official sources; none was wrong. Two limits were added from the sources: in Japan, refunds for internet banking theft through malware or phishing are decided case by case by each bank (malware_infection), and PFAS filter certifications mainly cover PFOA and PFOS (environmental_pollution).

## 2026-12-06 (cyber incidents: full coverage)

- Added malware_infection (information stealers, banking trojans, spyware and botnets; individuals and organizations) and data_leak_org (misdirected email, lost devices and USB sticks, insiders who copy data out; organizations). account_takeover gains route A3: a stolen signed-in session replayed by an attacker, with token protection for organizations. The knowledge base now has 68 non-medical categories. In malware_infection, antivirus now names Gate C1 and EDR names Gate C2, so an organization's prescription shows a shield in front of remote control (Gate C2) too.

## 2026-12-06 (source check, first pass)

- Checked 14 shields that name a law, a date or a standard against official sources; all were correct. sexual_offence and school_safety now give the start date of the Japanese DBS system (25 December 2026). The checks and their sources are listed in the coverage sheet's source-check tab.

## 2026-12-06 (cost of living)

- Added cost_of_living (households facing rising prices, energy costs and interest rates; fixed-price energy contracts, fixed-rate or payment-capped mortgages, automatic emergency savings, public support, borrowing self-exclusion and a legal pause on collection) and business_cost_rise (organizations whose costs outrun their prices; fixed-price contracts, fixed-rate loans, price adjustment clauses, committed credit lines, public emergency finance and business rescue). Neither gives product or investment advice. Both also hold spending shields that work after one setup: lower fixed-cost contracts, payday account splitting with a capped spending card and energy-saving equipment for households; demand controllers, on-site solar or fixed-price PPAs and corporate card limits for organizations. A spending-analysis tool is named in the reply only, outside the map, because it depends on people. Retirement money worries stay in financial_elderly. The knowledge base now has 66 non-medical categories. Two organization shields were shortened so that models copy them exactly, and currency forwards and interest rate swaps were left out as closer to financial advice.

## 2026-12-06 (building equipment, family care)

- Added building_equipment (elevators, escalators, automatic doors and mechanical car parks; organizations) and family_care (caring for an ageing relative; public care services, wander alerts, care leave). The knowledge base now has 64 non-medical categories.

## 2026-12-06 (violence at work, schools, job loss, rental and marketplace scams)

- Added workplace_violence (customer harassment and attacks on staff), school_safety (intruders, children left behind, abuse by staff; organizations), job_loss (income loss; public programs and kinds of cover, no product advice) and rental_marketplace_scam. bear_damage now covers Japan and organizations (fencing, waste stations, AI camera alerts). The knowledge base now has 62 non-medical categories.

## 2026-12-06 (transport, nuclear, pollution, sexual offences, payments, recalls)

- Added public_transport_accident (rail, air and sea; passengers and operators), nuclear_accident, environmental_pollution, sexual_offence (individuals and organizations, with no victim-blaming), payment_outage and product_recall. The knowledge base now has 58 non-medical categories.

## 2026-12-06 (volcanoes, extreme weather, wildfires)

- Added volcanic_eruption, extreme_weather (heat waves, cold snaps, heavy snow, drought) and wildfire, each for individuals and organizations. The knowledge base now has 52 non-medical categories. The get_category tool no longer lists every category id in its schema (the draw tool still does), which keeps each model call under the 16,000-character budget as categories grow.

## 2026-12-06 (country hints)

- The assistant never asks for a country; when the worry shows one (a place, currency, agency or law), it names that country's programs first in its reply, while shields stay word for word. Cooling-off and platform-removal shields now list UK, EU and US equivalents beside Japan's.

## 2026-12-06 (defamation, fake jobs, embezzlement, network outages)

- Added online_defamation (false or abusive posts and impersonation accounts; individuals and organizations), fake_job_scam (fake jobs, side jobs and task scams; individuals), embezzlement (insider payment, payroll, cash and expense fraud; organizations) and comms_outage (carrier and internet outages; individuals and organizations, with JAPAN Roaming and no consumer backup lines). The knowledge base now has 49 non-medical categories.
- The site no longer refuses a knowledge-base shield because its name contains a word such as "education" (bullying's shields name education departments); invented shields are still checked.

## 2026-12-06 (medical line)

- The assistant's instructions now say that only a person's own illness, symptoms, treatment or medicines are medical, with "Our hospital wants to prevent medication errors" as an example of a worry to build with care_safety. The greeting and the knowledge-base note say the same.

## 2026-12-06 (outbreaks, theft and outages for organizations)

- Added outbreak_business (infectious disease outbreaks and food poisoning at restaurants, kitchens, care homes and workplaces), business_theft (shoplifting and break-ins at shops, offices, warehouses and sites) and service_outage (DDoS attacks, provider outages and faulty updates, and failures of the organization's own systems); all for organizations. The knowledge base now has 45 non-medical categories.

## 2026-12-06 (patient safety in hospitals and care homes)

- Added care_safety (medication errors, device settings and failures, falls and wandering, wrong patient or specimen and retained items; hospitals, clinics, pharmacies and care homes as organizations, not medical advice to a person). Shields: barcode medication administration, electronic prescribing checks and dispensing cabinets, smart infusion pumps, alarm management and device maintenance, bed-exit and door sensors, low beds and floor mats, bedside specimen labels, tagged sponge counts, automatic early warning scores; worst cases: medical liability insurance and high-limit liability cover. The knowledge base now has 42 non-medical categories.

## 2026-12-06 (workplace accidents)

- Added workplace_injury (falls from height, machinery, falling loads and forklifts, electric shock, harmful substances, heat and long hours; organizations as employers). Shields: fixed edge protection and guardrail-first scaffolding, work platforms instead of ladders, machine guards, interlocks and light curtains, two-hand controls and pull-cord stops, netting and anchored racking, forklift pedestrian detection and crane limiters, earth-leakage breakers and interlocked switchgear, substitution and local exhaust ventilation, fixed gas detectors, heat-stress sensors and cool rest areas, overtime limits enforced by the attendance system, man-down alarms; worst cases: workers' compensation and employer's liability insurance. The knowledge base now has 41 non-medical categories.

## 2026-12-06 (fires at work premises)

- Added workplace_fire (fires at factories, warehouses, shops, offices, schools and hospitals from electrical faults, batteries, sparks and heat from work, dust, arson and neighbouring fires; organizations). Shields: infrared thermography or switchgear sensors, fire-rated battery cabinets, spark detection and extinguishing in ducts, machines with built-in suppression, explosion venting, combustibles kept away from walls, fire-resistant walls, fire alarms linked to the fire service, sprinklers, fire compartments and smoke vents, gas suppression in server rooms, off-site backups and alternate sites; worst cases: workers' compensation, employer's and public liability, property and business interruption insurance. The knowledge base now has 40 non-medical categories.

## 2026-12-06 (company vehicles)

- Added fleet_accident (collisions of company cars, vans, trucks and buses; organizations). Shields: emergency braking and blind-spot systems, speed limiters, driver monitoring cameras, alcohol interlocks or breath tests the dispatch system requires, digital tachographs and hours limits in dispatch, maintenance contracts and tyre pressure monitoring, load weighing and restraint fittings, automatic crash notification, top crash-test ratings, event-uploading dashcams; worst cases: workers' compensation and employer's liability, fleet motor insurance with unlimited liability cover. The knowledge base now has 39 non-medical categories.

## 2026-12-06 (disasters for organizations)

- Added business_disaster (earthquakes, floods, storm surges, landslides and typhoons that strike an organization's site, or its suppliers and lifelines; organizations). Shields: seismic retrofit and base isolation, anchoring and bracing, earthquake early warning linked to equipment, raised critical equipment, flood barriers and backflow valves, wind-resistant roofing, suppliers in different regions, backup power and water, off-site backups and standby IT, alternate sites and mutual-support agreements, force majeure and disaster-recovery contracts; worst cases: employer's liability and workers' compensation, property and business interruption insurance, public disaster recovery loans. The knowledge base now has 38 non-medical categories.

## 2026-12-06 (stolen or lost belongings)

- Added belongings_theft (bag and phone snatching, pickpocketing, unattended bags, and phones or wallets dropped or left behind; individuals). Shields: anti-snatch basket covers, cut-resistant and locking bags, left-behind alerts, phone theft protection (Theft Detection Lock, Stolen Device Protection), SIM PIN, card alerts, Activation Lock or factory reset protection, cloud backup; worst cases: refunds of unauthorized payments, card fraud protection and phone insurance. The knowledge base now has 37 non-medical categories.

## 2026-12-06 (accidents at home)

- Added home_accident (bath drowning, falls at home, and children falling from windows or balconies, each with its own route; individuals and households). Shields: bathroom and changing-room heating on a timer, bath filling fixed at 41°C or lower, grab bars and non-slip floors, baby gates, water heaters with bath monitoring, handrails and step removal, motion-sensor night lights, fall detection, high window and balcony-door locks, rails on low windows, air-conditioner units kept 60 cm from balcony railings, climb-resistant railing panels; worst cases: life and personal accident insurance and public long-term care. Choking on food is left out as a health matter. The medical exclusion now says that preventing accidents at home or on the road, and an organization's safety management (a hospital's included), are not medical. The knowledge base now has 36 non-medical categories.

## 2026-12-06 (bicycle theft)

- Added bicycle_theft (bikes parked away from home or kept at home, and e-bike batteries and parts; individuals). Shields: rated locks with a frame mount, alarm locks, staffed or locked bike parking, locked storage with an anchor, cameras, battery locks and security fasteners, hidden trackers, registration and marking; worst cases: bicycle theft insurance and e-bike battery theft compensation. The knowledge base now has 35 non-medical categories.

## 2026-12-05 (four new categories)

- Added account_takeover (credential stuffing and SIM swaps; lockout, money, messages to contacts, and for organizations a route into the company network that continues as ransomware), deepfake_scam (cloned voice or face of a relative; individuals), home_fire (everyday fires from faults, cooking and heating, and neighbouring fires) and traffic_accident (other drivers, the person's own car including driver-assistance software faults, and walking or cycling). The knowledge base now has 34 non-medical categories.
- deepfake_scam: the note now says Content Credentials (C2PA) are not a shield.
- home_fire: added professionally monitored smoke and heat detection (Gate B), tracking-resistant plugs and outlets (Gate A1) and flame-retardant curtains, rugs and bedding (Gate A2); the temperature-limiting cooktop now also names Japan's Si-sensor gas hobs.
- earthquake_fire: added the seismic circuit breaker (Gate A2) and removed "a main breaker you can switch off before leaving", which depends on the person acting and is not a shield.

## 2026-11-28

- phishing: SPF/DKIM/DMARC marked Organization (set by the owner of the sending domain, not by the person who receives mail).
- impersonation_combined, bec_fraud: SPF/DKIM/DMARC marked Organization, for the same reason.
- ransomware: MFA on remote logins, Windows account lockout policy and MFA for internal systems marked Organization.
- phishing: protective DNS filtering moved from Gate A to Gate C1 (it stops the fake site behind a clicked link, not the email's arrival).
- phishing: added Google Account Enhanced Safe Browsing (Gate C1, stops D1), attachment scanning by the mail service (Gate B, stops C2) and disabling links in suspected phishing messages (Gate B, stops C1), for individuals.
- ransomware: added Smart App Control (Gate A3, stops B2), a standard account for daily use (Gate B2, stops D1), Controlled folder access on a home PC (Gate C2, stops E2) and OneDrive file restore (Gate E2, stops G2), for individuals.
- sns_leakage: added turning off camera location recording (Gate A2, stops B) and a private account (Gate B, stops C2), for individuals.
- stalker: added filtering messages from strangers (Gate A, stops B2).
- earthquake_collapse: added location sharing with family (Gate B, stops C2).

## 2026-11-26

- Added stranded_away_from_home, fake_online_shop and subscription_trap.

## 2026-11-21

- Checked smishing, impersonation_combined, phone_scam and service_breach.

## 2026-11-28 (later)

- phishing: the worst case via Gate G22 (personal bankruptcy after a login with stolen data) now has the same individual shields as Gate G1: legal protection for unauthorized transfers and debt relief. Before, it had only an organization shield, so an individual's map showed it empty.

## 2026-11-28 (shield catalogue)

- Added data/shield_catalogue.json: 72 general shields (with a carbon monoxide alarm, a cold-weather kit and a heat source that needs no mains power) in 8 domains, drawn from the knowledge base and generalised (no product, programme, law or phone number), for worries that are not in the knowledge base. Added from gaps found in testing: credit freeze, card controls, SIM-swap lock, image and name alerts, pipe heating cable, draining pipes before an absence, low-temperature sensor, backup power, platform payment holding.

## 2026-11-28 (storm wind)

- storm_wind: added a second path for a long power cut: Gate B → C2 (the power is cut for a long time) → D2 (the home gets dangerously cold, or a generator or heater poisons people with carbon monoxide). Backup power moved from Gate C to C2; added a cold-weather kit, a battery carbon monoxide alarm and a heat source that needs no mains power at C2. Gate C became C1 and Gate D became D1.

## 2026-11-28 (review, first batch)

- Checked and unchanged: UK APP fraud reimbursement (cap £85,000), Australia's Confirmation of Payee (live at participating banks), the US FTC Cooling-Off Rule ($25 at home, $130 at temporary locations).
- Scams Prevention Framework (phone_scam, romance_fraud, sns_investment_fraud, impersonation_combined): most obligations start on 31 March 2027; complain to the firm first, then to AFCA.
- FEMA Individual Assistance (natural_disaster, storm_wind, storm_flood, earthquake_shaking, earthquake_collapse, earthquake_fire, mega_earthquake): added that it is paid only when a declaration includes it and has been refused for some recent disasters.
- NFIP (natural_disaster, storm_flood): added that it cannot sell or renew policies during a lapse in authorization.
- storm_flood: removed Queensland's Resilient Homes Fund (closed to registrations in July 2023 and to applications on 1 December 2025).
- car_theft: removed LoJack as a US example (the legacy US LoJack RF network was decommissioned on 26 March 2026).
- child_safety, bullying: noted Australia's social media minimum age (from 10 December 2025).
- romance_fraud fully checked. The other categories keep no date until the second batch checks their remaining shields.
- storm_wind: split the worst cases. Losing the home (via C1) keeps home insurance and public disaster assistance; injury or harm to health (via D1 and D2) now has personal accident insurance.

## 2026-11-28 (review, second batch)

- bec_fraud: the AI email security example now says Abnormal AI (the company renamed itself from Abnormal Security on 16 April 2025).
- Checked and unchanged: Microsoft Defender for Office 365 impersonation protection, Confirmation of Payee (UK), FINRA Rule 4512 trusted contact, Google Family Link and Apple Screen Time / Ask to Buy / Communication Safety, Gabb Watch and Bark Watch, Bark and Qustodio, Autowatch Ghost, Thatcham-approved trackers, Disklok and The Club, Ring and Google Nest shared access, trueCall, the eSafety cyberbullying scheme, the Criminal Injuries Compensation Scheme, the Medicare Part D annual cap ($2,100 in 2026), the Equity Release Council standards, the Home Equity Access Scheme, the National Debt Helpline, crisis lines (988, Samaritans 116 123, Lifeline 13 11 14), the NPIP avian influenza monitoring, the APHIS biosecurity audit before indemnity (interim rule of December 2024), APHA compensation and EADRA owner reimbursement.
- Fully checked: bec_fraud, sns_investment_fraud, money_mule, car_theft, child_safety, bullying, home_invasion, doorstep_scam, financial_elderly, animal_disease. Left for the next run: bear_damage, natural_disaster, storm_flood, earthquake_shaking, earthquake_fire, mega_earthquake.

## 2026-11-28 (review, third batch)

- Checked and unchanged: IGBC bear-resistant certification, FEMA app, NOAA Weather Radio with SAME, Environment Agency / SEPA / Natural Resources Wales flood warnings, Hazards Near Me NSW and VicEmergency, the UK Priority Services Register, Flood Re Build Back Better (up to £10,000 through participating insurers after a flood claim), FEMA mitigation grants (BRIC was ended in April 2025, a court ruled the ending unlawful in December 2025 and FEMA reopened a combined FY2024–FY2025 funding round in 2026), iPhone Emergency SOS via satellite, the Australian Government Disaster Recovery Payment, California's Earthquake Brace + Bolt (up to $3,000 per house, plus supplemental grants for lower-income households), ShakeAlert, MyShake and Android Earthquake Alerts, the California Earthquake Authority, utility medical baseline programmes, and UL / UKCA / RCM marks.
- Fully checked: bear_damage, natural_disaster, storm_flood, earthquake_shaking, earthquake_fire, mega_earthquake. No category is now due for review.

## 2026-11-29

- phishing: a map may draw only the route the worry describes (link → C1, attachment → C2, otherwise both). The page no longer requires shields that guard a route the map does not draw.

## 2026-12-20 (draft check and test 8-6)
- Draft check for unregistered worries: a worst case may use "or" before its verb ("staff or visitors are killed") or as the knowledge base's own final threats do ("business bankruptcy or closure"). Two outcomes joined by "or" are still sent back.
- Test 8-6 (individual): stalking by an ex-partner passes as stalker or domestic_abuse; both categories fit.

## 2026-12-20 (ransomware covers every break-in from outside)
- ransomware now covers break-ins from outside with or without a ransom: new definition, STOP Rule and keywords; Gate F renamed F1 (ransom demand) and a new final Gate F2 after E1 (the stolen customer or personal data is misused, and the organization must notify, shut services down and face regulators and claims), with the breach-cost cyber insurance from data_leak_org as its worst-case shield. The key-encryption shield at E1 now names F1 and F2. Page name: "Ransomware and break-ins from outside".
- Found through test cinema-outage (109 Cinemas, December 2026): a website break-in with data theft and no ransom fitted no definition. Tests: cinema-outage expects ransomware; added breach-waf, breach-app and breach-school.
- Page code: a worst-case shield filed under one drawn final gate goes to that gate's worst case.
- Agent instruction and the ["all"] check: leave out a starting point about a device, place or target the visitor does not mention (tests 9-2 individual and vcdb-defacement drew every start).
- Test vcdb-defacement: A1 is required and A2 and A3 are allowed, since a homepage seen as replaced can come from a hijacked script or DNS record too.

## 2026-12-20 (gates every route had to pass)
A check of all 104 definitions and chains for a middle gate that every route must pass, where real incidents often skip it:
- child_safety: Gate C renamed C1; new C2 (pressured online into sending sexual images or doing what the person demands, without meeting) after B, only on the online route A2.
- overseas_crisis: Gate C renamed C1; new C2 (the fighting, the attack or the disaster reaches the person where they are, or they are detained) after B.
- bullying: Gates B and C reworded as threats; Gate D renamed D1; new D2 (the child is shut out, mocked and left alone day after day) before E. Changing schools and escalation now name D1 and D2.
- money_mule: Gate D renamed D1; new final D2 (the account is closed, the person is reported to fraud databases and may be arrested and prosecuted). Account alerts now name D1 and D2; legal help is the worst-case shield after D2.
- bec_fraud: Gate B split into B1 (account taken over) and B2 (look-alike domain or spoofed address); Gate D reworded as a threat; Gate F renamed F1 and new F2 (the request stays in email) leads to G2.
- it_vendor_risk: short-lived credentials shown only on routes A3 and A4; vendor contracts moved from Gate C to the worst case after D1 (they recover only part of the cost); new final D3 (stolen customer data misused) with the key-encryption shield and breach-cost cyber insurance.
- Tests: child-online-1, overseas-unrest-1, mule-account-1, bullying-ignore-1, bec-lookalike-1, vendor-leak-1.
- bec_fraud (decided by the author): removing metadata and removing executives' details from data brokers are taken out (they leave less material, but the gate's threat can still happen); Gate B2 split into B2 (an email that spoofs the company's own domain reaches staff), where DMARC p=reject is written, and B3 (an email from a look-alike domain reaches staff), where AI email security is written; Gate C reworded as the payment or bank-detail request.
