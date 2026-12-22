# Megatron-Bot

A clean client version of a WhatsApp group bot, built with Node.js and Baileys.
Group management, media downloaders, AI chat, stickers, fun and utility
commands, without view-once recovery, anti-delete, status saving or broadcast
abuse commands.

By Muhammad Tayyab Imran.

## Warning

Baileys is an unofficial WhatsApp library. It is not made or approved by
WhatsApp or Meta. Using it can get your number restricted or banned. Use a
separate number, not your main personal number, and do not spam.

## Features

- Group management: welcome and goodbye messages, antilink, antispam,
  antibadword, warn, kick, promote, demote, mute, tagall, group settings
- Media downloaders: YouTube audio and video, TikTok, Instagram, Facebook,
  X/Twitter, Spotify, Pinterest and more, through a download API
- AI: chat, image generation, summarize, rewrite, study help, speech to text
- Stickers: make stickers from images and videos, text stickers, emoji mix
- Fun: games, jokes, quotes, memes, trivia, tic tac toe, hangman
- Utility: weather, currency, crypto, dictionary, translate, QR codes,
  calculator, news, prayer and Quran commands
- Productivity: reminders, polls, save notes

233 command files are in the `commands/` folder. Run `.help` in WhatsApp
after pairing to see the full live list with aliases.

## Setup

Requirements: Node.js 18 or newer.

```bash
git clone https://github.com/CodeWithTayyab96/Megatron-Bot.git
cd Megatron-Bot
npm install --legacy-peer-deps
cp .env.example .env
```

Edit `settings.js`: set `ownerNumber` and `botNumber` to your own numbers
(country code plus number, no plus sign, no spaces). Put your own API keys in
`.env` (see `.env.example`). Keys are optional, related commands stay off
until a key is set. Never commit `.env` or the `session/` folder.

Pair and run:

```bash
node scripts/pair.js 923001234567
npm start
```

Replace the number with the bot number. Enter the pairing code in WhatsApp
under Linked Devices, then send `.help` to the bot.

## Notes

- Download commands need a `TAYYAB_API_KEY` for the download API, set it in
  your host environment variables.
- Keep the `session/` folder private. Anyone with it can use your WhatsApp
  account.
- This bot is for your own groups and contacts. Respect WhatsApp terms and
  other people's privacy.
