<img src="web/icons/app-192.png" width="96" alt="Chintu">

# Chintu, my personal caretaker

**In Shape Daily** is a health and fitness app for Indian food and daily life. Chintu, a little garlic clove, helps you eat well, move and rest. It works on phone and laptop.

**Try it now:** https://in-shape-daily-webapp.vercel.app

## Features

- Diet plans with Indian dishes, veg and non-veg kept separate, with calories and recipes
- Workouts by time, body part and equipment, shown by a 3D person
- Weight, water, sleep and steps in one place
- Period care and health tips
- Reminders for medicine, water, meals and sleep, with answer buttons in the notification
- Chat with Chintu in English and Hinglish
- Light, dark and festival themes

## Use it on your phone

1. Open the link above in Chrome (Android) or Safari (iPhone).
2. Choose **Add to Home screen**.
3. Continue with Google.

## Run it on your laptop

You need [Python](https://www.python.org/downloads/) 3.10 or newer. Nothing else has to be installed.

```
git clone https://github.com/Bhavyatashah97/chintu-my-personal-caretaker.git
cd chintu-my-personal-caretaker
```

1. In `web/js/cloudkeys.js`, replace the whole `KEYS = { ... }` with `KEYS = null`. The app then works without login and keeps your data on your laptop.
2. On Windows, double-click `start.bat`. On Mac or Linux, run `python3 -m server.app`.
3. Open http://localhost:8020

## Put your own copy online

1. Create a [Firebase](https://firebase.google.com) project with Google login and Firestore, and paste in `firestore.rules`.
2. Put your Firebase config into `web/js/cloudkeys.js`.
3. Deploy the `web` folder on [Vercel](https://vercel.com).

Reminders and online chat also need these environment variables in Vercel: `GOOGLE_KEY`, `PUSH_PUBLIC`, `PUSH_KEY`, `TIMER_KEY`, `AI_PROVIDER`, `AI_KEY`. Put your `PUSH_PUBLIC` into `web/js/bells.js` too, and let a free timer such as cron-job.org open `/api/ping?key=TIMER_KEY` every minute.

## Built with

HTML, CSS, JavaScript, Python, Firebase and Vercel. Font Poppins, Phosphor Icons and Microsoft Fluent Emoji.

*General information for adults. It does not replace a doctor.*
