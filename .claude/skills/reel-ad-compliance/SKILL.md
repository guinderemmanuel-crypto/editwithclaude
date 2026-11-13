---
name: reel-ad-compliance
description: Flag Meta (Facebook/Instagram) and TikTok ad-policy risks in a reel's script, captions and callouts before it runs as a paid ad. Use when the video is an ad, or when the editor says "will this get rejected", "ad policy", "compliance", "is this claim OK", "Meta rejected it", "make it safer", or the script mentions earnings, income, results, before/after, health, weight, or testimonials.
---

# Ad compliance check

This is a **flag-and-suggest** review, not legal advice. You flag risks and propose safer variants. **The speaker's words are never changed silently**: captions must match the audio, and only the client can decide to re-record, cut a line or accept the risk.

## When to run it

On every video whose goal is a paid ad: during planning (step 2 of `reel-edit`) on the transcript plus your planned callouts, and again in QA on the final callout list.

## What to flag (Meta Advertising Standards, which TikTok mostly mirrors)

| Risk | Examples | Why it's flagged |
|---|---|---|
| **Income / earnings claims** | "make $10k a month", "earn half of what your clients make", "quit your job in 30 days" | Unrealistic or unsubstantiated financial claims; "get rich quick" / MLM-style. |
| **"Get rich" language** | "get rich online", "financial freedom guaranteed", "passive income while you sleep" | Same policy; a frequent cause of rejections and account restrictions. |
| **Unverifiable results / testimonials** | "X signed a client in 3 weeks", "our members 10x'd" | A typical result? Is there proof? FTC rules also require typical-results disclosure in the US. |
| **Personal-attribute hooks** | "Are you broke?", "Struggling with debt?", "Other moms like you...", "Are you over 50?" | Meta forbids implying you know someone's personal attributes (finances, health, age, race, religion, sexual orientation...). |
| **Before/after** | split screens, "day 1 vs day 90", body or face comparisons | Prohibited for health/weight/cosmetic; risky everywhere. |
| **Health / medical claims** | "cures", "lose 10 kg", "clinically proven" without a source | Restricted; needs substantiation. |
| **Fake urgency / misleading** | a fake countdown, "only 3 spots" when it isn't true, fake UI buttons | Misleading-practices policy. |
| **"Free" that isn't** | "free class" that leads straight to a paid upsell with no disclosure | OK if the free thing is real; flag if the catch is hidden. |
| **Prohibited / restricted content** | tobacco/vapes, weapons, crypto (needs authorization), gambling, dating, alcohol targeting minors | Different approval paths; ask the editor. |
| **Platform UI / brand misuse** | Meta/IG logos, "As seen on Facebook", fake notifications | Brand-usage rules. |

Graphics count too: a `Stamp` saying "$10K/MONTH" is a bigger flag than the same words spoken once.

## Output format

For each flag:

```
[HIGH] 0:06 "you can make 10 to 20 thousand a month" — income claim (spoken + callouts $10K / $20K)
  Risk: Meta may reject or limit delivery; unsubstantiated earnings claim.
  Safer options (client decides):
   a) Keep the audio; change the callouts to the mechanism: "EARN A COMMISSION" instead of the $ numbers.
   b) Cut the line (cut.remove from "make" to "month") — check the sentence still flows.
   c) Re-record without the figure: "...and build a service you can charge for."
   d) Keep as is and add a disclaimer in the ad copy: "Results vary; not typical."
```

Severity: **HIGH** = likely rejection (income claims, personal attributes, before/after for health). **MEDIUM** = possible restriction or a reviewer judgment call (testimonials without proof, "get rich" phrasing in passing). **LOW** = best practice (vague urgency).

## Rules

- **Never** edit caption text to soften a claim the speaker made. Captions must match the audio. Options are to cut the line, change the graphic, re-record, or accept it.
- You **may** propose different callout text (graphics are the editor's choice), but keep the original in the plan so the editor sees the change.
- Put the flags in the plan you show the editor, and in `jobs/<job>/notes.md`. Don't bury them.
- If the editor says "the client accepts it", note that in `notes.md` and move on.
- This isn't legal advice. For regulated categories (finance, health, crypto), recommend the client's own review.
