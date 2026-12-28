# 哪裡痛？互動肌肉疼痛地圖

點選人體圖上的痛點，查看**相關肌肉解剖、常見症狀、初步判斷、簡單舒緩動作與就醫警訊**，並提供**經絡穴道按摩**指引。純前端（HTML / CSS / JavaScript），不需安裝任何套件，可直接用 GitHub Pages 發布。

## 功能
- **痛點地圖**：正面 11 點、背面 13 點、側面與腳底 8 點，共 32 個痛點。
- **肌肉百科**：32 條常用健身肌肉，含描述、作用、神經支配、起端、止端，可搜尋與篩選；每條肌肉可反查相關痛點。
- **穴道按摩**：62 個常用自我保健穴位，涵蓋十二經脈、任脈、督脈、經外奇穴，以及手部（15 穴）與耳穴（15 穴）。
  - 圖面：正面、背面、側面・腳底、手部（掌心／手背）、耳朵（右耳示意）。
  - 可依經絡篩選，並以虛線顯示同經穴位的示意連線；左右對稱的穴位兩側都會標示。
  - 每個穴位包含取穴位置、傳統保健用途、按摩方法與注意事項（例如孕婦禁按）。
  - 與痛點互相連結：痛點頁會列出「可搭配的穴道按摩」。
  - **穴位對照表**：可搜尋、依部位或經絡篩選，下載 Excel／CSV 或直接列印；電腦版為表格、手機版為卡片。網址加上 `#table` 可直接開啟。
- **基礎知識**：三大類槓桿、主動肌／拮抗肌／協同肌、疼痛處理小原則。
- **電腦版／手機版雙版面**（右上角可切換「自動／電腦版／手機版」，選擇會被記住）：
  - 電腦版：痛點地圖為「人形圖＋說明」左右雙欄；肌肉百科為「清單＋解剖說明」左右雙欄。
  - 手機版：底部導覽列、說明以底部滑出面板呈現（可點 × 或向下滑關閉）、較大的點擊範圍。
  - 在電腦強制手機版時會以手機寬度預覽；在手機強制電腦版時以 1200px 寬呈現。
- 可分享連結：`#point=lowBack` 直接開啟下背痛、`#muscle=trapezius` 直接開啟斜方肌、`#acu=ST36` 直接開啟足三里。
- 支援鍵盤操作、可加入手機主畫面（manifest）。

## 檔案結構
| 檔案 | 說明 |
|---|---|
| `index.html` | 頁面主體 |
| `style.css` | 樣式 |
| `app.js` | 互動邏輯與人形 SVG 繪製 |
| `muscles.js` | 肌肉解剖資料、槓桿與肌肉角色 |
| `data.js` | 痛點資料（座標、對應肌肉、症狀、動作、警訊） |
| `穴位對照表.xlsx`、`穴位對照表.csv` | 全部穴位的對照表檔案 |
| `acupoints.js` | 經絡與穴位資料（座標、取穴、用途、按法、禁忌、對應痛點） |
| `favicon.svg`, `manifest.webmanifest` | 網站圖示、加入主畫面設定 |
| `.nojekyll` | 讓 GitHub Pages 直接提供靜態檔案 |

## 新增或修改痛點
在 `data.js` 加一筆資料，`x`, `y` 為 SVG 座標（畫布 200 × 440），`muscles` 填 `muscles.js` 中的 key：
```js
{ id: "myPoint", view: "front", x: 100, y: 150, title: "名稱", area: "部位",
  muscles: ["rectusAbd"], symptoms: [...], checks: [...], causes: [...],
  stretches: [{ name: "", steps: "", dose: "" }], redFlags: [...] }
```

## 發布到 GitHub Pages
**方法一：網頁上傳（不需安裝任何工具）**
1. 登入 GitHub → 右上角「+」→ New repository，名稱例如 `pain-map`，選 Public，建立。
2. 點「uploading an existing file」，把本資料夾內**所有檔案**拖進去（`index.html` 必須在最上層），Commit。
3. Settings → Pages → Build and deployment → Source 選「Deploy from a branch」，Branch 選 `main`、`/ (root)`，Save。
4. 約 1～3 分鐘後網址會出現：`https://<你的帳號>.github.io/pain-map/`，即可分享。

**方法二：命令列**
```bash
cd pain-map
git init && git add . && git commit -m "init"
git branch -M main
git remote add origin https://github.com/<你的帳號>/pain-map.git
git push -u origin main
```
再依方法一第 3 步開啟 Pages。

> 本機預覽：直接用瀏覽器開啟 `index.html` 即可。

## 資料來源與授權
- 肌肉解剖資料整理自 [蠍蠍的部落格〈常用健身肌肉解剖〉](https://hacker1356.wordpress.com/2020/12/27/%E5%B8%B8%E7%94%A8%E5%81%A5%E8%BA%AB%E8%82%8C%E8%82%89%E8%A7%A3%E5%89%96/)（參考《人體解剖學（修訂版）》黃慧貞 編著），已改寫並修正原文錯字（例：髁前上棘→髂前上棘、頂韌帶→項韌帶、頸錐→頸椎；臀大肌為最表層肌肉；肱三頭肌移至背面）。
- 痛點分區參考 ethan77wu「哪裡痛」系列圖；本專案未使用原圖，人形圖為自行繪製的 SVG。
- 穴位定位依據 [WHO Standard Acupuncture Point Locations in the Western Pacific Region (2008)](https://iris.who.int/handle/10665/353407)；傳統保健用途為一般中醫保健說法，非療效宣稱。
- 耳穴名稱與定位參考 [GB/T 13734-2008《耳穴名稱與定位》](https://std.sacinfo.org.cn/gnoc/queryInfo?id=F34F4B0A192ECD8820E9B3B8C6EEF30B) 與 [WHO 耳穴命名標準（1990）](https://iris.who.int/handle/10665/60870)；耳朵圖為示意圖。
- 程式碼以 MIT 授權釋出。

## 免責聲明
本工具內容僅供一般衛教參考，**不能取代醫師或物理治療師的診斷與治療**。若疼痛劇烈、持續超過 2 週、或出現紅色警訊（如胸痛、大小便失禁、肢體無力、發燒），請立即就醫。
