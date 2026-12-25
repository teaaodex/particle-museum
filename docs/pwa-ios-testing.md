# iPhone/iPad PWA verification

Playwright WebKit checks the web platform path but is not a substitute for an installed iOS home-screen app. Record the device model, iOS version, Safari version, and whether the app was launched from its home-screen icon for each real-device run.

1. In Safari, open the HTTPS site, use Share → Add to Home Screen, and confirm the Particle Museum icon and standalone title.
2. Launch from the new home-screen icon. Confirm the app opens without Safari chrome and the mobile navigation respects the safe areas.
3. Open Settings → Data & Storage and confirm the saved-work count and storage information are visible.
4. Start automatic saving, accept the data-use confirmation, background the app briefly, then return. Confirm the queue resumes and the stored count advances without duplicating completed work.
5. Wait for 1,000/1,000 saved, enable Airplane Mode, force-close and relaunch the home-screen app, and open several works. Confirm the shell, settings, and cached works remain available.
6. Disable Airplane Mode, use Clear Offline Save, and confirm the count returns to zero and automatic saving is off.
7. Repeat after installing from Safari separately; do not assume Safari-tab Cache Storage is shared with the home-screen app.
8. Repeat under low device storage if possible. Verify a quota/eviction failure is shown as incomplete and that retrying after freeing space works.

On iOS, background execution and persistent-storage guarantees are controlled by the OS. Keep the app in the foreground until saving completes; the app resumes incomplete downloads when reopened.
