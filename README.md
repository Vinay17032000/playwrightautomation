## 🏗 Self-Healing Engine Architecture

                           ┌────────────────────┐
                           │   Playwright Test  │
                           └──────────┬─────────┘
                                      │
                                      ▼
                           ┌────────────────────┐
                           │      BasePage      │
                           │  (Action Wrapper)  │
                           └──────────┬─────────┘
                                      │
                        Fast-fail (3s timeout)
                                      │
                                      ▼
                           ┌────────────────────┐
                           │    HealingEngine   │
                           └──────────┬─────────┘
                                      │
        ┌─────────────────────────────┼─────────────────────────────┐
        ▼                             ▼                             ▼
┌──────────────┐             ┌────────────────┐             ┌────────────────┐
│ LocatorCache │             │ DomExtractor   │             │ PromptBuilder  │
└──────────────┘             └────────────────┘             └────────────────┘
                                                                   │
                                                                   ▼
                                                          ┌────────────────┐
                                                          │   LLMClient    │
                                                          │  (OpenAI SDK)  │
                                                          └────────────────┘
                                                                   │
                                                                   ▼
                                                          ┌────────────────┐
                                                          │ ResponseParser │
                                                          └────────────────┘
                                                                   │
                                                                   ▼
                                                          ┌────────────────┐
                                                          │CandidateValidator│
                                                          └────────────────┘
                                                                   │
                                                                   ▼
                                                          ┌────────────────┐
                                                          │FragilityScorer │
                                                          └────────────────┘

### Healing Flow

Test → PageObject → BasePage.safeClick()

BasePage
   │
   │ locator.click(timeout=3s)
   │
   ├── SUCCESS → Continue test
   │
   └── FAILURE → HealingEngine.healAndRetry()

HealingEngine:
   │
   ├─ 1. Check Cache
   │      ├─ Found → Retry → Success
   │      └─ Not found →
   │
   ├─ 2. Extract Structured DOM
   │
   ├─ 3. Build Prompt
   │
   ├─ 4. Call OpenAI (LLM)
   │
   ├─ 5. Parse JSON Response
   │
   ├─ 6. Validate Candidates in Browser
   │        ├─ Invalid → Try next
   │        └─ Valid →
   │
   ├─ 7. Score Strategy
   │        ├─ Below threshold → Reject
   │        └─ Accept →
   │
   ├─ 8. Cache Selector
   │
   └─ 9. Retry Original Action