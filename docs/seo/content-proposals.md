# CAFE360: proposed titles, descriptions and short copy

**Status: proposals only. None of this is on the site.** It needs approval. Items marked ⚠ also need CAFE360 to confirm the facts.

Ground rules:
- Use only facts that are confirmed in `src/data`: the address (Nad Al Sheba 1, Dubai), hours (7 AM–11 PM daily), phone, and the menu.
- No claims about facilities (Wi-Fi, pets, seating) until they are confirmed.
- No keyword lists, no hidden text, and no location words in image alt text.
- Titles of about 60 characters or fewer, and descriptions of about 155 characters or fewer, so Google is less likely to cut them.

## Titles and meta descriptions

| Page | Current | Proposed title | Proposed description |
|---|---|---|---|
| Home `/` | CAFE360 \| Cafe in Nad Al Sheba, Dubai | **CAFE360 \| Café in Nad Al Sheba, Dubai** (unchanged apart from the accent, which is optional) | All-day café in Nad Al Sheba, Dubai: breakfast, bowls, sandwiches, coffee, shakes and fresh juices. Open daily 7 AM–11 PM. *(123 characters)* |
| Menu `/menu` | Menu \| CAFE360 | **Menu: Breakfast, Bowls & Coffee \| CAFE360 Dubai** | The CAFE360 menu: breakfast, bowls, salads, sandwiches, coffee, shakes and juices, with prices in AED. Nad Al Sheba, Dubai. |
| About `/about` | Our Story \| CAFE360 | **Our Story \| CAFE360, Nad Al Sheba, Dubai** | ⚠ Needs one or two real facts from CAFE360 (who, since when, what matters to them). Placeholder shape: "CAFE360 is an all-day café in Nad Al Sheba, Dubai. Good food, good coffee, good mood: full circle." |
| Visit Us `/visit-us` (was `/locations`, which now redirects) | Visit Us \| CAFE360 | **Visit CAFE360 \| Muscat St, Nad Al Sheba, Dubai** | Keep the current text, which is already good: "Find CAFE360 at Muscat St, Nad Al Sheba 1, Dubai. Open 7:00 AM to 11:00 PM. Phone +971 55 683 8426." |

In code, these are one-line changes: `metadata` in `layout.tsx`, and `pageMeta(...)` in each page.

## Short visible additions (in the existing type and layouts)

1. **Home, one factual line.** Today the page never says in plain words what CAFE360 is or where it is. Suggested text: "All-day café in Nad Al Sheba, Dubai. Open daily, 7 AM–11 PM." Two places it could go, without adding a section:
   - (a) the small line under "HUNGRY YET?" (it currently reads "Your next favourite is waiting.");
   - (b) under the "FIND CAFE360." heading, above the address card.

   Option (b) changes the least.
2. **Menu, the line under the H1.** Change "Find your next favourite." to "Breakfast, bowls, sandwiches and coffee, served all day in Nad Al Sheba." Same position and same style.
3. **About:** ⚠ two or three sentences of the real story, written with CAFE360. Don't invent history, sourcing or awards.
4. **Locations:** ⚠ only when confirmed: parking, nearby landmark, seating (indoor or terrace). One short line each, in the existing definition list (Address, Opening hours, Phone, Email, …).

## Claims that need confirmation before any copy or schema uses them

| Claim | Where it appears now | Ask CAFE360 |
|---|---|---|
| Work friendly | WE ARE section (brand line) | Wi-Fi? Power sockets? Laptop-friendly seating or hours? |
| Pet friendly | WE ARE section | Pets allowed indoors or on the terrace only? Any rules? |
| Diet friendly | WE ARE section | Fine as a brand line. For copy, which options (vegan, gluten-free, high-protein) are actually offered? |
| Specialty coffee | About highlights | Beans or roaster, and brew methods. Only then use "specialty coffee" in titles. |
| Product spellings | Menu: "Avacado", "Ceasar", "Tabbouloleh", "Expresso" | Confirm the correct names. The data is kept exactly as supplied. |
| Health-style names | "Colon Cleaning", "Flat Stomach", "Blood Sugar Level" | Their names, so the decision is theirs; worth flagging, because they read as medical claims. |
