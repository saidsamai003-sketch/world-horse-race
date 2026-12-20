const countries = [
  { id: "us", name: "United States", flag: "🇺🇸", color: "#88c9f2", base: 1.63 },
  { id: "gb", name: "United Kingdom", flag: "🇬🇧", color: "#e38c91", base: 1.59 },
  { id: "br", name: "Brazil", flag: "🇧🇷", color: "#f2d66f", base: 1.55 },
  { id: "jp", name: "Japan", flag: "🇯🇵", color: "#f19aaf", base: 1.66 },
  { id: "fr", name: "France", flag: "🇫🇷", color: "#9b9cf0", base: 1.60 },
  { id: "au", name: "Australia", flag: "🇦🇺", color: "#73c7a0", base: 1.53 },
  { id: "in", name: "India", flag: "🇮🇳", color: "#eeaa72", base: 1.68 },
  { id: "mx", name: "Mexico", flag: "🇲🇽", color: "#7dce9b", base: 1.52 },
  { id: "de", name: "Germany", flag: "🇩🇪", color: "#d0a2e9", base: 1.57 },
  { id: "za", name: "South Africa", flag: "🇿🇦", color: "#f18e78", base: 1.56 },
];
const gifts = [
  { name: "Cheer", icon: "👏", points: 10 },
  { name: "Carrot", icon: "🥕", points: 25 },
  { name: "Trophy", icon: "🏆", points: 50 },
];
const raceLength = 60;
const state = {
  scores: Object.fromEntries(countries.map(country => [country.id, 0])),
  progress: Object.fromEntries(countries.map(country => [country.id, 0])),
  boosts: Object.fromEntries(countries.map(country => [country.id, 0])),
  secondsLeft: raceLength,
  giftsSent: 0,
  running: false,
  finished: false,
  timer: null,
  toastTimer: null,
};

const track = document.querySelector("#track");
const leaderboard = document.querySelector("#leaderboard");
const countryGrid = document.querySelector("#country-grid");
const activityList = document.querySelector("#activity-list");
const raceToggle = document.querySelector("#race-toggle");
const raceClock = document.querySelector("#race-clock");
const raceStatus = document.querySelector("#race-status");
const winnerBanner = document.querySelector("#winner-banner");

function renderCountries() {
  track.innerHTML = countries.map((country, index) => `
    <div class="lane" data-lane="${country.id}" aria-label="${country.name} race lane">
      <span class="lane-country"><span class="lane-flag">${country.flag}</span>${country.name}</span>
      <span class="lane-horse" data-horse="${country.id}" style="--horse-color:${country.color}" aria-hidden="true">♞</span>
    </div>`).join("");
  countryGrid.innerHTML = countries.map(country => `
    <article class="country-card" data-card="${country.id}">
      <span class="country-flag" aria-hidden="true">${country.flag}</span>
      <span class="country-info">
        <span class="country-name">${country.name}</span>
        <span class="country-score"><b data-score="${country.id}">0</b> pts</span>
      </span>
      <button class="gift-button" type="button" data-gift-country="${country.id}" aria-label="Send a gift to ${country.name}">🎁</button>
    </article>`).join("");
}

function sortedCountries() {
  return [...countries].sort((a, b) => state.progress[b.id] - state.progress[a.id] || state.scores[b.id] - state.scores[a.id] || a.name.localeCompare(b.name));
}

function renderBoard() {
  const maxScore = Math.max(1, ...Object.values(state.scores));
  leaderboard.innerHTML = sortedCountries().map((country, index) => `
    <li class="leader-row">
      <span class="rank${index === 0 ? " first" : ""}">${String(index + 1).padStart(2, "0")}</span>
      <span class="board-flag" aria-hidden="true">${country.flag}</span>
      <span class="board-country">
        <strong>${country.name}</strong>
        <span class="score-track"><span class="score-fill" style="--score-width:${state.scores[country.id] / maxScore * 100}%"></span></span>
      </span>
      <span class="score-value">${state.scores[country.id]}</span>
    </li>`).join("");
  countries.forEach(country => {
    const horse = document.querySelector(`[data-horse="${country.id}"]`);
    const lane = document.querySelector(`[data-lane="${country.id}"]`);
    const score = document.querySelector(`[data-score="${country.id}"]`);
    const maxPosition = Math.max(0, lane.clientWidth - 157);
    horse.style.left = `${94 + (maxPosition * state.progress[country.id] / 100)}px`;
    lane.classList.toggle("is-leader", sortedCountries()[0].id === country.id && state.progress[country.id] > 0);
    score.textContent = String(state.scores[country.id]);
  });
  document.querySelector("#total-points").textContent = String(Object.values(state.scores).reduce((sum, score) => sum + score, 0));
}

function formatTime(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function updateRaceControls() {
  raceClock.textContent = formatTime(state.secondsLeft);
  raceToggle.innerHTML = state.running
    ? '<span aria-hidden="true">Ⅱ</span> Pause race'
    : '<span aria-hidden="true">▶</span> Start race';
  raceToggle.disabled = state.finished;
  raceStatus.textContent = state.finished ? "Race complete" : state.running ? "Race in progress" : state.secondsLeft < raceLength ? "Race paused" : "Ready to race";
}

function addActivity(country, gift) {
  const empty = activityList.querySelector(".activity-empty");
  if (empty) empty.remove();
  const item = document.createElement("li");
  item.className = "activity-item";
  item.innerHTML = `<span class="activity-gift" aria-hidden="true">${gift.icon}</span>
    <span class="activity-copy"><strong>Anonymous viewer backed ${country.name}</strong>
    <small>${gift.name} · +${gift.points} pts · just now</small></span>`;
  activityList.prepend(item);
  while (activityList.children.length > 12) activityList.lastElementChild.remove();
  document.querySelector("#activity-count").textContent = `${state.giftsSent} ${state.giftsSent === 1 ? "gift" : "gifts"}`;
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => toast.classList.remove("show"), 2100);
}

function sendGift(countryId) {
  const country = countries.find(item => item.id === countryId);
  const gift = gifts[Math.floor(Math.random() * gifts.length)];
  state.scores[countryId] += gift.points;
  state.boosts[countryId] = Math.min(state.boosts[countryId] + gift.points / 20, 4);
  state.giftsSent += 1;
  document.querySelector("#gift-count").textContent = String(state.giftsSent);
  addActivity(country, gift);
  renderBoard();
  showToast(`${gift.icon} ${gift.name} sent to ${country.name} · +${gift.points} points`);
}

function finishRace(reason) {
  if (state.finished) return;
  state.running = false;
  state.finished = true;
  clearInterval(state.timer);
  const winner = sortedCountries()[0];
  winnerBanner.hidden = false;
  winnerBanner.textContent = `🏆 ${winner.flag} ${winner.name} wins the Global Grand Prix! ${reason}`;
  updateRaceControls();
  showToast(`${winner.name} takes the win!`);
}

function tickRace() {
  state.secondsLeft = Math.max(0, state.secondsLeft - 1);
  countries.forEach(country => {
    const boost = state.boosts[country.id];
    state.progress[country.id] = Math.min(100, state.progress[country.id] + country.base + boost);
    state.boosts[country.id] = Math.max(0, boost - 0.25);
  });
  renderBoard();
  updateRaceControls();
  if (state.progress[sortedCountries()[0].id] >= 100) finishRace("Crossed the finish line first.");
  else if (state.secondsLeft === 0) finishRace("The clock is up.");
}

function toggleRace() {
  if (state.finished) return;
  state.running = !state.running;
  if (state.running) state.timer = setInterval(tickRace, 1000);
  else clearInterval(state.timer);
  updateRaceControls();
}

function resetRace() {
  clearInterval(state.timer);
  state.scores = Object.fromEntries(countries.map(country => [country.id, 0]));
  state.progress = Object.fromEntries(countries.map(country => [country.id, 0]));
  state.boosts = Object.fromEntries(countries.map(country => [country.id, 0]));
  state.secondsLeft = raceLength;
  state.giftsSent = 0;
  state.running = false;
  state.finished = false;
  activityList.innerHTML = '<li class="activity-empty">The crowd is warming up. Send the first gift!</li>';
  winnerBanner.hidden = true;
  document.querySelector("#gift-count").textContent = "0";
  document.querySelector("#activity-count").textContent = "0 gifts";
  renderBoard();
  updateRaceControls();
}

renderCountries();
renderBoard();
updateRaceControls();
countryGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-gift-country]");
  if (button) sendGift(button.dataset.giftCountry);
});
raceToggle.addEventListener("click", toggleRace);
document.querySelector("#reset-race").addEventListener("click", resetRace);
