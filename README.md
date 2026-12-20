# Slot Machine · Web build 0.8

Created by Christos A. Kazantzoglou · CK My Apps

## Run

Open dist/index.html locally or serve the dist directory as a static website. For GitHub Pages, keep index.html and the dist directory together at the publication root. The relative paths also work in a subfolder. Use HTTPS and Safari’s Add to Home Screen feature for standalone use on iPad. The app needs no build step, backend or network API. External links in Settings require internet access.

## Launch and appearance

The game displays the supplied casino photo using a CSS blur and a translucent violet overlay. Both modes use SPIN or Enter in the bet field. The masked outlaw appears on the home screen icon, browser tab and donation dialog. The red 3 remains the JACKPOT symbol.

A fresh browser visit or standalone launch opens the optional PayPal prompt before the main menu becomes visible. SKIP and Escape go to the menu. The donation link opens separately. NEW GAME goes directly to Classic and Vintage. Returning to the menu, loading a save, resuming an active window, reloading the page and navigating through browser history all bypass the prompt. No payment is made inside the app. Donations remain available in Settings.

## Play

In Classic and Vintage, the outlaw comments on each result under the reels or terminal. Each group of remarks rotates randomly without immediate repeats. Exit remarks appear in the confirmation dialog while the game is still open. The home menu always shows the virtual funds notice.

Choose NEW GAME and Classic or Vintage. Enter an amount between €0.01 and the lesser of €200 or your available virtual balance. Each reel draws independently from ten symbols. The illustrated red 3 represents JACKPOT. A matching pair adds 2 bets, a regular triple adds 5, three BARs add 10 and three JACKPOTs add 20. These are net amounts. A miss subtracts one bet. A session starts with €100 and ends at zero or when you leave. There is no real currency or prize. The donation link is optional and independent of the game.

The two modes share a single save under ckmyapps.slotmachine.v1.save. A new game asks before replacing it. The sound preference is stored separately. Saves are browser and origin specific. Storage on file URLs, private browsing and Home Screen installs may differ. No game tracking or payment processing runs in this code.

## Verification

Run node test.cjs from this directory with Node 22 or later. Tests enumerate all 1,000 ordered outcomes per mode and cover bet limits, parsing and saved-state validation. Startup tests check the donation prompt in browsers and standalone mode.

## Notes

The design takes inspiration from Bandit, The A to Z Book of Computer Games, Thomas C. McIntire, TAB Books, 1979. The code and artwork are new. DM Mono is distributed with its SIL Open Font License in dist/OFL.txt. The EU notice is informational. Check the rules applicable to each intended country before public distribution.
