# Cyberpunk Dev Registry

Run `npm ci` and `npm run dev`, then open http://localhost:3000. Use Node.js 22.18+ for the built-in TypeScript test runner.

Enter a name, complete five questions, and reveal a Dev ID. Each answer adds one point to a build. Ties go to the build chosen most recently. The normalized name and answers seed the ID and prophecy. Everything runs in the browser without a database or persistent storage.

Choose answers by tapping or pressing A–E. Escape goes back. Each archetype has a distinct card palette. Switch on Office Mode for a black-and-white card without changing your result.

Retake starts at question one with the same name. Change name returns to the registration screen. Reloading clears the session.

- `npm test` checks the supplied v3 card examples, validation, normalization, and tie breaks.
- `npm run build` creates the production build.
- `npm start` serves the production build.

The quiz content lives in [registry.json](app/registry.json). Keep each build's 30 prophecies in order, since their positions determine their IDs.
