# 南柯紀事｜中國歷史・史料整理與討論

個人中國歷史編纂與共讀網站。保留「朝代 → 紀 → 紀事 → 小節 → 史料」結構，公開閱讀版由 `site-data.json` 產生，不讀取訪客的本機草稿。

## 新版內容

- 完整 HTML 正文與史料獨立網址，無 JavaScript 也能閱讀。
- 首頁介紹、站內全文搜尋、手機版目錄、文章分享、舊 `#/article/...` 連結轉址。
- 每篇文章可發起、查看 GitHub Issues 話題；任何人能讀，發言需要 GitHub 帳號。這是外連討論入口，尚未內嵌留言或建立獨立會員系統。
- 描述、canonical、Open Graph、結構化資料與 `sitemap.xml`。改善可發現性，不保證搜尋引擎收錄或排名。
- 作者工作台位於 `author-7c4f1e.html`，`editor.html` 為公開功能停用說明頁。工作台沿用 `nanke-jishi-draft-v2` 草稿鍵；瀏覽器修改只留在本機，不能直接寫入 GitHub。

## 首次上線（改版審閱後）

1. 先在現有工作台匯出最新 JSON 備份。如果本機草稿比已發布內容新，請保管好；本次改版以 GitHub 已發布資料為基礎，不會自動取得別台電腦草稿。
2. 專案 **Settings → Pages → Build and deployment → Source** 改成 **GitHub Actions**。
3. 合併改版分支到 `main`。`Build and publish Nanke Jishi` 會重建並發布 `_site`。PR 檢查只建置，不發布。
4. 確認 Actions 部署成功，測試首頁、文章、搜尋與話題連結。
5. 可在 Google Search Console 驗證現有網址前綴，提交 `https://kevinkcko8-svg.github.io/nanko/sitemap.xml`。此改版未代為驗證或提交。

若維持舊的分支發布模式，檔案仍能運作，但更新 JSON 後必須自行執行 `node scripts/build.mjs` 並提交所有產生的檔案；否則公開頁與搜尋不會更新。

## 紀的管理（新增分類）

在作者工作台開啟「編輯與備份」，可先用「紀」下拉選擇要編輯的分類。點「＋ 新增紀」可建立例如「周紀二」，並設定時代主題（例如「列國初興」）；「編輯此紀名稱／主題」可調整名稱；「將目前紀事移至此紀」可更改既有篇章的所屬紀，原文章網址不變。選好紀後按「＋ 新增紀事」，便會建立在該紀之下。舊的五篇周紀事仍保留於「周紀一」。

所有「紀」與紀事一樣先儲存在本機草稿；需要下載 `site-data.json` 並提交到 GitHub 才會反映在公開首頁與分類目錄。沒有文章的紀會以「此紀尚未新增紀事」呈現。

## 平常編輯與發布

1. 網站頁尾 → 作者工作台 → 編輯與備份。
2. 編輯正文／分節史料，按「儲存此篇草稿」。建議另下載完整 JSON 備份。
3. 下載發布檔 `site-data.json`，上傳覆蓋 GitHub 專案同名檔案並提交至 `main`。
4. 設定好上述 Actions 後，獨立頁面、搜尋索引、網站地圖與工作台備援資料會自動重建發布；不需自己逐頁更新。

工作台讀取本機草稿優先於公開資料；公開新版不會刪除舊草稿。公開閱讀頁一律顯示已發布版本。

## 討論

目前既有儲存庫已啟用 Issues，未啟用 Discussions。新版直接使用 Issues：

- 本篇話題用穩定的 `[entry-id]` 標記搜尋，請保留發起表單預填的標記。
- 新討論表單預填文章網址、問題、出處、解讀欄位；讀者送出前仍可修改。
- 不自動發布話題或留言，不展示虛構會員數、討論數。
- 日後可再開啟 Discussions／設定 giscus；目前未安裝額外 GitHub App。

## 本機驗證

需 Node.js 22；建置無 npm 相依套件。

```sh
node scripts/build.mjs
node scripts/check.mjs
python -m http.server 8765
```

以 `http://localhost:8765/` 預覽。搜尋與發布資料載入需要 HTTP，不建議直接雙擊 HTML。`node scripts/package.mjs` 產生可部署的 `_site`。

公開網址與討論儲存庫目前設定於 `scripts/build.mjs`。若改網址，需同步修改並重建。保留原站名；目前未修改原始正文、史料或編排順序。

## Google 搜尋收錄（一次性設定）

網站已有完整靜態正文、獨立文章網址、canonical 與 15 個公開網址的 sitemap。這些使內容可被檢索，但不等同於已由 Google 收錄。

1. 前往 https://search.google.com/search-console ，新增「網址前置字元」資源：`https://kevinkcko8-svg.github.io/nanko/`。
2. 選擇「HTML 標記」驗證，將 Google 提供的 `content` 值填入 `site-seo.json` 的 `googleSiteVerification`。不要填整段 HTML，也不要填帳號密碼。
3. 提交到 main，等網站部署完成，再回 Search Console 按「驗證」。建置器會持續把標記放在首頁，後續更新史料不會移除它。
4. 在「Sitemap」提交 `https://kevinkcko8-svg.github.io/nanko/sitemap.xml`。
5. 在「網址審查」輸入首頁網址，查看即時測試及索引狀態，必要時按「要求建立索引」。也可優先提交一篇完整紀事。
6. 以 Search Console 回報為準追蹤「已發現／已檢索／已建立索引」狀態；檢索可能需數天至數週，提交不保證收錄或排名。

`robots.txt` 必須放在網域根目錄；放在 `/nanko/robots.txt` 並不能控制這個專案的檢索。網域根目錄目前回傳 404，本身不等於禁止檢索。本專案以 Search Console 提交 sitemap，無須為此遷移網站或購買網域。


## 低額度維護流程（Node.js 22，不需額外 API）
在本機專案根目錄執行：
```sh
node scripts/nanko-maintain.mjs audit
node scripts/nanko-maintain.mjs pack --section "齊襄公" --out work-packet.json
node scripts/nanko-maintain.mjs pack --base HEAD~1 --limit 6 --out latest-packet.json
node scripts/nanko-maintain.mjs pack --missing --out missing-packet.json
```
- `audit` 統計並檢查年表、譯文、人物索引；兼容既有譯文的 sec- 前綴。
- `pack` 只取需要處理的小節，附正文、史料標題、既有人物候選、已有譯文及補丁模板。必要時加 `--full-sources`。預設比較工作目錄和 HEAD，發布後可指定上一個正文版本的 SHA；以 ID 定位最可靠。
- 將工作包交給 AI 整理，人工確認史實、譯文、證據後，把回傳的 patch 物件（不是整個工作包）另存 patch.json。
- 人物資料庫可收錄全部已核實的相關人物；正文下方只顯示精選的「本節重要人物」。補丁中 `names` 為精選索引（同時連結人物頁）；`relatedNames` 為只連結人物頁、不顯示於正文下方的其他人物。新人物可透過任一欄位與相關小節連結。
- 先預覽，確認無誤才寫入；已有譯文若需改寫，另外指定 --replace-translation。
```sh
node scripts/nanko-maintain.mjs apply --patch patch.json
node scripts/nanko-maintain.mjs apply --patch patch.json --write
node scripts/build.mjs
node scripts/check.mjs
```
補丁驗證正文與資料的雜湊，過期時拒絕寫入；寫入前備份。不改正文、史料、年表，不自動提交。暫存工作包、patch 和 .nanko-backup-* 請勿提交。歷史辯論另存於 `assets/history-debates.json`，每則含史事、命題、背景、支持與反面證據、限制及討論問題；每筆證據以紀事／小節／史料 ID 與逐字引文定位。介面不設答對率、不傳送讀者觀點；新增命題須先核對原文，build/check 驗證引文及連結。


## 史料異說與主編評論
正文中的「或曰」由建置程式自動擷取短句，列在每節末尾；這只是檢索入口，不代表程式已判定為異說。精確的史料對讀以及主編評論另存於 `editorial-data.json`，不必改動正文或 HTML。

- `entries[紀事ID].sections[小節ID].comparisons`：對讀題組陣列，欄位為 question、accounts（至少兩個不同的本節史料 ID；每筆 sourceId、quote、可選 reading）、可選 note。quote 必須是對應史料原文的實際連續文字（忽略空白）。
- `entries[紀事ID].commentary`：主編本人撰寫的 overview（時代概述）、selection（選材理由）、reflection（個人看法），可任填一至三項。未撰寫就省略整個欄位，不顯示空欄，也不由 AI 代署名。
- 史料 ID 取自 site-data.json 對應小節的 sources[].id。範例參考共和行政題組。資料驗證通過才建置，連結會直達所引史料。作者工作台的「評論與史料對讀」面板可直接編輯此獨立 JSON。
- 以 `node scripts/build.mjs && node scripts/check.mjs` 驗證後再發布。


## 史事索引
`events.html` 在建置時由 `timeline-data.json` 自動生成每個有記事的年份，原文完整保留。`assets/event-data.json` 儲存人工選錄事件（id、year、title、states、summary、entryId、sectionId），與探歷史地圖共用，不用另維護兩份事件。日期與正文連結須人工核實，未標註國家的年表原文不自動歸國。新增選錄事件後執行 build/check；既有 ID 不任意更改。搜尋與篩選在瀏覽器執行，不需要 AI。

作者工作台：選擇紀事，填寫主編評論或小節對讀，先儲存本機草稿，再下載 `editorial-data.json` 並提交至倉庫根目錄。若對讀引用未發布的正文草稿，需同時提交相應 `site-data.json`。匯出時會重新取得公開評論資料，若同一篇紀事自草稿建立後已被其他提交修改，停止匯出以避免覆蓋。可下載本機草稿備份；目前不自動發布，不跨裝置同步。此面板沿用既有靜態作者入口，非伺服器端認證，請勿輸入秘密或私人資訊。


## 人物關係共用資料
`assets/relationship-data.json` 是人物資料庫及探歷史的共用人物直接關係索引。每筆含 a、b（人物資料庫名稱）、ab（由 a 看 b 的關係）、ba（反向關係）、views（原資料來源介面或 editorial）及 refs（已核定的 entryId、sectionId）。從既有兩個介面移入時保留原關係稱謂，兩種稱謂可並列；沒有明確紀事連結的舊資料不補猜出處。同一小節登場不等於有直接關係。各人物的焦點圖由關係索引自動生成，不用手繪；原有宗室家譜預設仍保留。修改資料後執行 build/check，確保人物名稱及紀事 ID 有效。


## 君主世系共用資料
`assets/succession-data.json` 集中管理國別 states、君位 terms（label、person、from、to、eraStart、overrides）。from/to 是已核對的試錄區間，不等同完整在位年；eraStart 是正式元年，可為 null；overrides 保留即位、復位等特殊紀年。交替年份可並列，不視為共同執政。新增國家與君位區間後，當年列國、35 年同步表、即位次序及已收錄的君主間關係自動呈現。既有地圖試錄範圍 mapRange 與專題家譜獨立保留，不因擴增君位資料而推定新地望或血緣。先核實史料，再執行 build/check。


## 歷史資料編輯與整合發布
作者工作台 →「歷史資料與整合發布」。可新增／修改人物、別名、小節索引、直接關係（新增必須選出處）、史事、君位、年代地圖；既有名稱不直接改名以免破壞關聯。地圖資料 `assets/map-data.json` 使用非重疊分期和 760×500 示意座標，未收錄年份留白；同一年多項史事皆可顯示。不是實際地理座標或國界。

各面板的草稿保存在本機。可選擇納入已儲存評論草稿，或將原工作台另行匯出的正文、年表、白話、評論 JSON 加入整合發布包。匯入前請先核對匯出檔與公開版本，舊正文草稿沒有自動合併功能；新紀事須先加入正文、再建立其相關資料。每次儲存會驗證跨檔參照。下載 `nanko-publish.json` 後，在最新本機倉庫執行：
```sh
node scripts/nanko-publish.mjs --bundle /path/to/nanko-publish.json
node scripts/nanko-publish.mjs --bundle /path/to/nanko-publish.json --write
git diff --stat
```
預覽與寫入前都在隔離暫存目錄執行完整 build/check/package；檢查基準版本，拒絕覆蓋其他更新；寫入前備份。確認 git diff 後依既有 GitHub 流程提交即可。不將 GitHub 金鑰放在網頁、不自動推送、不跨裝置同步。發布包及 .nanko-backup-* 不應提交。若已發布，重新載入後可清除本機草稿。未儲存欄位不包含於備份。

### 探歷史的國別與即位顯示

同年列國、同步君主表與地圖依《史記・十二諸侯年表》國別順序顯示（周及十二諸侯，吳待其相關紀年試錄後加入）；曲沃是晉國旁支的暫列例外，前678年晉武公三十八年保留，前677年起地圖與同年列國併入晉。其他國家仍保留於原始記事、人物、史事索引及已建立的君位資料，不另作地圖國別。未試錄的君位顯示「—」。列國欄位維持一排，窄螢幕橫向捲動；更替年依次列舊君與新君，切換至翌年時新君移至上方（尊重減少動態效果設定）。

前722–677年的秦、陳、蔡、曹君位依《史記・十二諸侯年表》補齊，換君時依世家、本紀記載並列。陳佗為厲公、躍為利公（《陳杞世家》記在位五月），與正文主說有異，故探索圖表採史記紀年，人物鍵、正文及記事原樣保留。


## 可切換的古風版式
公開閱讀頁、探歷史、年表及人物資料庫的頁首下方可選「原版／古風」。預設原版；偏好只儲存在瀏覽器 localStorage（nanko-visual-theme-v1）。古風樣式獨立於 assets/public.css，只有選用時生效；不變更正文、史料、編年、圖表資料或作者工作台。曲沃專題舊獨立版面暫不套用。若要完全移除功能，可回退本改版 commit；已儲存的偏好不影響資料。

古風版第二版：首頁仿古籍雙半葉，正文與史料原文依瀏覽器實際字形排為從右至左的直行雙半葉，中央版心含雙魚尾及篇名／頁次。白話譯文、目錄、搜尋、年表、地圖及操作控制仍橫排。優先使用裝置楷體，缺少時嘗試載入 Google Fonts 的開源霞鶩文楷 TC；網路不可用時回退本機明體。古風模式才載入相關字型與分頁程式。切換原版時恢復完整原始正文，不改任何歷史資料。
古風版第三版：正文每篇首葉先題「南柯紀事　紀事編號　紀事篇名」，各小紀事另起直行、空四格題小紀事名。版心顯示紀事編號、小紀事名及大寫國字頁次（壹、貳、參……，不加「第」或「頁」），同一篇紀事跨小紀事連續編頁，下一篇紀事才從壹起算；史料頁獨立從壹起算，篇內各則史料亦連續編頁。直行之間加淡色界欄。題名僅為古風顯示，不加入正文資料或字數。

古風首頁卷目：直接由已發布的朝代／紀／紀事資料生成全篇目，右起第一欄為書名、紀名、紀的主題；下一欄起為紀事編號及篇名，可直接開啟正文。尚無紀事的紀暫不列入古風卷目，原版目錄仍保留。手機與篇目增加時可左右捲動。原版首頁不改；兩種外觀共用左上角毛筆楷書「柯」圖記（單字向量輪廓取自 [Ma Shan Zheng](https://github.com/google/fonts/tree/main/ofl/mashanzheng)，Copyright 2018 The Ma Shan Zheng Project Authors，SIL OFL 1.1；不嵌入字型檔）。


古風版山水長卷：首頁新增水墨卷首與《蘭亭集序》《赤壁賦》題句，直排卷目保留在卷首之後，可直接展卷跳至目錄。山水為本次原創生成的圖像，壓縮為本地 WebP 資產；僅古風使用，不遮擋正文雙半葉。頁首、目錄、閱讀入口、編年與探歷史採宣紙、墨色、朱印整體色系，既有資料、導航與原版不變。