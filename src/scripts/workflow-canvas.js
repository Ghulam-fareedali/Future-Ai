/**
 * Future AI — Interactive Showcase Controllers
 * Controls:
 * - Hero Learning & Software Ecosystem node highlights & live activity log
 * - Interactive Slack Approval Card states
 */

export function initWorkflowCanvas() {
  // 1. Hero Live Ecosystem Activity Log Ticker
  const logContainer = document.getElementById('workflow-live-runs');
  if (logContainer) {
    const mockRuns = [
      { time: '19:00:12', name: 'student enrolled in 2-hr workshop', duration: 'Rs 49 pass' },
      { time: '19:15:30', name: 'ai agent workflow built live', duration: 'completed' },
      { time: '19:32:10', name: 'vibe coding web app deployed', duration: 'live url' },
      { time: '19:50:45', name: 'white-label software demo unlocked', duration: 'partner pathway' },
      { time: '20:10:00', name: '55/45 revenue share model briefed', duration: 'terms active' }
    ];

    let runIndex = 0;
    setInterval(() => {
      runIndex = (runIndex + 1) % mockRuns.length;
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
      
      const firstRow = logContainer.querySelector('.run-log-row');
      if (firstRow) {
        firstRow.style.opacity = '0';
        setTimeout(() => {
          const timeEl = firstRow.querySelector('.run-time');
          const nameEl = firstRow.querySelector('.run-name');
          const durEl = firstRow.querySelector('.run-dur');
          if (timeEl) timeEl.textContent = timeStr;
          if (nameEl) nameEl.textContent = mockRuns[runIndex].name;
          if (durEl) durEl.textContent = mockRuns[runIndex].duration;
          firstRow.style.opacity = '1';
        }, 200);
      }
    }, 3200);
  }

  // 2. Interactive Slack Approval Card (Workflow Demo)
  const slackApproveBtn = document.getElementById('slack-approve-btn');
  const slackRejectBtn = document.getElementById('slack-reject-btn');
  const slackStatusBadge = document.getElementById('slack-status-badge');
  const slackStatusText = document.getElementById('slack-status-text');

  if (slackApproveBtn && slackRejectBtn && slackStatusBadge && slackStatusText) {
    slackApproveBtn.addEventListener('click', (e) => {
      e.preventDefault();
      slackStatusBadge.innerHTML = '<span class="badge-live-dot" style="background: #4ade80;"></span> Approved by Dana • Just now';
      slackStatusBadge.className = 'badge badge-live';
      slackStatusBadge.style.color = '#4ade80';
      slackStatusBadge.style.borderColor = 'rgba(74, 222, 128, 0.4)';
      slackApproveBtn.disabled = true;
      slackApproveBtn.style.opacity = '0.5';
      slackRejectBtn.style.display = 'none';
    });

    slackRejectBtn.addEventListener('click', (e) => {
      e.preventDefault();
      slackStatusBadge.innerHTML = '<span class="badge-live-dot" style="background: #f87171;"></span> Rejected by Dana • Just now';
      slackStatusBadge.className = 'badge badge-urgent';
      slackRejectBtn.disabled = true;
      slackRejectBtn.style.opacity = '0.5';
      slackApproveBtn.style.display = 'none';
    });
  }
}
