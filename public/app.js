let currentDate = new Date();
let sleepQuality = 0;
let moodRating = 0;
let energyRating = 0;

function formatDate(date) {
  return date.toISOString().split('T')[0];
}

function formatDisplayDate(date) {
  const options = { weekday: 'short', month: 'short', day: 'numeric' };
  return date.toLocaleDateString('en-US', options);
}

function updateDateDisplay() {
  document.getElementById('current-date').textContent = formatDisplayDate(currentDate);
}

document.getElementById('prev-day').addEventListener('click', () => {
  currentDate.setDate(currentDate.getDate() - 1);
  updateDateDisplay();
  loadAllData();
});

document.getElementById('next-day').addEventListener('click', () => {
  currentDate.setDate(currentDate.getDate() + 1);
  updateDateDisplay();
  loadAllData();
});

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
    if (btn.dataset.tab === 'stats') loadStats();
  });
});

function createRatingButtons(containerId, setter) {
  const container = document.getElementById(containerId);
  for (let i = 1; i <= 5; i++) {
    const btn = document.createElement('button');
    btn.className = 'rating-btn';
    btn.textContent = i;
    btn.addEventListener('click', () => {
      setter(i);
      container.querySelectorAll('.rating-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
    container.appendChild(btn);
  }
}

createRatingButtons('sleep-quality', v => sleepQuality = v);
createRatingButtons('mood-rating', v => moodRating = v);
createRatingButtons('energy-rating', v => energyRating = v);

async function loadHabits() {
  const date = formatDate(currentDate);
  const res = await fetch(`/api/habits/logs/${date}`);
  const habits = await res.json();
  const list = document.getElementById('habit-list');

  if (habits.length === 0) {
    list.innerHTML = `<div class="empty-state"><p>No habits yet. Add one above!</p></div>`;
    return;
  }

  list.innerHTML = habits.map(h => `
    <div class="habit-item ${h.completed ? 'completed' : ''}" data-id="${h.id}">
      <div class="habit-check" onclick="toggleHabit(${h.id}, ${!h.completed})">
        <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      </div>
      <div class="habit-info">
        <div class="name">${h.name}</div>
        ${h.description ? `<div class="desc">${h.description}</div>` : ''}
      </div>
      <button class="habit-delete" onclick="event.stopPropagation(); deleteHabit(${h.id})">&#10005;</button>
    </div>
  `).join('');
}

async function toggleHabit(habitId, completed) {
  await fetch('/api/habits/logs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ habit_id: habitId, completed, log_date: formatDate(currentDate) })
  });
  loadHabits();
}

async function deleteHabit(id) {
  if (!confirm('Delete this habit?')) return;
  await fetch(`/api/habits/${id}`, { method: 'DELETE' });
  loadHabits();
}

document.getElementById('add-habit-btn').addEventListener('click', async () => {
  const name = document.getElementById('habit-name').value.trim();
  const description = document.getElementById('habit-desc').value.trim();
  if (!name) return;

  await fetch('/api/habits', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, description })
  });

  document.getElementById('habit-name').value = '';
  document.getElementById('habit-desc').value = '';
  loadHabits();
});

async function loadSleep() {
  const date = formatDate(currentDate);
  const res = await fetch(`/api/sleep/${date}`);
  const data = await res.json();

  if (data) {
    document.getElementById('bed-time').value = data.bed_time || '';
    document.getElementById('wake-time').value = data.wake_time || '';
    document.getElementById('sleep-hours').value = data.hours || '';
    document.getElementById('sleep-notes').value = data.notes || '';
    sleepQuality = data.quality || 0;
    setRating('sleep-quality', sleepQuality);
  } else {
    document.getElementById('bed-time').value = '';
    document.getElementById('wake-time').value = '';
    document.getElementById('sleep-hours').value = '';
    document.getElementById('sleep-notes').value = '';
    sleepQuality = 0;
    setRating('sleep-quality', 0);
  }
}

async function loadSummary() {
  const date = formatDate(currentDate);
  const res = await fetch(`/api/summary/${date}`);
  const data = await res.json();

  if (data) {
    document.getElementById('daily-summary').value = data.summary || '';
    moodRating = data.mood || 0;
    energyRating = data.energy || 0;
    setRating('mood-rating', moodRating);
    setRating('energy-rating', energyRating);
  } else {
    document.getElementById('daily-summary').value = '';
    moodRating = 0;
    energyRating = 0;
    setRating('mood-rating', 0);
    setRating('energy-rating', 0);
  }
}

function setRating(containerId, value) {
  const buttons = document.getElementById(containerId).querySelectorAll('.rating-btn');
  buttons.forEach(btn => {
    btn.classList.toggle('active', parseInt(btn.textContent) === value);
  });
}

document.getElementById('save-sleep-btn').addEventListener('click', async () => {
  const data = {
    log_date: formatDate(currentDate),
    bed_time: document.getElementById('bed-time').value,
    wake_time: document.getElementById('wake-time').value,
    hours: parseFloat(document.getElementById('sleep-hours').value) || null,
    quality: sleepQuality || null,
    notes: document.getElementById('sleep-notes').value
  };

  await fetch('/api/sleep', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  alert('Sleep log saved!');
});

document.getElementById('save-summary-btn').addEventListener('click', async () => {
  const data = {
    log_date: formatDate(currentDate),
    summary: document.getElementById('daily-summary').value,
    mood: moodRating || null,
    energy: energyRating || null
  };

  await fetch('/api/summary', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  alert('Summary saved!');
});

async function loadStats() {
  const res = await fetch('/api/stats/weekly');
  const data = await res.json();

  const grid = document.getElementById('stats-grid');
  const avgSleep = data.sleep.avg_hours ? parseFloat(data.sleep.avg_hours).toFixed(1) : '--';
  const avgQuality = data.sleep.avg_quality ? parseFloat(data.sleep.avg_quality).toFixed(1) : '--';
  const avgMood = data.mood.avg_mood ? parseFloat(data.mood.avg_mood).toFixed(1) : '--';
  const avgEnergy = data.mood.avg_energy ? parseFloat(data.mood.avg_energy).toFixed(1) : '--';

  grid.innerHTML = `
    <div class="stat-card">
      <div class="stat-value">${avgSleep}</div>
      <div class="stat-label">Avg Sleep (hrs)</div>
    </div>
    <div class="stat-card">
      <div class="stat-value">${avgQuality}</div>
      <div class="stat-label">Avg Sleep Quality</div>
    </div>
    <div class="stat-card">
      <div class="stat-value">${avgMood}</div>
      <div class="stat-label">Avg Mood</div>
    </div>
    <div class="stat-card">
      <div class="stat-value">${avgEnergy}</div>
      <div class="stat-label">Avg Energy</div>
    </div>
  `;

  const habitStats = document.getElementById('habit-stats');
  if (data.habits.length === 0) {
    habitStats.innerHTML = `<div class="empty-state"><p>No habit data yet</p></div>`;
    return;
  }

  habitStats.innerHTML = data.habits.map(h => {
    const pct = h.total_logs > 0 ? Math.round((h.completed_count / 7) * 100) : 0;
    return `
      <div style="margin-bottom: 16px;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
          <span style="font-size: 0.9rem;">${h.name}</span>
          <span style="font-size: 0.85rem; color: var(--text-dim);">${h.completed_count}/7 days</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" style="width: ${pct}%"></div>
        </div>
      </div>
    `;
  }).join('');
}

function loadAllData() {
  loadHabits();
  loadSleep();
  loadSummary();
}

updateDateDisplay();
loadAllData();
