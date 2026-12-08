(function() {
  function evaluateRouteAndRun() {
    const currentUrl = window.location.href;
    if (/facebook\.com\/groups\/[a-zA-Z0-9\-_.]+/i.test(currentUrl)) {
      chrome.runtime.sendMessage({ action: "checkStatus" }, (response) => {
        if (response && response.isWeak) {
          const livePanel = document.getElementById('fb-stealth-panel');
          if (livePanel) livePanel.remove();
          injectWarningBar();
        } else {
          const liveWarning = document.getElementById('fb-weak-warning-bar');
          if (liveWarning) liveWarning.remove();
          injectControlPanel();
        }
      });
    } else {
      const livePanel = document.getElementById('fb-stealth-panel');
      const liveWarning = document.getElementById('fb-weak-warning-bar');
      if (livePanel) livePanel.remove();
      if (liveWarning) liveWarning.remove();
    }
  }

  function injectWarningBar() {
    if (document.getElementById('fb-weak-warning-bar')) return;
    const warningBar = document.createElement('div');
    warningBar.id = 'fb-weak-warning-bar';
    warningBar.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:20px; background:#ff3333; z-index:999999; box-shadow: 0 4px 10px rgba(255,0,0,0.6);';
    warningBar.innerHTML = '<div style="color:white; font-family:Arial,sans-serif; font-size:12px; font-weight:bold; text-align:center; line-height:20px; letter-spacing:1px;">WEAK GROUP - CLOSE TAB</div>';
    document.body.appendChild(warningBar);
  }

  function injectControlPanel() {
    if (document.getElementById('fb-stealth-panel')) return;

    const panel = document.createElement('div');
    panel.id = 'fb-stealth-panel';
    panel.style.cssText = 'position:fixed; top:15%; right:20px; width:195px; max-height:80vh; overflow-y:auto; background:#fff; border:2px solid #ccc; border-radius:8px; padding:12px; z-index:999999; box-shadow:0 4px 15px rgba(0,0,0,0.3); display:flex; flex-direction:column; gap:8px; font-family:Arial, sans-serif;';

    const scanBtn = document.createElement('button');
    scanBtn.innerText = "⚡ Stealth Scan Feed";
    scanBtn.style.cssText = "background:#0055ff; color:#fff; border:none; padding:10px; border-radius:4px; font-size:12px; font-weight:bold; cursor:pointer; text-align:center; margin-bottom:2px;";
    panel.appendChild(scanBtn);

    const xrayBtn = document.createElement('button');
    xrayBtn.innerText = "🔍 Run Persona X-Ray";
    xrayBtn.style.cssText = "background:#2ecc71; color:#fff; border:none; padding:10px; border-radius:4px; font-size:12px; font-weight:bold; cursor:pointer; text-align:center; margin-bottom:5px; border-bottom:2px solid #27ae60;";
    panel.appendChild(xrayBtn);

    const reportDiv = document.createElement('div');
    reportDiv.id = 'fb-analysis-report';
    reportDiv.style.cssText = 'display:none; font-size:11px; background:#f7f9fa; border:1px solid #ddd; padding:8px; border-radius:4px; color:#333; line-height:1.4;';
    panel.appendChild(reportDiv);

    // --- EXTRACTION DASHBOARD CONTAINER ---
    const extractionDash = document.createElement('div');
    extractionDash.id = 'fb-extraction-dash';
    extractionDash.style.cssText = 'display:none; flex-direction:column; gap:6px; margin-top:5px; margin-bottom:5px;';
    panel.appendChild(extractionDash);

    const title = document.createElement('div');
    title.innerText = 'Save to Pipeline:';
    title.style.cssText = 'font-weight:bold; font-size:11px; color:#555; text-align:center; margin-top:5px; padding-top:5px; border-top:1px solid #eee;';
    panel.appendChild(title);

    // Locked-in Folders exactly as requested
    const folders = [
      { name: "Marketplace OK", color: "#47a16c" },
      { name: "Marketplace WEAK", color: "#e74c3c" },
      { name: "Student Recruit OK", color: "#47a16c" },
      { name: "Student Recruit WEAK", color: "#e74c3c" },
      { name: "Job OK", color: "#47a16c" },
      { name: "Job WEAK", color: "#e74c3c" }
    ];

    folders.forEach(folder => {
      const btn = document.createElement('button');
      btn.innerText = folder.name;
      btn.style.cssText = `background:${folder.color}; color:#fff; border:none; padding:8px; border-radius:4px; font-size:11px; font-weight:bold; cursor:pointer; text-align:center;`;
      btn.onclick = () => {
        btn.innerText = "Saving...";
        btn.disabled = true;
        chrome.runtime.sendMessage({ action: "bookmarkAndClose", folder: folder.name });
      };
      panel.appendChild(btn);
    });

    document.body.appendChild(panel);

    // ==========================================
    // LOGIC: PERSONA X-RAY & EXTRACTION DASHBOARD
    // ==========================================
    xrayBtn.onclick = () => {
      xrayBtn.innerText = "🔍 Scanning...";
      xrayBtn.disabled = true;

      extractionDash.innerHTML = '<b style="font-size:11px; color:#27ae60; text-align:center; display:block; margin-bottom:2px;">🎯 Extracted Leads</b>';
      extractionDash.style.display = 'flex';

      const genericPositives = ['looking for work', 'part time', 'fresh grad', 'spm', 'internship', 'intern', 'need job', 'no experience', 'mencari kerja', 'kerja kosong'];
      const genericNegatives = ['hiring', 'vacancy', 'send resume', 'salary', 'gaji', 'requirement', 'we are looking', 'drop resume', 'pm me', 'berminat pm'];

      const textBlocks = document.querySelectorAll('div[dir="auto"]');
      let leadsFound = 0;

      textBlocks.forEach(block => {
        if (block.dataset.xrayScanned === "true") return;
        block.dataset.xrayScanned = "true";

        const text = block.innerText.toLowerCase();
        if (text.length < 10 || text.length > 500) return; 

        let score = 0;
        genericNegatives.forEach(word => { if (text.includes(word)) score -= 5; });
        genericPositives.forEach(word => { if (text.includes(word)) score += 1; });

        if (score >= 1) { 
          // Highlight the element in the DOM
          block.style.backgroundColor = '#e8f5e9'; 
          block.style.borderLeft = '4px solid #2ecc71';
          block.style.padding = '6px';
          block.style.borderRadius = '4px';

          const tag = document.createElement('div');
          tag.innerText = "🎯 [LEAD IDENTIFIED]";
          tag.style.cssText = "color: #27ae60; font-weight: bold; font-size: 11px; margin-bottom: 4px;";
          block.prepend(tag);

          // Extract Data to Dashboard
          const leadCard = document.createElement('div');
          leadCard.style.cssText = 'background:#f4fdf8; border:1px solid #a8e6cf; padding:6px; border-radius:4px; display:flex; flex-direction:column; gap:5px; box-shadow:0 1px 3px rgba(0,0,0,0.1);';
          
          const cleanSnippet = block.innerText.replace("🎯 [LEAD IDENTIFIED]", "").trim().substring(0, 50) + "...";
          leadCard.innerHTML = `<span style="font-size:10px; color:#333; line-height:1.2;">"${cleanSnippet}"</span>`;

          const jumpBtn = document.createElement('button');
          jumpBtn.innerText = "Jump to Lead";
          jumpBtn.style.cssText = "background:#27ae60; color:#fff; border:none; padding:4px; border-radius:3px; font-size:9px; font-weight:bold; cursor:pointer;";
          
          jumpBtn.onclick = () => {
            block.scrollIntoView({ behavior: 'smooth', block: 'center' });
            block.style.transition = 'background-color 0.3s ease';
            block.style.backgroundColor = '#a8e6cf';
            setTimeout(() => block.style.backgroundColor = '#e8f5e9', 800);
          };

          leadCard.appendChild(jumpBtn);
          extractionDash.appendChild(leadCard);

          leadsFound++;
        }
      });

      if (leadsFound === 0) {
        extractionDash.innerHTML += '<span style="font-size:10px; color:#777; text-align:center;">No leads found in this view.</span>';
      }

      setTimeout(() => {
        xrayBtn.innerText = `🎯 X-Ray Found: ${leadsFound}`;
        setTimeout(() => { xrayBtn.innerText = "🔍 Run Persona X-Ray"; xrayBtn.disabled = false; }, 3000);
      }, 500);
    };

    // ==========================================
    // LOGIC: STABLE 1D SPATIAL ENGINE
    // ==========================================
    let postClusters = [];

    function parseFbNumber(str) {
      if (!str) return 0;
      let numStr = str.replace(/,/g, '').toLowerCase().trim();
      if (numStr.includes('k')) return Math.round(parseFloat(numStr.replace('k', '')) * 1000);
      if (numStr.includes('m')) return Math.round(parseFloat(numStr.replace('m', '')) * 1000000);
      return parseInt(numStr) || 0;
    }

    function addStatToCluster(yPos, type, value) {
      let foundCluster = postClusters.find(c => Math.abs(c.y - yPos) < 600);
      if (foundCluster) {
        if (type === 'comment') foundCluster.comments = Math.max(foundCluster.comments, value);
        if (type === 'reaction') foundCluster.likes = Math.max(foundCluster.likes, value);
      } else {
        let newCluster = { y: yPos, likes: 0, comments: 0 };
        if (type === 'comment') newCluster.comments = value;
        if (type === 'reaction') newCluster.likes = value;
        postClusters.push(newCluster);
      }
    }

    function vacuumVisibleData() {
      const nodes = document.querySelectorAll('span[dir="auto"], div[role="button"], [aria-label]');
      nodes.forEach(el => {
        if (el.dataset.stealthScanned === "true") return;
        
        const rect = el.getBoundingClientRect();
        if (rect.height === 0 || rect.width === 0) return; 

        el.dataset.stealthScanned = "true";
        const absoluteY = rect.top + window.scrollY; 
        
        const text = (el.innerText || "").trim().toLowerCase();
        const aria = (el.getAttribute('aria-label') || "").trim().toLowerCase();

        // Semantic Filter Patch
        if (/\d+h|hp|rm/i.test(text)) return; 

        let matched = false;

        // HELPER FUNCTION: This paints the visual indicator on the screen
        function markScanned() {
          el.style.borderLeft = "3px solid #3498db";
          el.style.backgroundColor = "rgba(52, 152, 219, 0.08)";
          el.style.paddingLeft = "4px";
          el.style.borderRadius = "2px";
        }

        if (aria) {
          const cMatch = aria.match(/([\d,.km]+)\s*comment/);
          if (cMatch) { 
            let val = parseFbNumber(cMatch[1]);
            if (val < 100000) { addStatToCluster(absoluteY, 'comment', val); matched = true; markScanned(); }
          }
          
          const rMatch = aria.match(/([\d,.km]+)\s*(?:people\s*)?react/);
          if (rMatch) { 
            let val = parseFbNumber(rMatch[1]);
            if (val < 100000) { addStatToCluster(absoluteY, 'reaction', val); matched = true; markScanned(); }
          }
        }

        if (!matched && text) {
          const cMatch = text.match(/([\d,.km]+)\s*comment/);
          if (cMatch) { 
            let val = parseFbNumber(cMatch[1]);
            if (val < 100000) { addStatToCluster(absoluteY, 'comment', val); matched = true; markScanned(); }
          }
          
          const rMatch = text.match(/(?:and\s*)?([\d,.km]+)\s*(?:others|react|like)/);
          if (rMatch) { 
            let val = parseFbNumber(rMatch[1]);
            if (val < 100000) { addStatToCluster(absoluteY, 'reaction', val); matched = true; markScanned(); }
          }
        }

        if (!matched && /^[\d,.km]+$/.test(text)) {
          const val = parseFbNumber(text);
          if (val > 0 && val < 100000) { addStatToCluster(absoluteY, 'reaction', val); markScanned(); }
        }
      });
    }
    
    scanBtn.onclick = () => {
      scanBtn.disabled = true;
      reportDiv.style.display = 'none';
      postClusters = []; 
      
      let scrollsLeft = 18; 

      function step() {
        vacuumVisibleData();

        if (scrollsLeft <= 0) {
          scanBtn.innerText = "✅ Analysis Complete";
          window.scrollTo({ top: 0, behavior: 'smooth' });
          
          setTimeout(() => {
            renderFinalReport();
            setTimeout(() => { scanBtn.disabled = false; scanBtn.innerText = "⚡ Stealth Scan Feed"; }, 2000);
          }, 1000);
          return;
        }

        scrollsLeft--;
        scanBtn.innerText = `Scanning Matrix (${18 - scrollsLeft}/18)...`;

        window.scrollBy({ top: 600, behavior: 'smooth' });
        setTimeout(step, Math.floor(Math.random() * 600) + 800);
      }

      step();
    };

    function renderFinalReport() {
      let totalPosts = postClusters.length;
      let totalLikes = postClusters.reduce((sum, p) => sum + p.likes, 0);
      let totalComments = postClusters.reduce((sum, p) => sum + p.comments, 0);

      let avgLikes = totalPosts > 0 ? Math.round(totalLikes / totalPosts) : 0;
      let avgComments = totalPosts > 0 ? (totalComments / totalPosts).toFixed(1) : 0;

      let healthStatus = "⚠️ DEAD / SPAM";
      let healthColor = "#7f8c8d";

      if (totalComments >= 10 || parseFloat(avgComments) >= 1.0 || totalLikes > 40) {
        healthStatus = "🔥 HIGHLY ACTIVE";
        healthColor = "#2ecc71";
      } else if (totalComments >= 3 || parseFloat(avgComments) >= 0.3) {
        healthStatus = "👍 MODERATE";
        healthColor = "#3498db";
      } else if (totalComments > 0 || totalLikes > 5) {
        healthStatus = "🚨 BARELY ALIVE";
        healthColor = "#e67e22";
      }

      reportDiv.style.display = 'block';
      reportDiv.innerHTML = `
        <b style="font-size:12px; color:#222; display:block; margin-bottom:5px; text-align:center;">📊 Spatial Report</b>
        <b>Posts Mapped:</b> ${totalPosts}<br>
        <b>Total Comments:</b> ${totalComments}<br>
        <b>Avg Comments:</b> ${avgComments}<br>
        <b>Avg Likes:</b> ${avgLikes}<br>
        <div style="margin-top:6px; padding:4px; text-align:center; color:#fff; border-radius:3px; font-weight:bold; background:${healthColor};">${healthStatus}</div>
      `;
    }
  }

  // Monitor Single Page Application route updates instantly
  setTimeout(evaluateRouteAndRun, 1000);
  let lastUrl = location.href;
setInterval(() => {
  if (location.href !== lastUrl) {
    lastUrl = location.href;
    evaluateRouteAndRun();
  }
}, 500);

})();