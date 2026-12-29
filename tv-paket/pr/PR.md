# feat(tv): audio track selection and compact player controls

**Audio tracks.** When a stream carries more than one audio track, the player shows an audio button. OK switches to the next track. The chosen language is remembered and reapplied to later titles that have it. Streams with one track show no button. It uses the HTML5 `audioTracks` list, so browsers without it are unaffected.

**Player controls.** Elapsed and total time sit on either side of the seek bar. Seek, play, audio and save are icon buttons that show their name on focus. Series details moved to the top corner. A Previous episode button joins Next episode.

**Tested**
- Samsung UE55RU7400 (2019, Tizen 5.0): audio switching between English and Turkish. This TV is below the supported 5.5 and needed a separate compatibility build, not part of this PR.
- TV unit tests: 338 passed, including new ones for track selection and previous episode.
- Not run: the Playwright e2e suite, LG webOS hardware.

Screenshots show the real player component with sample data in desktop Chrome, not a TV capture.
