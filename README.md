# Yusuf & Maryam Judge You

Your playlist. Our judgment. No mercy.

## Run locally

From the project folder in Windows PowerShell:

```powershell
npm.cmd install
npm.cmd run dev
```

Open the local URL printed by Vite. Press Ctrl+C in the terminal to stop the server.

- `index.html` provides the HTML page.
- `src/main.jsx` mounts React into that page.
- `src/App.jsx` contains the homepage and playlist form.
- `src/index.css` styles the page.

Run `npm.cmd run build` to generate the production files in `dist/`.

## Test live playlist lookup locally

The form uses String to look up a public Spotify playlist by ID. Visitors paste a link without signing into Spotify. The server uses song and artist names to calculate the overlap and returns only the counts and score.

In the project folder, create `.env.local` with a String API key for a local evaluation and the full public Spotify link for Yusuf and Maryam's reference playlist. Restart Vite after saving it.

```dotenv
STRING_API_KEY=your_local_evaluation_key
REFERENCE_PLAYLIST_URL=https://open.spotify.com/playlist/your_reference_playlist_id
```

Keep the key in `.env.local` on the server. Vite serves the comparison route in development and local preview. Check the provider's usage rights and coverage for your intended audience before a hosted launch.

The reference playlist automatically receives the **ABOVE JUDGMENT** response. Set `OWNER_PLAYLIST_URLS` in `.env.local` to a comma-separated list of additional full Spotify playlist links for Yusuf and Maryam.
