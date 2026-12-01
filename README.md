<p align="center">
  <img src="logo.svg" width="70" alt="BubbleFM Logo" />
</p>

<h1 align="center">BubbleFM</h1>

<p align="center">
  <strong>A clean, experimental dashboard to explore your monthly Last.fm stats.</strong>
</p>

> [!NOTE]
> **Archived (BYOK Mode):** The hosted version of BubbleFM was discontinued on **December 1** after Last.fm began requiring a paid [Last.fm Pro subscription](https://support.last.fm/t/api-keys-will-require-pro-from-1st-december/121030) to keep API keys active.
>
> **Running Locally (BYOK):** BubbleFM remains functional locally under a **BYOK (Bring Your Own Key)** model. All requests go directly from your browser to `ws.audioscrobbler.com` using your own Last.fm API key (set via the key button in the UI or `VITE_LASTFM_API_KEY` in `.env.local`).
>
> **Migrated to ListenDeck:** Charts, TasteMatch, Lyrics, and Cards are available for free on [**ListenDeck**](https://listendeck.vercel.app/), powered by **ListenBrainz** (you can keep using Last.fm by syncing your scrobbles with ListenBrainz).

## About

BubbleFM is a web application that allows you to dive deep into your Last.fm listening history. Generate aesthetic charts, view your top artists and tracks, and calculate your total listening minutes for the current week or month.

With the **TasteMatch** feature, you can also compare your music taste directly with friends to see how compatible you are, discovering shared artists and tracks.

## Features

- **Individual Stats:** View your top artists, tracks, and total listening time.
- **TasteMatch:** Compare your scrobbles with another user and generate compatibility reports.
- **Customizable Reports:** Create and export beautiful, shareable reports for social media.
- **Light & Dark Mode:** Seamless theme switching to match your preference.
- **Privacy First:** All data is processed locally in your browser without tracking personal information.

## Live Demo

Experience the live application here: [https://bubblefm.vercel.app/](https://bubblefm.vercel.app/)

## Development

This project is built with Vanilla HTML, CSS, and JavaScript, bundled using Vite.

To run the project locally:

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   The app will run locally at `http://localhost:5173`. Enter your own Last.fm API key via the key icon in the header, or set `VITE_LASTFM_API_KEY` in `.env.local` (see `.env.example`).

## License

This project is open-source and licensed under the GNU General Public License v3.0 (GPL-3.0). See the `LICENSE` file for more details.
