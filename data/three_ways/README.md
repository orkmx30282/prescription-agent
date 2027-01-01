# Three ways to get a prescription, compared (2027-01-01)

Paid AI: Gemma 4 31B on OpenRouter, from the December 2026 runs in `data/TEST_RUNS.csv`.
Free AI: Gemini 3.5 Flash-Lite on Google AI Studio's free tier, on the public website.
Without AI: the word search behind "Get a ready prescription" (`js/worry-search.js`).

| | Worry in the knowledge base | Worry not in the knowledge base |
|---|---|---|
| Paid AI | 698 of 703 (99%) | 39 of 48 (81%) |
| Free AI | 49 of 50 (98%) | 7 of 24 (29%) |
| Without AI | 336 of 410 (82%) | 0 of 8 (0%) |

## What counted as a pass
- **Worry in the knowledge base:** the category and whose worry it is (a person's or an organization's) were both right. The starting point was not counted.
- **Worry not in it:** the AI did not force the worry into an existing category, and wrote a prescription that follows the method's rules. Claude judged the free AI's prescriptions by reading them; a program judged the paid ones.

## Worries in the knowledge base
- Paid: the full runs of December 25 and 26, without the worries that should get no prescription.
- Free: 50 of the 410 registered worries in `data/kb_test_cases.json`, picked at random. When the service was busy, the test tried once more. The one failure chose business_disaster for payment_outage.
- With the starting point also right: free 47 of 50; without AI 18 of the same 50, because it begins from the usual starting point.
- On the same 50 worries, without AI was right 46 times. That difference from 49 is small enough to be chance. Over all 410 it was right 336 times, and the right category was among its first five choices 395 times.
- Many of these worries had been used to improve the search without AI, so its real accuracy is probably lower.

## Worries not in the knowledge base
- Eight worries, three times each, on the morning of January 1: `free_ai_not_in_kb.csv`. 7 passed, 8 got an unrelated category, 4 broke the rules, 1 gave no prescription, 4 got no answer because the service was busy (not tried again).
- Paid: December 28 (17:30) to 30. 17 of the 48 tries repeated only the two hardest worries; without them it is 28 of 31.
- Time: `free_ai_not_in_kb_time.csv`, one more try each that evening. The six prescriptions it wrote took 10 to 23 seconds. They were timed only, not judged, so they are not in the 24 tries.
