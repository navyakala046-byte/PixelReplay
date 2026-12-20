
const grid = document.getElementById("grid");

const undoBtn = document.getElementById("undo");
const redoBtn = document.getElementById("redo");
const clearBtn = document.getElementById("clear");
const replayBtn = document.getElementById("replay");
const speedSelect = document.getElementById("speed");
const customColor = document.getElementById("customColor");
const eraserBtn = document.getElementById("eraser");

const SIZE = 256;
const WHITE = "#ffffff";

let board = Array(SIZE).fill(WHITE);

let undoStack = [];
let redoStack = [];
let actionLog = [];

let selectedColor = "#000000";

let isDrawing = false;
let currentStroke = null;
let visitedCells = new Set();

let isReplaying = false;
let replayTimer = null;
let replayStep = 0;
let replayActions = [];

// Create 256 grid cells

for (let i = 0; i < SIZE; i++) {
    const pixel = document.createElement("div");

    pixel.classList.add("pixel");
    pixel.dataset.index = i;

    grid.appendChild(pixel);
}

// Display the board

function renderBoard() {
    const pixels = grid.children;

    for (let i = 0; i < SIZE; i++) {
        pixels[i].style.backgroundColor = board[i];
    }
}

// Save data in localStorage

function saveData() {
    const data = {
        board,
        undoStack,
        redoStack,
        actionLog
    };

    localStorage.setItem("pixelReplayData", JSON.stringify(data));
}

// Load saved data

function loadData() {
    const saved = localStorage.getItem("pixelReplayData");

    if (!saved) {
        renderBoard();
        return;
    }

    try {
        const data = JSON.parse(saved);

        if (
            !Array.isArray(data.board) ||
            data.board.length !== SIZE ||
            !Array.isArray(data.undoStack) ||
            !Array.isArray(data.redoStack) ||
            !Array.isArray(data.actionLog)
        ) {
            throw new Error("Invalid saved data");
        }

        board = data.board;
        undoStack = data.undoStack;
        redoStack = data.redoStack;
        actionLog = data.actionLog;

        renderBoard();

    } catch (error) {
        console.error("Error loading saved data:", error);
        localStorage.removeItem("pixelReplayData");
        renderBoard();
    }
}

// Select colors

document.querySelectorAll(".color").forEach(button => {
    button.addEventListener("click", () => {
        selectedColor = button.dataset.color;
    });
});

customColor.addEventListener("input", () => {
    selectedColor = customColor.value;
});

eraserBtn.addEventListener("click", () => {
    selectedColor = WHITE;
});

// Find the pixel under the pointer

function getPixel(event) {
    const pixel = event.target.closest(".pixel");

    if (!pixel || !grid.contains(pixel)) {
        return null;
    }

    return Number(pixel.dataset.index);
}

// Paint a pixel

function paintPixel(index) {
    if (index === null || visitedCells.has(index)) {
        return;
    }

    visitedCells.add(index);

    const oldColor = board[index];

    if (oldColor === selectedColor) {
        return;
    }

    currentStroke.changes.push({
        index: index,
        before: oldColor,
        after: selectedColor
    });

    board[index] = selectedColor;

    renderBoard();
}

// Start painting

grid.addEventListener("pointerdown", event => {
    if (isReplaying || event.button !== 0) {
        return;
    }

    const index = getPixel(event);

    if (index === null) {
        return;
    }

    event.preventDefault();

    isDrawing = true;

    currentStroke = {
        changes: []
    };

    visitedCells = new Set();

    grid.setPointerCapture(event.pointerId);

    paintPixel(index);
});

// Continue painting while dragging

grid.addEventListener("pointermove", event => {
    if (!isDrawing || isReplaying) {
        return;
    }

    const element = document.elementFromPoint(
        event.clientX,
        event.clientY
    );

    const pixel = element?.closest(".pixel");

    if (!pixel || !grid.contains(pixel)) {
        return;
    }

    const index = Number(pixel.dataset.index);

    paintPixel(index);
});

// Finish a stroke

function finishStroke() {
    if (!isDrawing) {
        return;
    }

    isDrawing = false;

    if (currentStroke && currentStroke.changes.length > 0) {
        const action = {
            changes: currentStroke.changes
        };

        undoStack.push(action);

        redoStack = [];

        actionLog.push(action);

        saveData();
    }

    currentStroke = null;
    visitedCells.clear();
}

grid.addEventListener("pointerup", finishStroke);
grid.addEventListener("pointercancel", finishStroke);

window.addEventListener("blur", finishStroke);

// Undo

function undo() {
    if (isReplaying) return;

    finishStroke();

    if (undoStack.length === 0) return;

    const action = undoStack.pop();

    redoStack.push(action);

    action.changes.forEach(change => {
        board[change.index] = change.before;
    });

    actionLog.push({
        changes: action.changes.map(change => ({
            index: change.index,
            before: change.after,
            after: change.before
        }))
    });

    renderBoard();
    saveData();
}

// Redo

function redo() {
    if (isReplaying) return;

    finishStroke();

    if (redoStack.length === 0) return;

    const action = redoStack.pop();

    undoStack.push(action);

    action.changes.forEach(change => {
        board[change.index] = change.after;
    });

    actionLog.push(action);

    renderBoard();
    saveData();
}

undoBtn.addEventListener("click", undo);
redoBtn.addEventListener("click", redo);

// Keyboard shortcuts

document.addEventListener("keydown", event => {
    if (event.ctrlKey && event.key.toLowerCase() === "z") {
        event.preventDefault();
        undo();
    }

    if (event.ctrlKey && event.key.toLowerCase() === "y") {
        event.preventDefault();
        redo();
    }
});

// Clear board

clearBtn.addEventListener("click", () => {
    if (isReplaying) return;

    finishStroke();

    const changes = [];

    for (let i = 0; i < SIZE; i++) {
        if (board[i] !== WHITE) {
            changes.push({
                index: i,
                before: board[i],
                after: WHITE
            });
        }
    }

    if (changes.length === 0) return;

    const action = { changes };

    undoStack.push(action);
    redoStack = [];
    actionLog.push(action);

    board.fill(WHITE);

    renderBoard();
    saveData();
});

// Enable or disable editing controls

function setEditing(enabled) {
    isReplaying = !enabled;

    undoBtn.disabled = !enabled;
    redoBtn.disabled = !enabled;
    clearBtn.disabled = !enabled;
    replayBtn.disabled = !enabled;
    speedSelect.disabled = !enabled;

    customColor.disabled = !enabled;
    eraserBtn.disabled = !enabled;

    document.querySelectorAll(".color").forEach(button => {
        button.disabled = !enabled;
    });
}

// Stop replay safely

function stopReplay() {
    clearTimeout(replayTimer);
    replayTimer = null;

    isReplaying = false;

    setEditing(true);
}

// Replay artwork

function replayArtwork() {
    if (isReplaying || actionLog.length === 0) {
        return;
    }

    finishStroke();

    replayActions = [...actionLog];

    replayStep = 0;

    const speed = Number(speedSelect.value);
    const delay = 300 / speed;

    setEditing(false);

    board.fill(WHITE);
    renderBoard();

    function playNext() {
        if (!isReplaying) return;

        if (replayStep >= replayActions.length) {
            stopReplay();
            return;
        }

        const action = replayActions[replayStep];

        action.changes.forEach(change => {
            board[change.index] = change.after;
        });

        renderBoard();

        replayStep++;

        replayTimer = setTimeout(playNext, delay);
    }

    playNext();
}

replayBtn.addEventListener("click", replayArtwork);

// Initial setup

loadData();
