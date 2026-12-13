# Yusuf & Maryam Judge You

**Your playlist. Our judgment. No mercy.**

[Try the live site](https://go.yusuf-maryam-judge-you.workers.dev/)

Yusuf & Maryam Judge You is a playful music taste comparison site. Paste a public Spotify playlist link, see how its songs and artists overlap with our reference playlist, then share the verdict as a story image.

## Why I made it

I wanted to make a small website that could judge my friends' music taste in a funny way. Once I started comparing real playlists, I noticed a problem with the score. Someone could have hundreds of songs and still match a lot of ours, while a smaller playlist could look like a perfect match just because it had fewer songs. I wanted a score that looked at both playlists fairly.

The hardest part was reading the songs in a playlist. Spotify's API had restrictions, and I didn't want people to sign in just to try my site. I tried another route and got public playlist tracks working through String's Spotify playlist integration. Now friends can paste a link without connecting their Spotify account. I'm proud I found a way to make the idea work. The lookup depends on String, so its availability and playlist coverage can change.

## How the score works

The site measures overlap from both sides of each playlist.

```text
playlist overlap = (shared items / visitor playlist + shared items / reference playlist) / 2
final score = song overlap × 70% + artist overlap × 30%
```

For example, imagine a visitor has 700 songs and 140 of them are in a 140-song reference playlist.

| Playlist | Shared songs | Songs in playlist | Coverage |
| --- | ---: | ---: | ---: |
| Visitor | 140 | 700 | 20% |
| Reference | 140 | 140 | 100% |

The song overlap is the average of those two coverage values, which is **60%**. The artist overlap is measured the same way, then both are combined using the weights above. A playlist only receives 100% when every unique song and artist matches.

Track names, artist names, and extra spaces are normalized before comparison. Duplicate tracks and repeated artists do not inflate the score. A sizeable match can also earn **QUESTIONABLE** when at least 20 songs and 20 artists are shared, even if the percentage is below that verdict's usual range.

## Verdicts

| Score | Verdict |
| ---: | --- |
| 90–100% | HOLY! |
| 55–89% | ACCEPTABLE SPECIMEN |
| 25–54% | QUESTIONABLE |
| 10–24% | EAR BREAKER |
| 0–9% | NPC MUSIC TASTE |

Yusuf and Maryam's own playlists get **ABOVE JUDGMENT**. The house rules say we get to judge everyone else, not each other.

## What it does

- Accepts public Spotify playlist links without asking visitors to sign in to Spotify.
- Compares shared songs and shared artists against our reference playlist.
- Shows the counts from both playlists so the score is easier to understand.
- Gives the visitor one of five verdicts, with a separate owner-playlist response.
- Creates a 1080 × 1920 PNG result card for sharing in a story.
- Handles invalid links, unavailable playlists, empty playlists, and provider errors.

## Built with

- React and JavaScript for the interactive page.
- Vite for local development and production builds.
- CSS for the responsive layout, motion, and result design.
- Cloudflare Workers for the hosted site and comparison endpoint.
- String's Spotify playlist integration for looking up public playlist tracks.
- Node's built-in test runner for the scoring and request tests.

## Run it locally

You need Node.js **22.12 or newer** and npm. The hosted demo uses credentials configured on its server. To run live playlist comparisons on your own machine, you need your own String API key and Spotify reference playlist URL.

```powershell
git clone https://github.com/0xJuliuss/yusuf-maryam-judge-you.git
cd yusuf-maryam-judge-you
npm.cmd ci
Copy-Item .env.example .env.local
```

Open `.env.local` and replace the example values:

```dotenv
STRING_API_KEY=your_string_api_key
REFERENCE_PLAYLIST_URL=https://open.spotify.com/playlist/your_reference_playlist_id
OWNER_PLAYLIST_URLS=https://open.spotify.com/playlist/your_first_owner_playlist_id,https://open.spotify.com/playlist/your_second_owner_playlist_id
```

`OWNER_PLAYLIST_URLS` is optional. Separate multiple playlist links with commas. The `.env.local` file is ignored by Git, so the API key stays on your computer. Never add a real key to a commit or put it in a `VITE_` variable, because browser code is public.

Start the development server:

```powershell
npm.cmd run dev
```

Open the local address Vite prints in the terminal. On macOS or Linux, use `npm` in place of `npm.cmd`.

## Checks

Run the same checks used by the GitHub Actions workflow:

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run build
```

The tests use example playlist data and mocked provider responses. They do not need a String API key.

## Project map

| File or folder | What it contains |
| --- | --- |
| `src/App.jsx` | Homepage, playlist form, loading state, and errors |
| `src/spotifyPlaylist.js` | Spotify playlist URL validation and ID extraction |
| `src/comparePlaylists.js` | Song and artist normalization, overlap, and score calculation |
| `src/verdicts.js` | Verdict wording and score ranges |
| `src/VerdictResult.jsx` | The detailed result shown to visitors |
| `src/StoryShare.jsx`, `src/storyCard.js` | Story preview and PNG image generation |
| `server/playlistComparison.js` | Playlist lookup, validation, and comparison response |
| `server/workerComparison.js`, `server/cloudflareWorker.js` | Cloudflare Worker entry point and request handling |
| `test/` | Tests for playlist links, scoring, results, and error cases |

## Help improve it

If you find a broken playlist link, a confusing score, or a bug on mobile, open a GitHub issue with steps to reproduce it. Please leave API keys and private links out of issues. Ideas for improving the scoring formula are welcome, especially examples showing how a proposed change treats playlists of different sizes.
