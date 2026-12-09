+++
date = '2026-12-09'
title = 'Blackbird BB16S vs BB18：同一趟騎乘，兩台碼表誰比較準？'
description = '同一趟騎乘用兩台碼表同時記錄。BB18 在速度、距離、海拔的每項檢驗都過關；BB16S 慢速爬坡時速度會掉成 0，海拔也會飄上幾十公尺。'
tags = ['projects', 'cycling', 'gps', 'bike computer', 'blackbird']
image = '/images/projects/bb16s-vs-bb18.svg'
draft = false
+++

{{< bbc "assets" >}}

BB16S 和 BB18 是中國品牌 Blackbird 的兩款平價碼表。我把兩台裝在同一台車上，同一趟騎乘同時記錄：2026 年 11 月 28 日 13:03–13:35，先爬約 200 m，原路下坡，最後再騎約 1 km 平路。然後把兩個 FIT 檔逐秒拿來比對。

**結論：BB18 比較好。** 它的速度、距離和海拔通過了我能做的每一項內部檢驗。BB16S 有好幾項沒過，問題大多出在慢速爬坡。

## 數據說了什麼

- **速度。** 爬坡時，BB16S 的速度跳動大約是 BB18 的兩倍。我以約 60 rpm 穩定踩踏時，它掉到 0 km/h 十次（合計 22 秒）。BB18 的速度從來沒掉過。
- **距離。** BB16S 的距離是把速度讀數累加起來算的，所以速度一掉就少算距離。同一段 1.73 km 的路，BB16S 上坡記的比下坡少了 6.9%。BB18 上下坡相差不到 1 m。
- **海拔。** BB16S 的海拔不可靠。平路的第一分鐘它就「爬升」了 49 m，一段約 200 m 的爬坡被記成 313 m 總爬升。BB18 在同一個地點上坡和下坡的讀數只差幾公尺，也和 Strava 的高度地圖吻合。
- **位置。** 正常騎乘時兩台都在約 5 m 以內，大概一個車道寬。BB16S 的大誤差（10–30 m）是 BB18 的兩倍，而且前兩分鐘偏了 15–20 m。

我原本就懷疑 BB16S 的 GPS 會飄。結果在速度上確實如此，但位置大致上還好。BB16S 也有兩點贏：它每秒記錄一次（這趟 BB18 是每 2 秒一次），自動暫停後也早 3–10 秒恢復記錄。不過這兩點都沒有影響總數。

## 評分表

以下大多數檢驗是拿每台碼表跟自己比、跟我的踏頻感測器比，或跟我騎了兩次的同一段路比。唯一的外部參考是 Strava 的高度地圖，取自我從 Strava 匯出的 GPX 檔。

<div class="bbc bbc-tablebox"><table>
<thead><tr><th>檢驗項目</th><th>BB16S</th><th>BB18</th><th>較好</th></tr></thead>
<tbody>
<tr><th class="bbc-grp" colspan="4">速度</th></tr>
<tr><td>踩踏中速度掉到 0<span class="bbc-sub">爬坡、踏頻高於 30 rpm</span></td><td class="bbc-v">10 次（22 秒）</td><td class="bbc-v">從未</td><td><span class="bbc-win bbc-s2"><i></i>BB18</span></td></tr>
<tr><td>間隔 2 秒的兩筆讀數典型跳動<span class="bbc-sub">穩定爬坡，中位數（第 99 百分位）</span></td><td class="bbc-v">0.8 km/h（7.0）</td><td class="bbc-v">0.4 km/h（3.2）</td><td><span class="bbc-win bbc-s2"><i></i>BB18</span></td></tr>
<tr><td>速度 ÷ 踏頻在齒比附近的晃動<span class="bbc-sub">中位數（第 90 百分位）</span></td><td class="bbc-v">6%（30%）</td><td class="bbc-v">4%（13%）</td><td><span class="bbc-win bbc-s2"><i></i>BB18</span></td></tr>
<tr><th class="bbc-grp" colspan="4">距離</th></tr>
<tr><td>同一段 1.73 km，上坡 vs 下坡<span class="bbc-sub">兩次通過的差異</span></td><td class="bbc-v">−6.9%</td><td class="bbc-v">+0.1%</td><td><span class="bbc-win bbc-s2"><i></i>BB18</span></td></tr>
<tr><td>總距離<span class="bbc-sub">實際距離的最佳估計約 5.85–5.9 km</span></td><td class="bbc-v">5.65 km</td><td class="bbc-v">5.91 km</td><td><span class="bbc-win bbc-s2"><i></i>BB18</span></td></tr>
<tr><th class="bbc-grp" colspan="4">海拔</th></tr>
<tr><td>同一地點的海拔，下坡減上坡<span class="bbc-sub">第 5 到第 95 百分位</span></td><td class="bbc-v">−43 到 +21 m</td><td class="bbc-v">−8 到 0 m</td><td><span class="bbc-win bbc-s2"><i></i>BB18</span></td></tr>
<tr><td>海拔 vs Strava 高度地圖<span class="bbc-sub">扣除固定偏移後的典型誤差（最差 5%）</span></td><td class="bbc-v">7.4 m（45 m）</td><td class="bbc-v">2.6 m（6.8 m）</td><td><span class="bbc-win bbc-s2"><i></i>BB18</span></td></tr>
<tr><td>總爬升<span class="bbc-sub">Strava 高度地圖為 188–196 m</span></td><td class="bbc-v">313 m</td><td class="bbc-v">201 m</td><td><span class="bbc-win bbc-s2"><i></i>BB18</span></td></tr>
<tr><td>記錄到的最快 60 秒爬升率<span class="bbc-sub">BB16S 的峰值出現在時速 18 km 的平路上</span></td><td class="bbc-v">3,276 m/h</td><td class="bbc-v">1,200 m/h</td><td><span class="bbc-win bbc-s2"><i></i>BB18</span></td></tr>
<tr><th class="bbc-grp" colspan="4">位置</th></tr>
<tr><td>同一條路的上坡軌跡 vs 下坡軌跡<span class="bbc-sub">中位數（第 90 百分位）；一個車道約 3–6 m</span></td><td class="bbc-v">5.4 m（22 m）</td><td class="bbc-v">5.3 m（11 m）</td><td><span class="bbc-win bbc-s2"><i></i>BB18</span></td></tr>
<tr><td>爬坡時的軌跡晃動<span class="bbc-sub">由位置推算的加速度，中位數</span></td><td class="bbc-v">0.22 m/s²</td><td class="bbc-v">0.16 m/s²</td><td><span class="bbc-win bbc-s2"><i></i>BB18</span></td></tr>
<tr><td>前兩分鐘<span class="bbc-sub">可能取決於按下開始前各自定位了多久</span></td><td class="bbc-v">偏 15–20 m</td><td class="bbc-v">已穩定</td><td><span class="bbc-win bbc-s2"><i></i>BB18</span></td></tr>
<tr><th class="bbc-grp" colspan="4">記錄</th></tr>
<tr><td>記錄間隔<span class="bbc-sub">這趟的設定</span></td><td class="bbc-v">每 1 秒</td><td class="bbc-v">每 2 秒</td><td><span class="bbc-win bbc-s1"><i></i>BB16S</span></td></tr>
<tr><td>自動暫停後恢復記錄<span class="bbc-sub">BB18 事後仍會補上這段距離</span></td><td class="bbc-v">立即</td><td class="bbc-v">晚 3–10 秒</td><td><span class="bbc-win bbc-s1"><i></i>BB16S</span></td></tr>
<tr><td>記錄的感測器<span class="bbc-sub">是配對設定，不是機器差異</span></td><td class="bbc-v">心率、踏頻</td><td class="bbc-v">無</td><td><span class="bbc-win bbc-tie">沒差別</span></td></tr>
</tbody>
</table></div>

## 路線與停車

這部分兩台是一致的。我在 2.4 km 內爬了約 200 m，13:20 到達最高點，原路下坡，再騎約 1 km 平路，終點在起點的東北方。

我停了五次：山頂停一分鐘（13:20:19–13:21:19），下坡途中又停了 57 秒、14 秒、44 秒和 26 秒。兩台都在同樣的時間點自動暫停，每次暫停時車子只移動了 2–6 m；山頂那次停車，我的心率從 177 降到 154 bpm。

下坡其實很有用。它和上坡是同一條路，所以每台碼表都可以跟自己比：同一條路上坡、下坡的長度一樣，高度也一樣。

## 速度：BB16S 低於 10 km/h 就亂掉

爬坡陡段我的踏頻維持在 60–70 rpm，所以實際速度幾乎沒變。BB18 有反映出這一點。BB16S 則在 3 到 10 km/h 之間來回擺盪，還一直掉到 0。13:06:58 有一次掉到 0，甚至讓它在我還在踩的時候自動暫停了 3 秒。到了速度較快的下坡，兩台就相當一致。

{{< bbc "speed" >}}

**速度 vs 踏頻。** 固定檔位時，速度除以踏頻應該是定值。在各段的齒比附近，BB16S 的比值晃動中位數是 6%（第 90 百分位 30%），BB18 是 4%（第 90 百分位 13%）。

**相鄰讀數的跳動。** 穩定爬坡時，間隔 2 秒的兩筆讀數，BB16S 的典型變化是 0.8 km/h，BB18 是 0.4 km/h。BB16S 有 1% 的跳動超過 7 km/h，BB18 則是 3.2 km/h。

## 距離：BB16S 爬坡少算約 7%

兩台計算距離的方法不同。**BB16S 把速度讀數累加**（速度 × 時間），所以速度每掉一次就少算一段距離。**BB18 則是把 GPS 位置之間的距離加總。**

為了在沒有地圖的情況下找出真實距離，我把上下坡都騎過的路段配對起來，總共 1.73 km。量得準的碼表，以 7 km/h 上坡和以 20+ km/h 下坡量到的長度應該要一樣。

{{< bbc "dumbbell" >}}

### 264 m 的差距從哪來

BB16S 總共記了 **5.65 km**，BB18 是 **5.91 km**。超過一半的差距累積在爬坡段。另一部分來自前兩分鐘，那時 BB16S 的 GPS 還沒穩定。

<div class="bbc bbc-tablebox bbc-narrow"><table>
<thead><tr><th>路段</th><th>BB16S</th><th>BB18</th><th>差距</th></tr></thead>
<tbody>
<tr><td>起步平路</td><td class="bbc-v">594 m</td><td class="bbc-v">641 m</td><td class="bbc-v">+47 m</td></tr>
<tr><td>爬坡</td><td class="bbc-v">1,787 m</td><td class="bbc-v">1,936 m</td><td class="bbc-v">+149 m</td></tr>
<tr><td>山頂附近（停 1 分鐘）</td><td class="bbc-v">6 m</td><td class="bbc-v">14 m</td><td class="bbc-v">+8 m</td></tr>
<tr><td>下坡（含 4 次停車）</td><td class="bbc-v">2,243 m</td><td class="bbc-v">2,255 m</td><td class="bbc-v">+12 m</td></tr>
<tr><td>終點平路</td><td class="bbc-v">1,016 m</td><td class="bbc-v">1,065 m</td><td class="bbc-v">+49 m</td></tr>
<tr class="bbc-total"><td>合計</td><td class="bbc-v">5,646 m</td><td class="bbc-v">5,910 m</td><td class="bbc-v">+264 m</td></tr>
</tbody>
</table></div>

BB18 停車時不會多算假距離。它比 BB16S 晚 3–10 秒恢復記錄，然後一次跳過這段空檔。這些跳躍合計 77 m，而 BB16S 在同樣這幾秒內量到 87 m 的騎乘距離。

在終點前的平路，兩台的速度讀數一致，但 BB18 用位置算出的距離多了 4%。沒有地圖，我沒辦法判斷這段哪台對。我對真實距離的最佳估計是**約 5.85–5.9 km**。

## 海拔：BB18 很穩定，BB16S 會飄幾十公尺

第一分鐘是平路。我以 17–20 km/h 騎，心率 127–134 bpm，BB18 也顯示是平的。BB16S 卻顯示這一分鐘海拔上升了 49 m，等於以時速 18 km 騎上 16% 的坡。四分鐘後，我明明還在爬坡，它卻在 45 秒內掉了 42 m。

**同一地點，上坡 vs 下坡。** 在共同路段上，BB18 下坡時每個點的讀數都穩定比上坡低 6 m，誤差 ±1 m。這是半小時內常見的氣壓計漂移。BB16S 的差值則從 −43 m 到 +21 m（第 5 到第 95 百分位）。

**Strava 的高度地圖也同意。** Strava 會把海拔換成它自己地圖上的高度，正好可以當外部參考。扣掉固定的 6 m 偏移後，BB18 大部分時間和地圖相差 2.6 m 以內（最差的點 9 m），而它 196 m 的爬升（只計超過 3 m 的上升）也符合地圖的 188–196 m。BB16S 的典型誤差是 7 m，最差 5% 的點差到 45 m。

{{< bbc "alt" >}}

## 位置：大部分時候差不多，BB16S 的大誤差比較多

在雙線道上，上坡和下坡兩次通過的軌跡應該相隔約一個車道，也就是 3–6 m。兩台的中位數差距都是約 5 m（BB16S 5.4 m，BB18 5.3 m）。差別在尾端：BB16S 有 10% 的點離自己另一次通過的軌跡超過 **22 m**，BB18 則是 **11 m**。

在同一時刻比較，兩台的中位數相距 6 m。BB16S 的軌跡比 BB18 慢約 1 秒。

{{< bbc "map" >}}

{{< bbc "cdf" >}}

## Strava 改了什麼、什麼時候有影響

我把從 Strava 匯出的 GPX 檔和原始 FIT 檔逐點比對。Strava 保留了每個點和時間戳記（832 和 1,696 個），沒有平滑化、重新取樣或裁切軌跡。心率、踏頻和溫度也都原封不動。不同的地方有四個。

<div class="bbc bbc-tablebox"><table>
<thead><tr><th>改了什麼</th><th>證據</th><th>有影響嗎？</th></tr></thead>
<tbody>
<tr><td>兩個檔案的海拔都換成 Strava 的地圖高度</td><td>兩個檔案都正好從 25.7 m 開始、在 19.9 m 結束。在兩條軌跡相距 3 m 以內的地方，它們的海拔相差不到 0.2 m，而兩台碼表自己記的海拔相差 11 m。</td><td>它把 BB16S 的海拔問題藏起來了。在 Strava 上，兩筆活動的爬升分別是 191 m 和 195 m。</td></tr>
<tr><td>BB16S 卡住的位置被補上</td><td>BB16S 有 214 次重複前一個位置。Strava 把其中 161 個移到前後兩點之間，最多移動 12 m。低速時的那些（移動量會小於約 2 m）則沒動。</td><td>軌跡看起來比較平順，但位置的結論不變：用 Strava 的座標，BB16S 最差的 10% 仍有 22 m 的誤差。</td></tr>
<tr><td>座標四捨五入到小數點後 6 位</td><td>每個點最多移動 7 cm。</td><td>沒有。</td></tr>
<tr><td>速度、距離、暫停、分圈和裝置名稱被拿掉</td><td>GPX 沒有這些欄位。BB16S 原本沒有踏頻讀數的 14 筆記錄，現在顯示為 0。</td><td>BB16S 速度掉 0 的問題就看不到了。任何讀 GPX 的 app 都得用位置重算距離。</td></tr>
</tbody>
</table></div>

**要比較碼表，請用 FIT 檔。** GPX 匯出檔把 BB16S 最大的兩個問題藏起來了：它自己的海拔不見了，也沒有速度欄位。

**在 Strava 上，距離來自各台碼表，海拔來自地圖。** 活動頁面上 BB16S 顯示 5.64 km、BB18 顯示 5.91 km，都是碼表自己的數字。所以 BB16S 少算的距離會直接帶進 Strava，連帶平均速度較低（12.1 vs 12.5 km/h）、能量估計也較低（154 vs 160 kJ）。爬升則顯示 191 m 和 195 m，都是用地圖算的，所以 BB16S 的 313 m 從頭到尾都不會出現。

移動時間是 Strava 自己算的：BB16S 28:00、BB18 28:25，實際騎乘約 28:10。這個差別來自各台暫停與恢復的方式，跟準不準無關。

## 這次比較的限制

**只有一趟。** GPS 品質跟碼表裝在車把上的位置有關。下次測試應該把兩台的座子對調：如果 BB16S 爬坡時速度還是會掉，那就是機器本身的問題。

**距離沒有外部參考。** 海拔有 Strava 地圖可以對照，但距離和位置只能靠自我一致性、踏頻感測器，以及騎了兩次的同一段路。要確定真實距離，得拿路線規劃工具上的道路長度來比。

**設定不同。** BB18 這趟是每 2 秒記錄一次，也沒有配對心率或踏頻感測器。BB18 或許可以設定成每秒記錄，這樣在髮夾彎會有更多細節。

---

*資料：BB16S 檔案 `1164776594.fit`（1,696 筆）與 BB18 檔案 `sportRecord_20261128130310.fit`（832 筆），以及 Strava 匯出的 GPX 檔 `20261128130314.gpx`（BB16S）和 `20261128130311.gpx`（BB18）。時間皆為當地時間（UTC+8）。*
