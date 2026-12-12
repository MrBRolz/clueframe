# Clueframe

[![Made with pollinations.ai](https://raw.githubusercontent.com/pollinations/pollinations/main/packages/ui/src/brand/badge-made-with.svg)](https://pollinations.ai/?ref=badge)

[Open Clueframe](https://mrbrolz.github.io/clueframe/) · [Camera quest #20023](https://github.com/pollinations/pollinations/issues/20023)

Tap a marker on the red-eyed tree frog, then choose **Try the quiz** and find the answer in the picture. The sample has prewritten English and Vietnamese notes. It works without an account.

![Clueframe with the interactive sample](screen.png)

## Explore your surroundings

1. Choose **Connect** to sign in with Pollinations. Review the budget and expiry on the consent screen. The suggested budget is $0.01 for one day. The app requests only GPT-5.4 Nano.
2. Open the camera or upload a picture. Tap a detail to focus on it, or keep the whole scene. You can also use **Ask about photo** on the sample.
3. Enter an optional question and choose **Explain photo**. This uses your own Pollinations credits. Tap the three markers or their matching text buttons. Try the quiz, listen with browser speech or bookmark the notes.
4. Switch EN / VI to change the interface and the language for new answers. Saved AI answers stay in their original language.

## Data and limits

Camera frames stay on your device. On request, the browser draws a JPEG (up to 1080 px on the long edge) and an optional detail crop, then sends them and the question directly to the Pollinations chat completions endpoint. The official polli-connect component handles sign-in and keeps access in session storage. No server, tracking, developer key or pasted token is required. Use the Connect menu to disconnect.

Bookmarks store photos and notes in this browser's IndexedDB until deleted. Speech may use a network service depending on your browser. Avoid sensitive images. AI answers and pin locations are approximate. This is an observation game, not a tool for high-stakes decisions.

## Run locally

Serve the folder with `python3 -m http.server 8080 --bind 127.0.0.1` and open http://127.0.0.1:8080/ in a modern browser. Camera access needs localhost or HTTPS. No build step.

The [frog photo](https://commons.wikimedia.org/wiki/File:Red_eyed_tree_frog_edit2.jpg) by Carey James Balboa, retouched by Mfield, is public domain. Manrope is distributed under the [SIL Open Font License](OFL.txt).
