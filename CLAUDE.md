# Learn Anything (native app): hand-over note

## What this is
A native shell (Tauri) around the "Learn Anything" web page. Goal: a real iPad app, plus a Windows .exe, from the same page. The page is a learning tool: a tutor writes lessons, questions and marks answers.
`web/index.html` is a copy of version 41 of the page. The real source and tests are in a separate private place (the OneDrive folder `learn-anything`). Do not copy lesson data, keys or personal data into this public repository.

## State
- The shell files, an icon and two GitHub build recipes exist. Results (30 Nov 2026): the Windows build WORKS (learn-anything.exe and an installer were made; not yet run on a PC). The iPad build now WORKS too, with the Tauri option `--no-sign`: it makes an unsigned .ipa of 2.2 MB with the app inside (artifact `ipad-app`). NOT yet installed or run on a real iPad. Whether the page shows and runs inside the app is unknown until then.
- `.github/workflows/ios.yml` (iPad, unsigned) was written from documents, not tested. Expect the first run to fail. It prints the list of valid build options first, so read the log and fix it.
- `.github/workflows/windows.yml` makes the Windows app. Also untested.
- Both builds start by themselves on every push to main (not for changes to .md files). Each build saves its full log on the branch `build-logs`: files `logs/ios.txt`, `logs/windows.txt` and a status file next to each (`logs/ios-status.txt`, `logs/windows-status.txt`, with the commit and the exit code). Read them with git only: `git fetch --depth=5 origin build-logs` then `git show FETCH_HEAD:logs/ios.txt` (this clone tracks only main, so use FETCH_HEAD). The status file must show the same commit as your push, or the log is old. No GitHub Actions login is needed. Loop: push a fix, wait, read the log, fix again.
- The page has no tutor in this build. It was made to run only inside Claude. It loads fonts from the internet.

## Decisions by the owner
- Free route only. No Mac. Public repository (free Mac builds on GitHub). Free Apple ID: the app is signed again every 7 days from the owner's Windows PC with Sideloadly (needs iTunes from Apple's website, not the Microsoft Store).
- Real iPad app, and the learner chooses the AI provider (Claude, Google AI Studio, others). Each learner types their own key. Keep the key in the device's secure store, never in the page.
- First step: prove the build. Install the unsigned iPad app, then test the Apple Pencil, pinch zoom, handwriting pad and the layout on a real iPad.

## Plan after the build proof
1. Provider layer: one place that sends tutor requests to the chosen provider (text, pictures for handwriting, model choice, usage limits).
2. Storage: lessons saved on the device. Keep the one-file backup. Later, a sync.
3. Replace the Claude-only parts: read aloud and dictation (use the iPad's own), downloads (share menu), lessons from Oak National Academy (open service), web search per provider.
4. Test each provider. The lesson format was tuned for one model; others write it slightly differently.
5. Offline fonts.
Each step ships alone.

## Rules from the owner (always follow)
- Talk to the owner in ASD-STE100: short, simple technical English. No jargon. A Level depth for explanations.
- No code in explanations. Explain in words.
- Ask every question with the multiple-choice question tool.
- Build, change or run things only when told to. For a plan or an investigation, give a plan only.
- Never publish a feature until it is finished, tested and has no bugs. Keep a way to go back.
- Say plainly what was tested and what was not. Do not claim that the iPad build works until it was installed and used on a real iPad.
- Keep usage low. Short status messages.
