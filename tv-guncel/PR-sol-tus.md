## What changes

On the TV app, Left stopped at the first card of a row. To reach the main menu from a lower row you had to press Up until you were at the top of the page and then press Left.

- A new Left press on the first card now opens the main menu at the current page.
- Right from the menu returns to the card you came from, as long as its page is still shown.
- Holding Left still stops at the first card, so fast scrolling never lands in the menu.
- Rows inside a dialog or the fullscreen player still stop at both ends.

## A deliberate rule this changes

`checkHorizontalRail` asserted that Left stays on the first item, so this was intended behaviour. I updated that assertion and the "Horizontal navigation" section of `docs/architecture/tv-application.md`. If you prefer the old rule, feel free to close this.

## Testing

- New `rail-menu.e2e.ts`: open, return, held key, and changing page from the menu.
- TV unit tests (498), lint, type check, unused-code and function-size checks pass.
- Full TV e2e: 370 passed, 1 skipped, 2 failed (`home-feature.e2e.ts:438`, `tmdb-person.e2e.ts:545`). Both also failed for me on unmodified `master`.
- `pnpm run pr:check` did not finish cleanly on my Mac: seven of its eight coverage projects pass, but in `web-backend` the two `oversized: true` tests in `hosted-playlist-reply.spec.ts` and `hosted-xtream-reply.spec.ts` time out, also when run alone. This PR does not touch `apps/web-backend`. Because of that, the patch coverage report was not produced locally.
- Used on a 2019 Samsung TV (Tizen 5.0) with its remote.

Independent of #2818.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
