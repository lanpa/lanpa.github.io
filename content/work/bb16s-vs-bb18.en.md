+++
date = '2026-12-09'
title = 'Blackbird BB16S vs BB18: Same Ride, Two Bike Computers'
description = 'I recorded one ride on both units at once. BB18 passes every check on speed, distance and elevation; BB16S drops out on slow climbs and its altitude wanders by tens of metres.'
tags = ['projects', 'cycling', 'gps', 'bike computer', 'blackbird']
image = '/images/projects/bb16s-vs-bb18.svg'
draft = false
+++

{{< bbc "assets" >}}

The BB16S and the BB18 are two cheap bike computers from Blackbird, a Chinese brand. I mounted both on the same bike and recorded one ride with both at once: 28 November 2026, 13:03–13:35, a climb of about 200 m, the same road back down, then about 1 km on the flat. Then I compared the two FIT files second by second.

**Short answer: BB18 is the better unit.** Its speed, distance and elevation pass every internal check I could run. BB16S fails several of them, mostly on the slow climb.

## What the data shows

- **Speed.** On the climb, BB16S's speed is about twice as jumpy. It dropped to 0 km/h ten times (22 s in all) while I was pedalling steadily at about 60 rpm. BB18's speed never dropped out.
- **Distance.** BB16S gets distance by adding up its speed readings, so the dropouts cost it distance. Over the same 1.73 km of road, BB16S logged 6.9% less going up than coming down. BB18 matched within 1 m.
- **Elevation.** BB16S's altitude is unreliable. It "climbed" 49 m in the first minute on flat road and logged 313 m of ascent for a ~200 m climb. BB18 read the same at the same spot, up and down, within a few metres, and it matches Strava's elevation map.
- **Position.** In normal riding both are within about 5 m, roughly one lane. BB16S has twice as many large errors (10–30 m) and was 15–20 m off for the first two minutes.

I went in suspecting BB16S's GPS was jittery. That turned out to be right about speed but mostly not about position. BB16S does win on two things: it logs every second (BB18 logged every 2 s on this ride), and its auto-pause resumes 3–10 s sooner. Neither one changed the totals.

## Scorecard

Most checks below compare each unit against itself, against my cadence sensor, or against the stretch of road I rode twice. The one outside reference is Strava's elevation map, taken from my Strava GPX exports.

<div class="bbc bbc-tablebox"><table>
<thead><tr><th>What I checked</th><th>BB16S</th><th>BB18</th><th>Better</th></tr></thead>
<tbody>
<tr><th class="bbc-grp" colspan="4">Speed</th></tr>
<tr><td>Speed drops to 0 while pedalling<span class="bbc-sub">climb, cadence above 30 rpm</span></td><td class="bbc-v">10 times (22 s)</td><td class="bbc-v">never</td><td><span class="bbc-win bbc-s2"><i></i>BB18</span></td></tr>
<tr><td>Typical jump between readings 2 s apart<span class="bbc-sub">steady climb, median (99th percentile)</span></td><td class="bbc-v">0.8 km/h (7.0)</td><td class="bbc-v">0.4 km/h (3.2)</td><td><span class="bbc-win bbc-s2"><i></i>BB18</span></td></tr>
<tr><td>Wobble of speed ÷ cadence around the gear ratio<span class="bbc-sub">median (90th percentile)</span></td><td class="bbc-v">6% (30%)</td><td class="bbc-v">4% (13%)</td><td><span class="bbc-win bbc-s2"><i></i>BB18</span></td></tr>
<tr><th class="bbc-grp" colspan="4">Distance</th></tr>
<tr><td>Same 1.73 km of road, climbing vs descending<span class="bbc-sub">difference between the two passes</span></td><td class="bbc-v">−6.9%</td><td class="bbc-v">+0.1%</td><td><span class="bbc-win bbc-s2"><i></i>BB18</span></td></tr>
<tr><td>Total distance<span class="bbc-sub">best estimate of the truth is about 5.85–5.9 km</span></td><td class="bbc-v">5.65 km</td><td class="bbc-v">5.91 km</td><td><span class="bbc-win bbc-s2"><i></i>BB18</span></td></tr>
<tr><th class="bbc-grp" colspan="4">Elevation</th></tr>
<tr><td>Altitude at the same spot, descending minus climbing<span class="bbc-sub">5th to 95th percentile</span></td><td class="bbc-v">−43 to +21 m</td><td class="bbc-v">−8 to 0 m</td><td><span class="bbc-win bbc-s2"><i></i>BB18</span></td></tr>
<tr><td>Altitude vs Strava's elevation map<span class="bbc-sub">typical (worst 5%) after a constant offset</span></td><td class="bbc-v">7.4 m (45 m)</td><td class="bbc-v">2.6 m (6.8 m)</td><td><span class="bbc-win bbc-s2"><i></i>BB18</span></td></tr>
<tr><td>Total ascent<span class="bbc-sub">Strava's elevation map gives 188–196 m</span></td><td class="bbc-v">313 m</td><td class="bbc-v">201 m</td><td><span class="bbc-win bbc-s2"><i></i>BB18</span></td></tr>
<tr><td>Fastest 60 s climb rate recorded<span class="bbc-sub">BB16S's peak came on flat road at 18 km/h</span></td><td class="bbc-v">3,276 m/h</td><td class="bbc-v">1,200 m/h</td><td><span class="bbc-win bbc-s2"><i></i>BB18</span></td></tr>
<tr><th class="bbc-grp" colspan="4">Position</th></tr>
<tr><td>Climb track vs descent track on the same road<span class="bbc-sub">median (90th percentile); one lane is about 3–6 m</span></td><td class="bbc-v">5.4 m (22 m)</td><td class="bbc-v">5.3 m (11 m)</td><td><span class="bbc-win bbc-s2"><i></i>BB18</span></td></tr>
<tr><td>Track wobble on the climb<span class="bbc-sub">acceleration implied by positions, median</span></td><td class="bbc-v">0.22 m/s²</td><td class="bbc-v">0.16 m/s²</td><td><span class="bbc-win bbc-s2"><i></i>BB18</span></td></tr>
<tr><td>First two minutes<span class="bbc-sub">may depend on how long each unit had a fix before I pressed start</span></td><td class="bbc-v">15–20 m off</td><td class="bbc-v">settled</td><td><span class="bbc-win bbc-s2"><i></i>BB18</span></td></tr>
<tr><th class="bbc-grp" colspan="4">Recording</th></tr>
<tr><td>Recording interval<span class="bbc-sub">as set on this ride</span></td><td class="bbc-v">every 1 s</td><td class="bbc-v">every 2 s</td><td><span class="bbc-win bbc-s1"><i></i>BB16S</span></td></tr>
<tr><td>Auto-pause resume<span class="bbc-sub">BB18 still bridges the distance</span></td><td class="bbc-v">immediate</td><td class="bbc-v">3–10 s late</td><td><span class="bbc-win bbc-s1"><i></i>BB16S</span></td></tr>
<tr><td>Sensors logged<span class="bbc-sub">pairing, not a unit difference</span></td><td class="bbc-v">heart rate, cadence</td><td class="bbc-v">none</td><td><span class="bbc-win bbc-tie">No difference</span></td></tr>
</tbody>
</table></div>

## The route, and the stops

Both units agree on this part. I climbed about 200 m over 2.4 km to a high point at 13:20, came back down the same road, then rode about 1 km on the flat to finish north-east of the start.

I stopped five times: a minute at the top (13:20:19–13:21:19), then 57 s, 14 s, 44 s and 26 s on the way down. Both units auto-paused at the same moments, the bike moved only 2–6 m during each pause, and my heart rate fell from 177 to 154 bpm during the stop at the top.

The descent turns out to be useful. It covers the same road as the climb, so each unit can be checked against itself: the road is the same length both ways and sits at the same height.

## Speed: BB16S falls apart below 10 km/h

On the steep part of the climb my cadence held at 60–70 rpm, so the true speed barely changed. BB18 tracks that. BB16S swings between 3 and 10 km/h and keeps dropping to zero. At 13:06:58 one of those drops even triggered its auto-pause for 3 s while I was pedalling. On the faster descent the two units agree closely.

{{< bbc "speed" >}}

**Speed vs cadence.** In a fixed gear, speed divided by cadence should stay constant. Around each local gear ratio, BB16S's ratio wobbles by a median 6% (90th percentile 30%). BB18 wobbles by 4% (90th percentile 13%).

**Reading-to-reading jumps.** On the steady climb, the typical change between two readings 2 s apart is 0.8 km/h for BB16S and 0.4 km/h for BB18. 1% of BB16S's jumps exceed 7 km/h, against 3.2 km/h for BB18.

## Distance: BB16S under-counts the climb by about 7%

The two units measure distance differently. **BB16S adds up its speed readings** (speed × time), so every speed dropout is lost distance. **BB18 adds up the gaps between GPS positions.**

To find the true figure without a map, I matched the stretches of road I rode both ways, 1.73 km in total. A unit that measures well should get the same length going up at 7 km/h as coming down at 20+ km/h.

{{< bbc "dumbbell" >}}

### Where the 264 m gap comes from

BB16S totalled **5.65 km** and BB18 **5.91 km**. More than half of the difference builds up on the climb. Another chunk comes from the first two minutes, while BB16S's GPS was still settling.

<div class="bbc bbc-tablebox bbc-narrow"><table>
<thead><tr><th>Part of the ride</th><th>BB16S</th><th>BB18</th><th>Gap</th></tr></thead>
<tbody>
<tr><td>Flat start</td><td class="bbc-v">594 m</td><td class="bbc-v">641 m</td><td class="bbc-v">+47 m</td></tr>
<tr><td>Climb</td><td class="bbc-v">1,787 m</td><td class="bbc-v">1,936 m</td><td class="bbc-v">+149 m</td></tr>
<tr><td>Around the top (1-min stop)</td><td class="bbc-v">6 m</td><td class="bbc-v">14 m</td><td class="bbc-v">+8 m</td></tr>
<tr><td>Descent (incl. 4 stops)</td><td class="bbc-v">2,243 m</td><td class="bbc-v">2,255 m</td><td class="bbc-v">+12 m</td></tr>
<tr><td>Flat finish</td><td class="bbc-v">1,016 m</td><td class="bbc-v">1,065 m</td><td class="bbc-v">+49 m</td></tr>
<tr class="bbc-total"><td>Total</td><td class="bbc-v">5,646 m</td><td class="bbc-v">5,910 m</td><td class="bbc-v">+264 m</td></tr>
</tbody>
</table></div>

BB18 does not add fake distance at stops. It resumes 3–10 s after BB16S and then bridges the gap in one jump. Those jumps total 77 m, and BB16S measured 87 m of riding in the same seconds.

On the flat finish, both units' speed readings agree, but BB18's position-based distance runs 4% higher. I can't tell which is right there without a map. My best estimate for the true distance is **about 5.85–5.9 km**.

## Elevation: BB18's altitude is consistent; BB16S's wanders by tens of metres

The first minute is flat road. I rode it at 17–20 km/h with my heart rate at 127–134 bpm, and BB18 shows it flat. BB16S has the altitude rising 49 m in that minute, which would be a 16% gradient taken at 18 km/h. Four minutes later it drops 42 m in 45 s while I was still climbing.

**Same spot, up vs down.** On the shared road, BB18 reads a steady 6 m lower on the way down at every point, ±1 m. That is ordinary barometric drift over half an hour. BB16S's difference ranges from −43 m to +21 m (5th to 95th percentile).

**Strava's elevation map agrees.** Strava swaps in elevation from its own map, which gives an outside reference. After a constant 6 m offset, BB18 stays within 2.6 m of the map most of the time (worst point 9 m), and its 196 m of climbing (counting rises over 3 m) matches the map's 188–196 m. BB16S is typically 7 m off and up to 45 m off at the worst 5% of points.

{{< bbc "alt" >}}

## Position: similar most of the time; BB16S has the bigger misses

On a two-lane road, the climb and descent passes should sit about one lane apart, 3–6 m. Both units show a median gap of about 5 m (BB16S 5.4 m, BB18 5.3 m). The difference is in the tail: 10% of BB16S's points sit more than **22 m** from its own other pass, compared with **11 m** for BB18.

Compared at the same moment, the two units are a median 6 m apart. BB16S's track lags BB18's by about 1 s.

{{< bbc "map" >}}

{{< bbc "cdf" >}}

## What Strava changes, and when it matters

I compared the GPX files exported from Strava with the original FIT files, point by point. Strava kept every point and timestamp (832 and 1,696) and did not smooth, resample or trim the tracks. Heart rate, cadence and temperature come through unchanged. Four things differ.

<div class="bbc bbc-tablebox"><table>
<thead><tr><th>What changed</th><th>Evidence</th><th>Does it matter?</th></tr></thead>
<tbody>
<tr><td>Elevation replaced with Strava's map, in both files</td><td>Both files start at exactly 25.7 m and end at 19.9 m. Where the tracks are within 3 m of each other, their elevations agree to 0.2 m, while the units' own altitudes differ by 11 m.</td><td>It hides BB16S's altitude problems. On Strava, the two activities show 191 m and 195 m of climbing.</td></tr>
<tr><td>BB16S's stuck positions filled in</td><td>BB16S repeated its previous position 214 times. Strava moved 161 of them, by up to 12 m, to points between the neighbouring fixes. It left the slow-speed ones, where the move would be under about 2 m.</td><td>The track looks smoother. The position results don't change: on Strava's coordinates, BB16S still has 22 m misses in its worst 10%.</td></tr>
<tr><td>Coordinates rounded to 6 decimal places</td><td>Every point moves by up to 7 cm.</td><td>No.</td></tr>
<tr><td>Speed, distance, pauses, laps and device name dropped</td><td>The GPX has none of these fields. The 14 records where BB16S had no cadence reading now show 0.</td><td>BB16S's speed dropouts disappear from view. Any app reading the GPX has to recompute distance from positions.</td></tr>
</tbody>
</table></div>

**For comparing units, use the FIT files.** The GPX exports hide BB16S's two biggest problems: its own altitude is gone, and there is no speed field.

**On Strava itself, distance comes from each unit and elevation from the map.** The activity pages show 5.64 km for BB16S and 5.91 km for BB18, the units' own figures. So BB16S's shortfall carries straight into Strava, along with a lower average speed (12.1 vs 12.5 km/h) and a lower energy estimate (154 vs 160 kJ). Elevation shows 191 m and 195 m, both from the map, so BB16S's 313 m never appears.

Moving time is Strava's own calculation: 28:00 for BB16S and 28:25 for BB18, against about 28:10 of actual riding. The difference comes from how each unit pauses and resumes, not from accuracy.

## Limits of this comparison

**It's one ride.** GPS quality depends on where each unit sits on the bars. The next test should swap the two mounts: if BB16S still drops its speed on climbs, the problem is the unit.

**Distance has no outside reference.** Elevation is checked against Strava's map, but distance and position rely on self-consistency, the cadence sensor, and the road ridden twice. Pinning down the true distance would take the road length from a route planner.

**Settings differed.** BB18 recorded every 2 s and had no heart-rate or cadence sensor paired. Recording every second may be an option on BB18, and that would give more detail through hairpins.

---

*Data: BB16S file `1164776594.fit` (1,696 records) and BB18 file `sportRecord_20261128130310.fit` (832 records), plus the Strava GPX exports `20261128130314.gpx` (BB16S) and `20261128130311.gpx` (BB18). Times are local (UTC+8).*
