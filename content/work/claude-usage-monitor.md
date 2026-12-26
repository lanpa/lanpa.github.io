+++
date = '2026-12-17'
title = '把迷你天氣時鐘改成 Claude 用量顯示器'
description = '用約人民幣 20 元的天氣時鐘套件裡的 ESP-01S 和 0.96 吋 OLED，顯示我的 Claude 5 小時與每週用量。裝置自己跑 OAuth 登入、釘選 TLS 根憑證，整個韌體塞進 1 MB flash。最難搞的問題出在網路和電源。'
tags = ['projects', 'esp8266', 'hardware', 'oled', 'claude', 'oauth']
image = '/images/projects/claude-usage-monitor.jpg'
draft = false
+++

{{< figure src="/images/projects/claude-usage-monitor.jpg" caption="完成品：5 小時用量與重置時間（台北時間）、每週用量，角落的小時鐘同時證明裝置沒有當機。" >}}

我很常用 Claude，所以老是在 Claude Code 裡打 `/usage` 看離 5 小時上限還有多遠。於是我決定把約人民幣 20 元的「迷你天氣時鐘」套件（板子型號 TJ-56-654）改成桌上的顯示器。它顯示三個數字：

- **5 小時用量**：大字，加上進度條和重置時刻，例如 `resets 20:50`
- **每週用量**：加上進度條
- **現在時間**：小字，放在角落

專案原始碼：[TJ-56-654-claude-usage on GitHub](https://github.com/lanpa/TJ-56-654-claude-usage)。

本文的**「我們」指的是我和 Claude Code**（Anthropic 的命令列工具，也就是 Claude CLI）。焊接、接線和實機測試是我做的；韌體由 Claude Code 撰寫、編譯和測試。登入的細節也是它從自己的執行檔裡挖出來的，結果這反而是最可靠的資料來源。

## 硬體

套件裡是一顆插在座上的 **ESP-01S**（ESP8266，1 MB flash），加上一塊 0.96 吋 **SSD1306** OLED（128×64，I²C 位址 `0x3C`），電源由 micro-USB 經 AMS1117 穩壓。OLED 的 I²C 接在 **GPIO0（SDA）** 和 **GPIO2（SCL）**。這兩支腳同時也是 ESP8266 的開機模式腳，上電時必須保持高電位，OLED 上的上拉電阻剛好幫了這個忙。

{{< figure src="/images/projects/claude-usage-monitor-case.jpg" caption="套件附的壓克力外殼，跑的是還沒有時鐘的早期韌體。" >}}

板子的 USB 只供電，ESP 的 RX/TX 也沒有接出來。開發時我在座子背面焊了兩條線，接一個 CP2102 USB 轉序列埠。板上也沒有自動重置電路，所以燒錄模式要手動進：把 SDA（GPIO0）短接到 GND，斷電再上電，然後拿掉短接。

{{< figure src="/images/projects/claude-usage-monitor-cp2102.jpg" caption="開發用接線：CP2102 接在 ESP 的 RX/TX 焊點上。" >}}

清除任何東西之前，我們先把整個 1 MB flash 讀出來存檔（230400 baud 花了 48 秒，esptool 會驗證傳輸內容）。原本的時鐘隨時可以還原。

螢幕在這個外殼裡是倒著裝的，用 U8g2 的 180° 旋轉（`U8G2_R2`）就解決了。

## 數字從哪裡來

Claude Code 的 `/usage` 是用 OAuth access token 去讀 `GET https://api.anthropic.com/api/oauth/usage`。這個 API **沒有公開文件，隨時可能改**。我只拿它讀自己帳號的用量，而且裝置有**自己獨立的登入**，不和電腦共用。如果共用，雙方每次更新 token 都會讓對方的失效。

OAuth 的細節我們沒有用猜的，而是直接讀 Claude Code 自己的程式包，因為 JavaScript 是以純文字放在執行檔裡的。從中拿到了授權網址的確切參數、兩種 token 請求的內容，還有幾個用猜的一定會漏掉的細節：

- 更新 token 的請求也會帶 `scope`。
- 回應裡可能沒有 `refresh_token`，這時客戶端會沿用舊的。
- 有一個 **revoke** 端點，所以裝置上的「登出」也能在伺服器端登出。
- `/usage` 顯示的是 `Math.floor(utilization)`。裝置也用無條件捨去，所以 99.6% 會顯示 99%，和 Claude Code 一致。

登入是 OAuth 2.0 加 **PKCE**，用「貼上授權碼」的方式：裝置網頁給你一個連結，你在電腦上登入，回呼頁面會顯示 `code#state`，把它貼回裝置網頁，裝置再去換 token。整個流程在瀏覽器裡就能完成。

寫韌體之前，我們先用一次性的登入對正式伺服器測過 token 的生命週期：

| 問題 | 結果 |
|---|---|
| 只要 `user:profile` 權限夠嗎？ | **夠。** 裝置的 token 就算外洩，也只能讀用量，**不能拿來用 Claude** |
| access token 多久過期？ | 8 小時 |
| refresh token 多久過期？ | 約 **29 天**，不是永久有效。大概每個月要重新登入一次 |
| 每次更新都會換 refresh token 嗎？ | **每次都換，而且沒有寬限期。** 舊的馬上回 `400 invalid_grant` |
| revoke 會怎樣？ | access token 也會一起失效 |

沒有寬限期代表更新一成功就**必須立刻**存下新的 token。韌體先寫 `tokens.tmp`，再在 LittleFS 上改名蓋掉 `tokens.json`，這樣斷電也不會留下寫到一半的檔案。

## 韌體設計

韌體用 PlatformIO 加 Arduino core 3.1.2，主要組成：

- **狀態機：** Wi-Fi、NTP 對時，然後進入「需要登入」，或每 5 分鐘抓一次用量（網頁上可調 2–60 分鐘）。
- **純邏輯用純 C/C++ 寫**，所以在電腦上也能跑：PKCE、ISO 8601 轉台北時間、token 過期與退避的判斷、JSON 解析。**30 個主機端測試**涵蓋這些，包括 RFC 7636 的 PKCE 測試向量和我真實的用量回應。同一批檔案不用改就能編譯給 ESP8266。另外有一個測試在晶片上跑，用 BearSSL 的 SHA-256 驗證同一組 PKCE 向量。
- **畫面在電腦上設計。** `ui.c` 只用 U8g2 的 C API。主機端程式用一個什麼都不做的顯示驅動，把每種狀態畫進畫面緩衝區再輸出 PNG，調整版面完全不用燒錄。

{{< figure src="/images/projects/claude-usage-monitor-screens.png" caption="在電腦上用裝置同一份 ui.c 畫出來的畫面：正常、沒有進行中的 5 小時區間、過期（顯示原因而不是舊數字）、登入、連上網路後顯示的位址，以及第一次抓取。" >}}

- **TLS 釘選根憑證。** 兩個主機都在 Cloudflare 後面，憑證可能來自 Google Trust Services 或 Let's Encrypt。裝置只信任四個根憑證，也就是兩家各自的 RSA 和 ECDSA 根（GTS R1/R4、ISRG X1/X2），並用 NTP 時間檢查有效期。
- **串流解析 JSON。** 用量回應有 2.6 KB、大約 30 個頂層欄位。ArduinoJson 的過濾器直接從 TLS 連線邊讀邊解析，只留下其中 3 個。請求用 HTTP/1.0，所以回應不會用 chunked 編碼。
- **區網裡的小網頁：** 目前數值、最近的錯誤、token 到期時間、抓取間隔、立即更新、登入和登出。token 絕不會出現在網頁、螢幕或序列埠 log 上。

### 記憶體與 flash

Wi-Fi 啟動後，ESP8266 大約剩 35 KB heap。一條 TLS 連線要用 **約 21.6 KB**，另外還有 BearSSL 的 5.6 KB 堆疊。Cloudflare 不支援 TLS 的 max-fragment-length 協商，所以一定要用完整的 16 KB 接收緩衝區。因此**同一時間只開一條 TLS 連線**，網頁處理函式也不碰網路：它們只設一個旗標，由主迴圈去做。

韌體大小是 **531 KB**。一般的 OTA 要求新映像檔能放在執行中的舊映像檔旁邊，在 1 MB 上等於要小於約 470 KB。不過 ESP8266 的 bootloader 接受 **gzip 映像檔**，壓縮後是 **385 KB**，放得進 430 KB 的剩餘空間。所以更新照樣可以透過 Wi-Fi 完成，不必拆外殼。

{{< figure src="/images/projects/claude-usage-monitor-ota.jpg" caption="第一次無線更新。注意左上角 OLED 板後面露出來的 ESP-01S 天線，後面會提到它。" >}}

## 三個意外

### 1. 連得上網，卻連不到它

裝置拿到 IP、對好時間，也連得到網際網路，但我的手機和電腦都打不開它的網頁，連 ping 都不通。我們關掉 Wi-Fi 省電後，ESP 開始回應 ARP，但 Wi-Fi 裝置之間的直接流量還是被丟掉。線索在 log 裡：基地台的 BSSID 是一個「本地管理」的 MAC 位址，代表那是路由器上的次要虛擬網路，會把連上的裝置彼此隔開。原廠韌體的設定頁之所以打得開，只是因為它開在時鐘自己的熱點上。**解法：** 改連主要網路。

### 2. 登入時「記憶體不足」

第一次登入被拒絕了：當時只剩 22.8 KB，而開 TLS 前要求至少 26 KB。瀏覽器有約 10 KB 卡在半關閉的連線上，因為「處理中…」頁面每 2 秒就重新整理一次。再加上一次性的 TLS fragment-length 探測剛做完，緩衝區還沒釋放。**解法：**
- 網頁伺服器安靜 1.5 秒之後才開始 TLS。
- 探測改在 NTP 對時後馬上做，在任何人打開網頁之前。
- 螢幕改用分頁緩衝，省下 896 B。
- 記憶體門檻改用**實測值**，不再用猜的。

### 3. 小封包正常，大封包消失

在最終的配置下，也就是 micro-USB 供電、裝上螢幕之後，情況變得很怪：連 Wi-Fi 要一分鐘，NTP 又一分鐘，網頁傳到一半就停。用 ping 一測就很清楚：

| ping 大小 | 20.5 dBm 時的遺失率 | 13 dBm 時的遺失率 |
|---|---|---|
| 56 B | 0% | 0% |
| 500 B | 75% | **0%** |
| 1000 B | 63% | **0%** |
| 1400 B | 88% | **0%** |

短的封包過得去，長的封包壞掉，而同一份韌體用 USB 轉序列埠的 3.3 V 供電時完全正常。最可能的原因是長時間發射時電源電壓下垂，天線剛好在 OLED 板後面大概也有影響。**把發射功率從 20.5 降到 13 dBm** 就完全解決了，網頁現在 0.1 秒就載入完成。真正的硬體解法是在 ESP 旁邊的 3.3 V 和 GND 之間並一顆 100–470 µF 的電容，這是我接下來要做的事。

### 其他小教訓

- **Arduino 定義了 `HEX`。** 我們有一個查表陣列叫 `HEX`，在電腦上編譯正常，到了 ESP 上才壞掉。
- **用序列埠燒錄後的第一次重開機會卡住。** ESP8266 在上電時就鎖定了開機模式。如果燒錄後直接從燒錄程式啟動韌體，下一次軟體重開機（例如 OTA 完成後的重開機）會回到 bootloader。每次 USB 燒錄後斷電重開一次就好。
- **所有事情在同一個 esptool 工作階段裡做完。** 之後就沒辦法再連回它的燒錄 stub。
- **Cloudflare 不支援 fragment length**，要直接準備好完整的 16 KB TLS 緩衝區。
- **160 MHz 讓 TLS 交握時間減半：** 從 4.9 秒降到 2.5 秒。80 MHz 下的第一次交握甚至花了 11 秒。

## 結果

- 數字和 Claude Code 的 `/usage` 一致。
- 登入、登出、token 更新、退避和過期畫面都正常，token 重開機後也還在。
- **無人看管 1 小時測試**：最終配置（micro-USB 供電、裝上螢幕、不接序列埠線），每分鐘讀一次 `/stats`。60 次取樣全部有回應，**沒有重開機**，heap 持平在 33.6–33.9 KB（頭尾 15 分鐘的平均只差 14 B），每次抓取都成功，距上次成功最多 284 秒。電源 3.51 V，訊號 −61 到 −72 dBm。
- OTA 正常，用 gzip 映像檔。

## 接下來

- 焊上電容，再試著調回較高的發射功率。
- 48 小時無人看管測試。
- refresh token 到期時，大約每個月重新登入一次。
