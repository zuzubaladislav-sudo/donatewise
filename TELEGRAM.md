# Connecting DONATEWISE to Telegram as a Mini App

DONATEWISE already includes the official Telegram Web Apps SDK
(`https://telegram.org/js/telegram-web-app.js`, see https://core.telegram.org/bots/webapps).
When it is opened inside Telegram, the app automatically:

- calls `Telegram.WebApp.ready()` and `expand()` to open full height,
- uses Telegram's **Main Button** for the main step in each flow ("Find my charity →", "Continue →", "Find my charities →", "Donate on official site"),
- shows Telegram's **Back Button** on inner pages,
- opens official donation pages, evaluator links and reports with `Telegram.WebApp.openLink()` (in the external browser, never inside the bot),
- uses haptic feedback for selections and badges,
- supports deep links: `startapp=charity_<id>` opens a charity profile directly
  (ids: `thl`, `fourpaws`, `wap`, `amf`, `hki`, `mc`, `rt`, `ra`, `irc`, `msf`).

No bot server or backend is needed. The Mini App is just the public HTTPS URL of the site.

## Steps that only the bot owner can do (about 3 minutes)

Creating a bot gives you a secret token, so this part has to be done by you in Telegram.

1. In Telegram, open **@BotFather** and send `/newbot`. Choose a name (e.g. `DONATEWISE`) and a username ending in `bot`.
   BotFather replies with a **bot token**. Keep it private: never put it in this repository or on the website.
2. Send `/newapp` to @BotFather, select your bot, and fill in:
   - Title: `DONATEWISE`
   - Description: `A smarter way to give. Discover trustworthy international charities.`
   - Photo: any 640×360 image (optional)
   - **Web App URL:** the live site URL (for example `https://<your-github-username>.github.io/donatewise/`)
   - Short name: `donatewise`
   Your Mini App link will be `https://t.me/<your_bot_username>/donatewise`.
3. Optional: add a menu button that opens the app from the chat.
   `/mybots` → your bot → **Bot Settings** → **Menu Button** → **Configure menu button**, then send the same URL and the label `Open DONATEWISE`.

That's it. Open the bot in Telegram and tap the menu button, or open the `t.me/...` link.

## Security notes
- The bot token is **not** needed by this website and must never be committed. `.gitignore` already excludes `.env`, `*.token` and `secrets*`.
- The app collects no personal data. It doesn't read `initData` for identity. Progress is stored only in the user's own browser storage.
