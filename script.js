document.addEventListener('DOMContentLoaded', () => {
// --- SABİT VERİ SETİ ---
const fighters = [ "Kundu Şubesi", "Aksu Şubesi", "Mahmutlar Şubesi", "Alanya Oba Şubesi", "Alanya Şubesi", "Alanya Keykubat Şubesi", "Avsallar Şubesi", "Demre Şubesi", "Döşemealtı Şubesi", "Elmalı Şubesi", "Finike Şubesi", "Gazipaşa Şubesi", "Kalkan Şubesi", "Kaş Şubesi", "Kemer Şubesi", "Hal Şubesi", "Akdeniz Sanayi Şubesi", "Dokuma Şubesi", "Kepez Şubesi", "Altınova Şubesi", "Varsak Şubesi", "Uncalı Şubesi", "Antalya Liman Şubesi", "Altınkum Şubesi", "Korkuteli Şubesi", "Kumluca Şubesi", "Manavgat Side Şubesi", "Manavgat Şubesi", "Manavgat Sanayi Şubesi", "Antalya Şubesi", "Perge Şubesi", "Fener Şubesi", "Muratpaşa Şubesi", "Özgürlük Şubesi", "Işıklar Caddesi", "Lara Şubesi", "Konyaaltı Şubesi", "Antalya Sanayi Çarşısı Şubesi", "Aliçetinkaya Şubesi", "Teomanpaşa Şubesi", "Belek Şubesi", "Serik Şubesi" ];
const categories = ["Hayat", "Elementer", "Sağlık", "BES Ciro", "BES Adet"];
const totalWeeks = 2;
let currentWeek = 1;
let processedData = {};

// --- FİKSTÜR ÜRETME ---
function generateFixtures(fighters, weekCount) {
let allMatches = [];
for (let week = 1; week <= weekCount; week++) {
let shuffled = [...fighters].sort(() => 0.5 - Math.random());
for (let i = 0; i < shuffled.length; i += 2) {
if (!shuffled[i+1]) continue;
const generateData = () => ({ Hayat: Math.floor(Math.random()*5000), Elementer: Math.floor(Math.random()*80000), Sağlık: Math.floor(Math.random()*20000), "BES Ciro": Math.floor(Math.random()*100000), "BES Adet": Math.floor(Math.random()*50) });
allMatches.push({ week, fighter1: shuffled[i], fighter2: shuffled[i+1], data: { [shuffled[i]]: generateData(), [shuffled[i+1]]: generateData() } });
}
}
return allMatches;
}
const matches = generateFixtures(fighters, totalWeeks);

// --- DOM ELEMENTLERİ ---
const matchContainer = document.getElementById('match-container');
const leaderboardContainer = document.getElementById('leaderboard-container');
const weekTitle = document.getElementById('hafta-baslik');
const prevWeekBtn = document.getElementById('onceki-hafta-btn');
const nextWeekBtn = document.getElementById('sonraki-hafta-btn');
const resultModal = document.getElementById('result-modal');
const resultWinnerName = document.getElementById('result-winner-name');
const resultType = document.getElementById('result-type');
const weeklySummaryContent = document.getElementById('weekly-summary-content');

// --- ANA VERİ İŞLEME FONKSİYONU ---
function processAllData() {
const processedMatches = matches.map(match => {
let score1 = 0, score2 = 0;
categories.forEach(cat => {
if (match.data[match.fighter1][cat] > match.data[match.fighter2][cat]) { score1++; } 
else if (match.data[match.fighter2][cat] > match.data[match.fighter1][cat]) { score2++; }
});
return { ...match, score1, score2 };
});
const leaderboard = {};
fighters.forEach(f => { leaderboard[f] = { points: 0, wins: 0, perfectWins: 0, draws: 0, losses: 0 }; });
processedMatches.forEach(match => {
const stats1 = leaderboard[match.fighter1], stats2 = leaderboard[match.fighter2];
if (match.score1 > match.score2) {
stats1.points += 3; stats1.wins++; stats2.losses++;
if (match.score1 === 5 && match.score2 === 0) { stats1.points++; stats1.perfectWins++; }
} else if (match.score2 > match.score1) {
stats2.points += 3; stats2.wins++; stats1.losses++;
if (match.score2 === 5 && match.score1 === 0) { stats2.points++; stats2.perfectWins++; }
} else { 
stats1.points++; stats2.points++; stats1.draws++; stats2.draws++; 
}
if (match.score1 <= 1 && match.score2 >= 4) stats1.points--;
if (match.score2 <= 1 && match.score1 >= 4) stats2.points--;
});

const sortedLeaderboard = Object.entries(leaderboard)
.map(([fighter, stats]) => ({ fighter, ...stats }))
.sort((a, b) => b.points - a.points || b.wins - a.wins || b.perfectWins - a.perfectWins);
return { processedMatches, sortedLeaderboard };
}

// --- EKRANA ÇİZME FONKSİYONLARI ---

function renderMatches(week) {
matchContainer.innerHTML = '';
const weekMatches = processedData.processedMatches.filter(m => m.week === week);
weekMatches.forEach(match => {
const winner = match.score1 > match.score2 ? 'f1' : (match.score2 > match.score1 ? 'f2' : 'draw');
const isPerfect = (match.score1 === 5 && match.score2 === 0) || (match.score2 === 5 && match.score1 === 0);
// Toplam skora göre "can barı" yüzdelerini hesapla (0-5 arası skoru 0-100% arasına getir)
const perc1 = (match.score1 / 5) * 100;
const perc2 = (match.score2 / 5) * 100;
const card = document.createElement('div');
card.className = 'match-card';
card.innerHTML = `
<div class="match-header">
<div class="fighter ${winner === 'f1' ? 'winner' : 'loser'}">
<span class="fighter-name">${match.fighter1.replace(' Şubesi', '')}</span>
</div>
<div class="vs-block">
<div class="vs-score">
<span>${match.score1}</span> - <span>${match.score2}</span>
</div>
<div class="vs-text">VS</div>
</div>
<div class="fighter ${winner === 'f2' ? 'winner' : 'loser'}">
<span class="fighter-name">${match.fighter2.replace(' Şubesi', '')}</span>
</div>
</div>
<div class="match-body">
<div class="total-score-bar bar-f1">
<div class="bar-fill" style="width: ${perc1}%"></div>
</div>
<div class="category-label">GÜÇ</div>
<div class="total-score-bar bar-f2">
<div class="bar-fill" style="width: ${perc2}%"></div>
</div>
</div>
`;
matchContainer.appendChild(card);
if(isPerfect && winner !== 'draw') {
showResultModal(match[winner === 'f1' ? 'fighter1' : 'fighter2'], 'FATALITY!');
}
});
}

function renderLeaderboard() {
leaderboardContainer.innerHTML = '';
processedData.sortedLeaderboard.forEach((fighter, index) => {
const rank = index + 1;
const card = document.createElement('div');
card.className = 'leaderboard-card';
if (rank <= 3) card.classList.add(`rank-${rank}`);
card.innerHTML = `
<div class="rank">${rank}</div>
<div class="fighter-info"><div class="name">${fighter.fighter}</div></div>
<div class="stats">
<div class="stat"><div class="label">PUAN</div><div class="value">${fighter.points}</div></div>
<div class="stat"><div class="label">GAL</div><div class="value">${fighter.wins}</div></div>
<div class="stat"><div class="label">PF</div><div class="value">${fighter.perfectWins}</div></div>
</div>`;
leaderboardContainer.appendChild(card);
});
}
function renderWeeklySummary(week) {
const weekMatches = processedData.processedMatches.filter(m => m.week === week);
if (weekMatches.length === 0) { 
weeklySummaryContent.innerHTML = ''; 
return; 
}
const dominantMatch = [...weekMatches].sort((a, b) => Math.abs(b.score1 - b.score2) - Math.abs(a.score1 - a.score2))[0];
const dominantWinner = dominantMatch.score1 > dominantMatch.score2 ? dominantMatch.fighter1 : dominantMatch.fighter2;
let mvp = { name: 'N/A', score: -1 };
weekMatches.forEach(m => {
if(m.score1 > mvp.score) mvp = { name: m.fighter1, score: m.score1 };
if(m.score2 > mvp.score) mvp = { name: m.fighter2, score: m.score2 };
});

weeklySummaryContent.innerHTML = `
<div class="summary-item"><div class="title">DOMİNANT GALİBİYET</div><div class="text">${dominantWinner.replace(' Şubesi', '')}</div></div>
<div class="summary-item"><div class="title">HAFTANIN MVP'Sİ</div><div class="text">${mvp.name.replace(' Şubesi', '')}</div></div>
`;
}

function showResultModal(winnerName, type) {
resultWinnerName.textContent = winnerName;
resultType.textContent = type;
resultModal.classList.add('active');
setTimeout(() => resultModal.classList.remove('active'), 2500);
}
function updateView(week) {
weekTitle.textContent = `HAFTA ${week}`;
renderMatches(week);
renderWeeklySummary(week);
prevWeekBtn.disabled = week === 1;
nextWeekBtn.disabled = week === totalWeeks;
}

// --- UYGULAMAYI BAŞLAT ---
function init() {
processedData = processAllData();
renderLeaderboard();
updateView(currentWeek);
prevWeekBtn.addEventListener('click', () => { if (currentWeek > 1) { currentWeek--; updateView(currentWeek); } });
nextWeekBtn.addEventListener('click', () => { if (currentWeek < totalWeeks) { currentWeek++; updateView(currentWeek); } });
}

init();
});