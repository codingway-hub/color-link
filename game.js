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
