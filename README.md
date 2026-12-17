# Mini Bank — Ayana Jakypova

Educational virtual Game Gold wallet. No real money.

- Project: Mini Bank
- Theme: Minimal Light (white and blue)
- Data: Game Gold
- Special rule: 500 Gold daily withdrawal limit across all accounts, UTC day. Savings withdrawal fee 1 Gold, interest 5% per click (rounded down).
- Live link: **add actual GitHub Pages URL after deployment**

## Setup
1. Create a new Supabase project and enable anonymous sign-ins (Authentication settings).
2. Run schema.sql once in SQL Editor.
3. Add the Project URL and public anon/publishable key in config.js. Never use a secret/service role key.
4. Open index.html with Live Server; deploy through GitHub Pages from main/root. Test in a private browser window.
Anonymous sessions isolate each visitor; clearing browser data creates a new virtual wallet.

## Concept map
- UI and labelled forms → index.html / style.css
- OOP inheritance, deposit, withdrawal, fees, interest, limit → logic.js
- Browser events and Supabase queries → app.js
- SQL tables, RLS, transactional balance update and daily limit → schema.sql
- Five automatic self-tests → tests.html / tests.js (or node tests.js)

## AI log
Record the actual three prompts you used and one actual AI mistake you detected and corrected here. Do not invent evidence.

## Teacher change request
Document and implement the actual request when provided, using a commit beginning CHANGE:.
