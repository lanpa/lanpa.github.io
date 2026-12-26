+++
date = '2026-12-17'
title = 'Turning a Mini Weather Clock into a Claude Usage Monitor'
description = 'An ESP-01S and a 0.96-inch OLED from a 20 RMB weather-clock kit now show my Claude 5-hour and weekly limits. It runs its own OAuth login, pins its TLS roots, and fits in 1 MB of flash. The hardest problems were the network and the power supply.'
tags = ['projects', 'esp8266', 'hardware', 'oled', 'claude', 'oauth']
image = '/images/projects/claude-usage-monitor.jpg'
draft = false
+++

{{< figure src="/images/projects/claude-usage-monitor.jpg" caption="The finished monitor: 5-hour usage with its reset time (Taipei), weekly usage, and a small clock that also proves the device hasn't hung." >}}

I use Claude a lot, and I kept running `/usage` in Claude Code to check how close I was to the 5-hour limit. So I set out to turn a "mini weather clock" kit (about 20 RMB, board TJ-56-654) into a desk display. It shows three numbers:

- **5-hour usage** in large digits, with a bar and the reset time as a clock time, e.g. `resets 20:50`
- **weekly usage** with a bar
- the **current time**, small, in the corner

Project source: [TJ-56-654-claude-usage on GitHub](https://github.com/lanpa/TJ-56-654-claude-usage).

In this post, **"we" means me and Claude Code**, Anthropic's command-line tool (the Claude CLI). I did the soldering, the wiring and the hands-on tests; Claude Code wrote, built and tested the firmware. It also dug the login details out of its own binary, which turned out to be the most reliable source for them.

## The hardware

The kit is an **ESP-01S** (ESP8266, 1 MB flash) in a socket, plus a 0.96-inch **SSD1306** OLED (128×64, I²C at `0x3C`) and an AMS1117 regulator fed from micro-USB. The OLED's I²C lines run to **GPIO0 (SDA)** and **GPIO2 (SCL)**. Those are also the ESP8266's boot-mode pins, so they must stay high at power-up. The OLED's pull-ups take care of that.

{{< figure src="/images/projects/claude-usage-monitor-case.jpg" caption="The kit's acrylic case, running an earlier firmware without the clock." >}}

The board's USB is power-only, and the ESP's RX/TX pins aren't connected to anything. For development I soldered two wires to the socket and used a CP2102 USB-serial adapter. There's no auto-reset circuit either, so flash mode is manual: bridge SDA (GPIO0) to GND, power-cycle, remove the bridge.

{{< figure src="/images/projects/claude-usage-monitor-cp2102.jpg" caption="Development wiring: a CP2102 adapter on the ESP's RX/TX pads." >}}

Before erasing anything, we read the whole 1 MB flash back to a file (48 s at 230400 baud, with esptool checking the transfer). The original clock can be restored at any time.

The panel is mounted upside down in this case. U8g2's 180° rotation (`U8G2_R2`) fixes that.

## Where the numbers come from

Claude Code's `/usage` panel reads `GET https://api.anthropic.com/api/oauth/usage` with an OAuth access token. The endpoint is **undocumented and may change**. I use it only for my own account, and the device has **its own login**, separate from my PC. If they shared one, each refresh would invalidate the other's tokens.

Rather than guess the OAuth details, we read Claude Code's own bundle. The JavaScript sits in the binary as plain text. That gave the exact authorize parameters, the token request bodies, and a few things a guess would have missed:

- The refresh request also sends `scope`.
- The response may omit `refresh_token`. In that case the client keeps the old one.
- There's a **revoke** endpoint, so "log out" on the device also logs out on the server.
- `/usage` shows `Math.floor(utilization)`. The device does the same, so 99.6% shows as 99%, as it does in Claude Code.

The login is OAuth 2.0 with **PKCE**, using the "paste the code" variant. The device's web page shows a link. You log in on a computer, the callback page shows `code#state`, and you paste that back into the device's page. The device then exchanges the code. Everything happens in the browser.

We tested the token lifecycle against the live servers with a throwaway login before writing any firmware:

| Question | Answer |
|---|---|
| Is the `user:profile` scope alone enough? | **Yes.** A leaked device token can read usage, but it **cannot run Claude** |
| How long does the access token last? | 8 hours |
| How long does the refresh token last? | About **29 days**, so not unlimited. Expect to log in again about once a month |
| Does refresh rotate the refresh token? | **Every time, with no grace period.** The old one gets `400 invalid_grant` right away |
| What does revoke do? | It kills the access token too |

The no-grace rotation means the new token pair must be saved **the moment** a refresh succeeds. The firmware writes `tokens.tmp` and renames it over `tokens.json` on LittleFS, so a power cut can't leave a half-written file.

## Firmware design

The firmware uses PlatformIO with the Arduino core 3.1.2. Its main parts:

- **A state machine:** Wi-Fi, NTP time, then either "login needed" or polling every 5 minutes, adjustable from 2 to 60 on the web page.
- **Pure logic in plain C/C++**, so it runs on a computer too: PKCE, ISO 8601 to Taipei time, token-expiry and back-off decisions, and the JSON parsing. **30 host tests** cover it, including the RFC 7636 PKCE test vector and my real usage response. The same files compile unchanged for the ESP8266. One extra test there runs the PKCE vector through BearSSL's SHA-256 on the chip itself.
- **The screens are designed on a computer.** `ui.c` uses only the U8g2 C API. A host program draws every state into a frame buffer with a no-op display driver and writes PNGs, so we could iterate on the layout without flashing anything.

{{< figure src="/images/projects/claude-usage-monitor-screens.png" caption="Rendered on a computer from the same ui.c the device runs: normal, no active 5-hour window, stale (with the reason instead of old numbers), login, the address shown after connecting, and the first fetch." >}}

- **TLS with pinned roots.** Both hosts sit behind Cloudflare, which issues certificates from Google Trust Services or Let's Encrypt. The device trusts exactly four roots, the RSA and ECDSA root of each (GTS R1/R4, ISRG X1/X2), and checks validity against NTP time.
- **Streaming JSON.** The usage response is 2.6 KB with about 30 top-level keys. An ArduinoJson filter keeps 3 of them while reading straight off the TLS socket. The request uses HTTP/1.0, so the body is never chunked.
- **A small web page** on the LAN: current values, last error, token expiry, poll interval, refresh, login and logout. Tokens never appear on the page, the screen or the serial log.

### Memory and flash

The ESP8266 has about 35 KB of free heap with Wi-Fi up. One TLS connection needs **~21.6 KB** plus BearSSL's 5.6 KB stack. Cloudflare doesn't support TLS max-fragment-length negotiation, so the full 16 KB receive buffer is required. So there's **one TLS connection at a time**, and web handlers never do network work: they set a flag and the main loop acts on it.

The firmware is **531 KB**. Normal OTA needs the new image to fit next to the running one, which on 1 MB means under about 470 KB. But the ESP8266 bootloader accepts **gzip images**. Compressed, it's **385 KB**, which fits the 430 KB of free space. So updates still work over Wi-Fi, without opening the case.

{{< figure src="/images/projects/claude-usage-monitor-ota.jpg" caption="The first over-the-air update. Note the ESP-01S antenna peeking out behind the OLED board, top left; it matters later." >}}

## Three surprises

### 1. Online, but unreachable

The device got an IP, synced the time and reached the internet, but neither my phone nor my computer could open its page. Even ping failed. The ESP answered ARP after we disabled Wi-Fi power saving, but direct traffic between Wi-Fi clients was still dropped. The tell was in the log: the access point's BSSID was a *locally administered* MAC address. That meant a secondary virtual network on the router, which keeps its clients apart. The original firmware's setup page had worked only because it was served from the clock's own hotspot. **Fix:** use the main network.

### 2. "Low memory" at login

The first login was refused. The device had 22.8 KB free and wanted 26 KB before opening TLS. The browser was holding about 10 KB in half-closed connections, with the "working…" page reloading every 2 seconds. On top of that, the one-time TLS fragment-length probe had just finished, and its buffers weren't freed yet. **Fixes:**
- TLS starts only after the web server has been quiet for 1.5 s.
- The probe runs right after the NTP sync, before anyone opens the page.
- A page-mode display buffer saves 896 B.
- The memory threshold now comes from a **measurement**, not a guess.

### 3. Small packets fine, big packets lost

In the final setup, on micro-USB power with the display mounted, things got strange. Wi-Fi took a minute to connect, NTP another minute, and web pages stopped halfway. Ping made it obvious:

| Ping size | Loss at 20.5 dBm | Loss at 13 dBm |
|---|---|---|
| 56 B | 0% | 0% |
| 500 B | 75% | **0%** |
| 1000 B | 63% | **0%** |
| 1400 B | 88% | **0%** |

Short frames got through and long ones were garbled, and the same firmware was fine on the USB-serial adapter's 3.3 V supply. The most likely cause is the supply sagging during long transmissions, with the antenna right behind the OLED board probably not helping. **Lowering transmit power from 20.5 to 13 dBm** fixed it completely, and the page now loads in 0.1 s. The proper hardware fix, a 100–470 µF capacitor across 3.3 V near the ESP, is next on my list.

### Smaller lessons

- **Arduino defines `HEX`.** Our lookup table called `HEX` compiled on the computer and broke only on the ESP.
- **The first restart after a serial flash hangs.** The ESP8266 latches its boot mode at power-on. After starting the firmware straight from the flasher, the next software restart (an OTA reboot, for example) ends up back in the bootloader. One power cycle after each USB flash fixes it.
- **Do everything in one esptool session.** Its flasher stub can't be reconnected to afterwards.
- **Cloudflare has no fragment-length support,** so plan for the full 16 KB TLS buffer.
- **160 MHz halves the TLS handshake.** It went from 4.9 s to 2.5 s. The very first handshake at 80 MHz took 11 s.

## Results

- The numbers match Claude Code's `/usage`.
- Login, logout, token refresh, back-off and the STALE screen all work, and the tokens survive restarts.
- **1-hour unattended run**, in the final setup (micro-USB, display, no serial wires), sampling `/stats` every minute: 60 of 60 samples answered, **no restarts**, heap flat at 33.6–33.9 KB (−14 B between the first and last quarter hour), and every poll succeeded, never more than 284 s since the last good fetch. Supply 3.51 V, signal −61 to −72 dBm.
- OTA works, using gzip images.

## Next

- Solder the capacitor, then try a higher transmit power again.
- A 48-hour unattended test.
- Log in again about once a month, when the refresh token expires.
