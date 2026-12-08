# FB Stealth Cluster Scanner (v3.0)

**FB Stealth Cluster Scanner** is a Manifest V3 Chrome Extension designed for recruiters, marketers, and lead-generation specialists who audit Facebook Groups. It automates group engagement analysis, extracts potential job-seeker leads directly from the feed, and streamlines group categorization using Chrome Bookmarks.

---

## ✨ Key Features

### 1. ⚡ Stealth Scan Feed (1D Spatial Engine)
- **Automated Human-Like Scrolling:** Automatically scrolls through the group feed (18 steps with randomized 800ms–1400ms delays) to load and analyze recent posts.
- **Spatial Metric Clustering:** Extracts reaction and comment counts from visible DOM elements and groups them into post clusters based on vertical (`Y`) positioning, while filtering out noise (e.g., timestamps, prices like `RM`, or phone/HP numbers).
- **Visual Indicators:** Highlights scanned engagement metrics in real time with a blue indicator bar.
- **📊 Spatial Health Report:** Calculates total posts mapped, total comments, average comments, and average likes, then assigns a health status badge:
  - 🔥 **HIGHLY ACTIVE**
  - 👍 **MODERATE**
  - 🚨 **BARELY ALIVE**
  - ⚠️ **DEAD / SPAM**

### 2. 🔍 Persona X-Ray & Lead Extraction Dashboard
- **Keyword Scoring Engine:** Scans visible posts (`div[dir="auto"]`) to identify active job seekers (supporting both **English** and **Malay** keywords such as `looking for work`, `part time`, `fresh grad`, `spm`, `mencari kerja`, `kerja kosong`) while filtering out employer/recruiter posts (`hiring`, `vacancy`, `gaji`, `drop resume`, etc.).
- **In-Feed Highlighting:** Automatically highlights matched leads in green with a `🎯 [LEAD IDENTIFIED]` tag.
- **Interactive Lead Dashboard:** Displays extracted snippets inside the floating panel with a **Jump to Lead** button that smoothly scrolls to and flashes the target post.

### 3. 📂 One-Click Pipeline Bookmarking & Weak Group Detection
- **Instant Categorization:** Save groups directly into predefined Chrome Bookmark folders with one click:
  - `Marketplace OK` / `Marketplace WEAK`
  - `Student Recruit OK` / `Student Recruit WEAK`
  - `Job OK` / `Job WEAK`
- **Auto-Folder Creation & Tab Cleanup:** If a target bookmark folder doesn't exist yet, the extension creates it automatically, saves the group, and **closes the tab** to keep your workflow fast.
- **Red Warning Banner:** Whenever you revisit a group already saved in any `WEAK` folder, the control panel is hidden and a full-width red banner (`WEAK GROUP - CLOSE TAB`) appears at the top of the screen so you don't waste time re-auditing it.

### 4. 🔄 Single Page Application (SPA) Support
- Continuously monitors URL changes on Facebook so the floating panel or warning banner dynamically injects and cleans up as you navigate between groups and other pages without needing a page refresh.

---

## 🚀 Installation (Developer Mode)

1. Download or clone this repository to your local machine.
2. Open Google Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** using the toggle in the top-right corner.
4. Click **Load unpacked** and select the folder containing `manifest.json`, `background.js`, and `content.js`.
5. Navigate to any Facebook Group (`https://www.facebook.com/groups/...`) to see the floating control panel appear on the right side of the screen.

---

## 📖 Usage Guide

1. **Open a Facebook Group:** The floating **FB Stealth Cluster Scanner** panel will automatically appear on the right side of the page (unless the group is already flagged as `WEAK`).
2. **Audit Group Activity:** Click **⚡ Stealth Scan Feed** and let the extension scroll and map the feed. Review the **📊 Spatial Report** once it scrolls back to the top.
3. **Find Leads:** Click **🔍 Run Persona X-Ray** to highlight job-seeker posts in the current view. Use the **Jump to Lead** buttons in the panel to navigate directly to each prospect.
4. **Categorize & Move On:** Click one of the **Save to Pipeline** buttons (`OK` or `WEAK`) to bookmark the group into the corresponding folder and automatically close the tab.

---

## 📁 Project Structure

```text
├── manifest.json   # Extension configuration (Manifest V3, permissions, content script rules)
├── background.js   # Service worker handling bookmark lookups, folder creation, and tab closing
├── content.js      # Injected UI, 1D Spatial Engine, Persona X-Ray, and SPA route watcher
└── README.md       # Project documentation
```

---

## 🔒 Permissions Used

- `bookmarks`: Required to check if a Facebook Group has already been audited/flagged as `WEAK` and to save groups into pipeline folders.
- `tabs`: Required to read the active tab's URL/title and automatically close the tab after bookmarking.
- `https://*.facebook.com/*`: Host permission required to inject the control panel and scan Facebook Group feeds.

---

## 🛠️ Customization

- **Pipeline Folders:** To rename or add bookmark categories, update the `folders` array in `content.js` and the `weakFolders` array in `background.js`.
- **X-Ray Keywords:** To adjust lead-detection criteria, modify `genericPositives` and `genericNegatives` inside `content.js`.
- **Scan Depth:** To change how far the Stealth Scanner scrolls, adjust the `scrollsLeft` value (default: `18`) in `content.js`.
