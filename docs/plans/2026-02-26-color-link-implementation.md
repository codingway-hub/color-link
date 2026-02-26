# 色彩连接游戏实现计划

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 创建一个基于网页的益智游戏，玩家通过点击连接相邻同色方块来消除它们，目标是清除所有方块完成关卡。

**Architecture:** 单页应用（SPA），使用 HTML5 Canvas 绘制游戏画面，Vanilla JS 处理游戏逻辑，localStorage 保存进度。响应式设计适配移动端。

**Tech Stack:** HTML5, CSS3, Vanilla JavaScript, GitHub Pages

---

## 初始化项目结构

### Task 1: 创建项目基础文件结构

**Files:**
- Create: `index.html`
- Create: `style.css`
- Create: `game.js`
- Create: `.gitignore`

**Step 1: 创建 index.html 文件**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>色彩连接</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div id="app">
        <header>
            <h1>色彩连接</h1>
            <div id="level-info">关卡: <span id="level">1</span></div>
            <div id="moves-info">步数: <span id="moves">10</span></div>
            <div id="blocks-info">消除: <span id="cleared">0</span>/<span id="total">36</span></div>
        </header>
        <div id="game-container">
            <canvas id="game-canvas"></canvas>
        </div>
        <div id="buttons">
            <button id="reset-btn">重置关卡</button>
            <button id="menu-btn">主菜单</button>
        </div>
        <div id="message"></div>
    </div>
    <script src="game.js"></script>
</body>
</html>
```

**Step 2: 创建 style.css 基础样式**

```css
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
}

#app {
    background: white;
    border-radius: 16px;
    padding: 24px;
    box-shadow: 0 10px 40px rgba(0,0,0,0.2);
    max-width: 90vw;
}

header {
    display: flex;
    justify-content: space-around;
    margin-bottom: 20px;
    font-size: 16px;
}

h1 {
    font-size: 24px;
    color: #333;
    margin-bottom: 16px;
    text-align: center;
}

#game-container {
    display: flex;
    justify-content: center;
    margin-bottom: 20px;
}

#game-canvas {
    border: 2px solid #ddd;
    border-radius: 8px;
}

#buttons {
    display: flex;
    justify-content: center;
    gap: 12px;
}

button {
    padding: 12px 24px;
    font-size: 16px;
    border: none;
    border-radius: 8px;
    background: #667eea;
    color: white;
    cursor: pointer;
    transition: background 0.3s;
}

button:hover {
    background: #5a67d8;
}

#message {
    margin-top: 16px;
    text-align: center;
    font-size: 18px;
    font-weight: bold;
    min-height: 24px;
}

#message.success {
    color: #48bb78;
}

#message.failure {
    color: #f56565;
}
```

**Step 3: 创建 game.js 基础结构**

```javascript
class ColorLinkGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.grid = [];
        this.gridSize = 6;
        this.blockSize = 50;
        this.colors = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6'];
        this.selectedBlocks = [];
        this.moves = 10;
        this.clearedBlocks = 0;
        this.totalBlocks = 36;
        this.level = 1;
        this.isGameOver = false;

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadLevel();
    }

    setupEventListeners() {
        document.getElementById('reset-btn').addEventListener('click', () => this.resetLevel());
        document.getElementById('menu-btn').addEventListener('click', () => this.showMenu());
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
    }

    loadLevel() {
        this.updateLevelSettings();
        this.generateGrid();
        this.updateUI();
        this.render();
        this.showMessage('');
    }

    updateLevelSettings() {
        this.level = this.getLevel();
        if (this.level <= 2) {
            this.colors = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6'];
            this.gridSize = 6;
        } else if (this.level <= 4) {
            this.colors = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'];
            this.gridSize = 7;
        } else {
            this.colors = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];
            this.gridSize = 8;
        }
    }

    generateGrid() {
        this.grid = [];
        for (let i = 0; i < this.gridSize; i++) {
            this.grid[i] = [];
            for (let j = 0; j < this.gridSize; j++) {
                this.grid[i][j] = this.getRandomColor();
            }
        }
        this.totalBlocks = this.gridSize * this.gridSize;
        this.moves = Math.max(10, Math.floor(this.totalBlocks * 0.8));
        this.clearedBlocks = 0;
        this.isGameOver = false;
        this.resizeCanvas();
    }

    getRandomColor() {
        return this.colors[Math.floor(Math.random() * this.colors.length)];
    }

    resizeCanvas() {
        const maxSize = Math.min(window.innerWidth - 80, 500);
        this.blockSize = Math.floor(maxSize / this.gridSize);
        this.canvas.width = this.blockSize * this.gridSize;
        this.canvas.height = this.blockSize * this.gridSize;
    }

    handleClick(e) {
        if (this.isGameOver) return;

        const rect = this.canvas.getBoundingClientRect();
        const x = Math.floor((e.clientX - rect.left) / this.blockSize);
        const y = Math.floor((e.clientY - rect.top) / this.blockSize);

        if (x < 0 || x >= this.gridSize || y < 0 || y >= this.gridSize) return;

        const color = this.grid[y][x];
        if (color === null) return;

        if (this.selectedBlocks.length === 0) {
            this.findConnectedBlocks(x, y, color);
            if (this.selectedBlocks.length > 1) {
                this.render();
            }
        } else {
            if (this.selectedBlocks.some(b => b.x === x && b.y === y)) {
                this.eliminateBlocks();
            } else {
                this.selectedBlocks = [];
                this.findConnectedBlocks(x, y, color);
                if (this.selectedBlocks.length > 1) {
                    this.render();
                }
            }
        }
    }

    findConnectedBlocks(x, y, color) {
        const visited = new Set();
        const queue = [{x, y}];

        while (queue.length > 0) {
            const current = queue.shift();
            const key = `${current.x},${current.y}`;

            if (visited.has(key)) continue;
            visited.add(key);

            if (this.grid[current.y][current.x] !== color) continue;

            this.selectedBlocks.push(current);

            const neighbors = [
                {x: current.x + 1, y: current.y},
                {x: current.x - 1, y: current.y},
                {x: current.x, y: current.y + 1},
                {x: current.x, y: current.y - 1}
            ];

            for (const neighbor of neighbors) {
                if (neighbor.x >= 0 && neighbor.x < this.gridSize &&
                    neighbor.y >= 0 && neighbor.y < this.gridSize) {
                    queue.push(neighbor);
                }
            }
        }
    }

    eliminateBlocks() {
        const count = this.selectedBlocks.length;
        for (const block of this.selectedBlocks) {
            this.grid[block.y][block.x] = null;
        }
        this.clearedBlocks += count;
        this.moves--;
        this.selectedBlocks = [];

        this.applyGravity();
        this.updateUI();
        this.render();

        if (this.checkWin()) {
            this.handleWin();
        } else if (this.checkLose()) {
            this.handleLose();
        }
    }

    applyGravity() {
        for (let x = 0; x < this.gridSize; x++) {
            let writeY = this.gridSize - 1;
            for (let readY = this.gridSize - 1; readY >= 0; readY--) {
                if (this.grid[readY][x] !== null) {
                    this.grid[writeY][x] = this.grid[readY][x];
                    if (writeY !== readY) {
                        this.grid[readY][x] = null;
                    }
                    writeY--;
                }
            }
        }
    }

    checkWin() {
        return this.clearedBlocks === this.totalBlocks;
    }

    checkLose() {
        return this.moves <= 0 && !this.checkWin();
    }

    handleWin() {
        this.isGameOver = true;
        this.showMessage('恭喜通关！', 'success');
        this.saveProgress();
        setTimeout(() => {
            if (confirm('恭喜通关！是否进入下一关？')) {
                this.nextLevel();
            }
        }, 1000);
    }

    handleLose() {
        this.isGameOver = true;
        this.showMessage('游戏结束，步数用完了！', 'failure');
        setTimeout(() => {
            if (confirm('游戏结束！是否重新开始？')) {
                this.resetLevel();
            }
        }, 1000);
    }

    updateUI() {
        document.getElementById('level').textContent = this.level;
        document.getElementById('moves').textContent = this.moves;
        document.getElementById('cleared').textContent = this.clearedBlocks;
        document.getElementById('total').textContent = this.totalBlocks;
    }

    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        for (let y = 0; y < this.gridSize; y++) {
            for (let x = 0; x < this.gridSize; x++) {
                const color = this.grid[y][x];
                if (color !== null) {
                    const isSelected = this.selectedBlocks.some(b => b.x === x && b.y === y);
                    this.drawBlock(x, y, color, isSelected);
                }
            }
        }
    }

    drawBlock(x, y, color, isSelected) {
        const padding = 2;
        this.ctx.fillStyle = color;
        this.ctx.fillRect(
            x * this.blockSize + padding,
            y * this.blockSize + padding,
            this.blockSize - padding * 2,
            this.blockSize - padding * 2
        );

        if (isSelected) {
            this.ctx.strokeStyle = '#fff';
            this.ctx.lineWidth = 3;
            this.ctx.strokeRect(
                x * this.blockSize + padding,
                y * this.blockSize + padding,
                this.blockSize - padding * 2,
                this.blockSize - padding * 2
            );
        }
    }

    showMessage(text, type = '') {
        const messageEl = document.getElementById('message');
        messageEl.textContent = text;
        messageEl.className = type;
    }

    resetLevel() {
        this.loadLevel();
    }

    nextLevel() {
        this.level++;
        this.saveLevel(this.level);
        this.loadLevel();
    }

    showMenu() {
        if (confirm('返回主菜单将放弃当前进度，确定吗？')) {
            window.location.reload();
        }
    }

    saveLevel(level) {
        localStorage.setItem('colorLinkLevel', level);
    }

    getLevel() {
        return parseInt(localStorage.getItem('colorLinkLevel')) || 1;
    }

    saveProgress() {
        // 可以添加更多进度保存逻辑
    }
}

// 启动游戏
document.addEventListener('DOMContentLoaded', () => {
    new ColorLinkGame();
});
```

**Step 4: 创建 .gitignore 文件**

```
.DS_Store
node_modules/
```

**Step 5: 提交基础文件**

```bash
git add index.html style.css game.js .gitignore
git commit -m "feat: initialize game project structure"
```

---

## 设置 GitHub Pages 部署

### Task 2: 初始化 Git 仓库

**Files:**
- Modify: (none - git commands)

**Step 1: 初始化 Git 仓库**

```bash
git init
```

**Step 2: 添加所有文件**

```bash
git add .
```

**Step 3: 创建初始提交**

```bash
git commit -m "feat: initial commit - color link game"
```

**Step 4: 提交完成**

（无输出验证，初始化完成）

---

### Task 3: 连接到 GitHub 并推送

**Files:**
- Modify: (none - remote setup)

**Step 1: 创建 GitHub 仓库**

在 GitHub 网站上创建新仓库，仓库名命名为 `color-link`

**Step 2: 添加远程仓库**

```bash
git remote add origin https://github.com/YOUR_USERNAME/color-link.git
```
将 `YOUR_USERNAME` 替换为你的 GitHub 用户名

**Step 3: 推送到 GitHub**

```bash
git branch -M main
git push -u origin main
```

**Step 4: 启用 GitHub Pages**

在 GitHub 仓库页面：
1. 进入 Settings > Pages
2. 在 Source 下选择 "Deploy from a branch"
3. 在 Branch 下选择 "main" 和 "/ (root)"
4. 点击 Save

**Step 5: 等待部署完成**

约1-2分钟后，访问 `https://YOUR_USERNAME.github.io/color-link/`

**Step 6: 提交完成**

（游戏已部署）

---

## 测试游戏

### Task 4: 本地测试游戏功能

**Files:**
- Modify: (no file changes - testing)

**Step 1: 在浏览器中打开游戏**

双击 `index.html` 或使用 `python -m http.server` 启动本地服务器

**Step 2: 测试基本游戏流程**

1. 点击同色方块检查选中效果
2. 再次点击确认消除
3. 检查方块下落是否正确
4. 检查步数和消除计数更新

**Step 3: 测试胜利条件**

清除所有方块，验证通关提示

**Step 4: 测试失败条件**

浪费步数直到用完，验证游戏结束提示

**Step 5: 测试关卡进度**

验证 localStorage 保存关卡进度

**Step 6: 测试重置和返回功能**

验证重置关卡和返回主菜单按钮

**Step 7: 测试完成**

（游戏功能验证通过）

---

### Task 5: 响应式测试

**Files:**
- Modify: (no file changes - testing)

**Step 1: 测试桌面浏览器**

在不同桌面浏览器中打开游戏

**Step 2: 测试移动端**

使用浏览器开发者工具模拟移动设备，或在实际手机上测试

**Step 3: 测试完成**

（响应式设计验证通过）

---

## 完成

游戏已完成并部署到 GitHub Pages，可以在线游玩！
