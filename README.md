# 🎨 PixelReplay — 16×16 Pixel Art Studio

PixelReplay is a browser-based pixel art editor built using Vanilla HTML, CSS, and JavaScript.

It allows users to create pixel artwork using an interactive 16×16 grid, paint with different colors, erase pixels, undo and redo actions, and replay their artwork through an animated time-lapse feature.

## ✨ Features

- **16×16 Interactive Grid:** 256 individual cells created using JavaScript.
- **Click & Drag Painting:** Paint multiple pixels smoothly.
- **Color Palette:** Choose from predefined colors.
- **Custom Color Picker:** Select your own colors.
- **Eraser Tool:** Remove colors from individual cells.
- **Undo & Redo:** Reverse and restore painting actions.
- **Keyboard Shortcuts:** Ctrl+Z for Undo and Ctrl+Y for Redo.
- **Branching History:** New edits automatically clear the redo stack.
- **Time-Lapse Replay:** Watch your artwork being recreated.
- **Replay Speed:** Choose between 1x, 2x, and 4x.
- **Clear Board:** Remove all artwork.
- **Local Storage:** Automatically saves artwork and action history.

## 🛠️ Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript
- DOM Manipulation
- CSS Grid
- Pointer Events
- Local Storage

## 🧠 How It Works

### 1. Grid Creation

The application dynamically creates 256 individual pixel elements using JavaScript and CSS Grid.

### 2. Painting System

Event delegation is used by attaching pointer event listeners to the parent grid instead of individual cells.

Pointer events support both single-click and click-and-drag painting.

### 3. Undo and Redo

Two stacks are maintained:

- `undoStack`: Stores completed painting actions.
- `redoStack`: Stores actions that have been undone.

Whenever a new painting action is performed, the redo stack is cleared.

Each stroke stores the cell index, original color, and new color.

A `Set` prevents the same cell from being recorded multiple times during a single stroke.

### 4. Time-Lapse Replay

A separate `actionLog` records painting, undo, redo, and clear operations in chronological order.

Replay uses this log instead of the undo stack.

The board is cleared before playback begins, and recorded actions are applied sequentially using `setTimeout()`.

Editing controls are disabled during playback.

### 5. Local Storage

The application saves:

- Current board state
- Undo history
- Redo history
- Action history

This allows the artwork to remain available after refreshing the browser.

## 📸 Screenshots

Add your application screenshots here:

- Main Pixel Art Studio
- Artwork created using different colors
- Undo and Redo functionality
- Time-Lapse Replay

## ❓ Technical Questions

### Question 1: When dragging across five cells, what data is pushed to undoStack? How do you prevent overwriting the original color?

One action object is pushed into `undoStack` for the entire continuous stroke.

It contains an array of changes. Each change stores:

- `index`: Position of the cell.
- `before`: Original color.
- `after`: Newly selected color.

A `Set` named `visitedCells` ensures that each cell is recorded only once during a stroke. Therefore, revisiting a cell does not overwrite its original color.

### Question 2: Does Replay use undoStack or a separate log? What happens when speed changes or Clear Board is clicked during replay?

Replay uses a separate `actionLog` because the undo and redo stacks change whenever the user performs Undo or Redo.

The replay feature copies the action log and applies its recorded changes sequentially.

The speed is selected before playback starts. The speed selector is disabled during playback to maintain consistent timing.

The Clear Board button is also disabled during replay, preventing changes to the artwork while playback is active.

## 🚀 Running the Project

1. Download or clone the repository.
2. Open the project folder.
3. Open `index.html` in your browser.
4. Start creating pixel art!

## 👩‍💻 Author

Created as part of ScriptWars 2026.