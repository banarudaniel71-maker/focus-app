// --------------------
// ELEMENTE DIN DOM
// --------------------
const timeText = document.getElementById("timeText");
const modeText = document.getElementById("modeText");
const bar = document.getElementById("bar");

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");

const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

const focusTodayEl = document.getElementById("focusToday");
const tasksDoneEl = document.getElementById("tasksDone");
const streakEl = document.getElementById("streak");

// --------------------
// STATE
// --------------------
let focusMinutes = 25;
let breakMinutes = 5;

let isFocus = true;
let totalSeconds = focusMinutes * 60;
let secondsLeft = totalSeconds;
let timerId = null;

let tasks = [];
let stats = {
  focusToday: 0,
  tasksDone: 0,
  streak: 0,
  lastDay: null
};

// --------------------
// UTIL
// --------------------
function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function updateTimerUI() {
  timeText.textContent = formatTime(secondsLeft);
  const progress = 100 - Math.round((secondsLeft / totalSeconds) * 100);
  bar.style.width = `${progress}%`;
}

function setMode(focus) {
  isFocus = focus;
  totalSeconds = (isFocus ? focusMinutes : breakMinutes) * 60;
  secondsLeft = totalSeconds;

  modeText.textContent = isFocus ? "Mod: Focus" : "Mod: Pauză";
  bar.style.width = "0%";
  updateTimerUI();
}

// --------------------
// TIMER
// --------------------
function tick() {
  secondsLeft--;
  updateTimerUI();

  if (secondsLeft <= 0) {
    clearInterval(timerId);
    timerId = null;

    if (isFocus) {
      stats.focusToday += focusMinutes;
      saveData();
      renderStats();
    }

    setMode(!isFocus);
  }
}

function startTimer() {
  if (timerId) return;
  timerId = setInterval(tick, 1000);
}

function pauseTimer() {
  if (!timerId) return;
  clearInterval(timerId);
  timerId = null;
}

function resetTimer() {
  pauseTimer();
  setMode(isFocus);
}

// --------------------
// TASK-URI
// --------------------
function renderTasks() {
  taskList.innerHTML = "";
  tasks.forEach(task => {
    const li = document.createElement("li");
    li.className = "taskItem" + (task.done ? " done" : "");

    const span = document.createElement("span");
    span.textContent = task.text;

    const btns = document.createElement("div");
    btns.className = "taskBtns";

    const doneBtn = document.createElement("button");
    doneBtn.textContent = "Done";
    doneBtn.className = "smallBtn";
    doneBtn.onclick = () => {
      task.done = !task.done;
      if (task.done) stats.tasksDone++;
      saveData();
      renderTasks();
      renderStats();
    };

    const delBtn = document.createElement("button");
    delBtn.textContent = "Șterge";
    delBtn.className = "smallBtn";
    delBtn.onclick = () => {
      tasks = tasks.filter(t => t !== task);
      saveData();
      renderTasks();
    };

    btns.append(doneBtn, delBtn);
    li.append(span, btns);
    taskList.append(li);
  });
}

// --------------------
// STATS
// --------------------
function renderStats() {
  focusTodayEl.textContent = stats.focusToday;
  tasksDoneEl.textContent = stats.tasksDone;
  streakEl.textContent = stats.streak;
}

// --------------------
// STORAGE
// --------------------
function saveData() {
  localStorage.setItem("focusAppData", JSON.stringify({ tasks, stats }));
}

function loadData() {
  const data = JSON.parse(localStorage.getItem("focusAppData"));
  if (!data) return;
  tasks = data.tasks || [];
  stats = data.stats || stats;
}

// --------------------
// EVENIMENTE
// --------------------
startBtn.onclick = startTimer;
pauseBtn.onclick = pauseTimer;
resetBtn.onclick = resetTimer;

addTaskBtn.onclick = () => {
  const text = taskInput.value.trim();
  if (!text) return;
  tasks.push({ text, done: false });
  taskInput.value = "";
  saveData();
  renderTasks();
};

// --------------------
// INIT
// --------------------
loadData();
setMode(true);
renderTasks();
renderStats();
updateTimerUI();
