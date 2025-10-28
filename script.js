// متغيرات عامة
let currentUser = null;
let currentGame = null;
let gameState = {
    players: [],
    currentPlayerIndex: 0,
    cups: [0, 0], // كمية الماء في كل كأس (باللتر)
    gameStarted: false,
    gameEnded: false
};

// عناصر DOM
const pages = {
    login: document.getElementById('loginPage'),
    main: document.getElementById('mainPage'),
    createGame: document.getElementById('createGamePage'),
    servers: document.getElementById('serversPage'),
    game: document.getElementById('gamePage')
};

// تهيئة التطبيق
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
});

function initializeApp() {
    // التحقق من وجود مستخدم مسجل
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = savedUser;
        showPage('main');
        updateUserDisplay();
    } else {
        showPage('login');
    }
}

function setupEventListeners() {
    // تسجيل الدخول
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    
    // القائمة الرئيسية
    document.getElementById('createGameBtn').addEventListener('click', () => showPage('createGame'));
    document.getElementById('serversBtn').addEventListener('click', () => {
        showPage('servers');
        loadAvailableGames();
    });
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
    
    // إنشاء لعبة
    document.getElementById('createGameSubmitBtn').addEventListener('click', handleCreateGame);
    document.getElementById('backToMainBtn').addEventListener('click', () => showPage('main'));
    document.getElementById('copyCodeBtn').addEventListener('click', copyGameCode);
    document.getElementById('startGameBtn').addEventListener('click', startGame);
    
    // الخوادم
    document.getElementById('joinGameBtn').addEventListener('click', handleJoinGame);
    document.getElementById('backToMainFromServersBtn').addEventListener('click', () => showPage('main'));
    
    // اللعبة
    document.getElementById('rollDiceBtn').addEventListener('click', rollDice);
    document.getElementById('playAgainBtn').addEventListener('click', playAgain);
    document.getElementById('backToMenuBtn').addEventListener('click', () => showPage('main'));
}

// إدارة الصفحات
function showPage(pageName) {
    Object.values(pages).forEach(page => page.classList.remove('active'));
    pages[pageName].classList.add('active');
}

// تسجيل الدخول
function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    
    if (username) {
        currentUser = username;
        localStorage.setItem('currentUser', username);
        showPage('main');
        updateUserDisplay();
    }
}

function updateUserDisplay() {
    document.getElementById('currentUser').textContent = currentUser;
}

function handleLogout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showPage('login');
    document.getElementById('username').value = '';
}

// إنشاء لعبة جديدة
function handleCreateGame() {
    const gameName = document.getElementById('gameName').value.trim();
    
    if (!gameName) {
        alert('يرجى إدخال اسم اللعبة');
        return;
    }
    
    // توليد كود عشوائي
    const gameCode = generateGameCode();
    
    // إنشاء اللعبة
    currentGame = {
        id: gameCode,
        name: gameName,
        host: currentUser,
        players: [currentUser],
        status: 'waiting', // waiting, playing, finished
        createdAt: new Date().toISOString()
    };
    
    // حفظ اللعبة في localStorage
    saveGame(currentGame);
    
    // عرض كود اللعبة
    document.getElementById('gameCodeDisplay').textContent = gameCode;
    document.getElementById('gameCreated').classList.remove('hidden');
    document.getElementById('create-game-form').classList.add('hidden');
    
    // تحديث قائمة اللاعبين
    updatePlayersList();
    
    // محاكاة انضمام لاعبين (للتجربة)
    setTimeout(() => {
        if (currentGame.players.length === 1) {
            simulatePlayerJoin();
        }
    }, 3000);
}

function generateGameCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

function saveGame(game) {
    const games = getGames();
    games[game.id] = game;
    localStorage.setItem('games', JSON.stringify(games));
}

function getGames() {
    const games = localStorage.getItem('games');
    return games ? JSON.parse(games) : {};
}

function updatePlayersList() {
    const playersList = document.getElementById('playersList');
    playersList.innerHTML = '';
    
    currentGame.players.forEach((player, index) => {
        const playerItem = document.createElement('div');
        playerItem.className = 'player-item';
        playerItem.textContent = `${index + 1}. ${player}`;
        playersList.appendChild(playerItem);
    });
    
    // إظهار زر بدء اللعبة إذا كان هناك لاعبين
    if (currentGame.players.length >= 2) {
        document.getElementById('startGameBtn').classList.remove('hidden');
    }
}

function simulatePlayerJoin() {
    if (currentGame && currentGame.players.length === 1) {
        currentGame.players.push('اللاعب الثاني');
        saveGame(currentGame);
        updatePlayersList();
    }
}

function copyGameCode() {
    const gameCode = document.getElementById('gameCodeDisplay').textContent;
    navigator.clipboard.writeText(gameCode).then(() => {
        alert('تم نسخ الكود بنجاح!');
    });
}

function startGame() {
    if (currentGame.players.length < 2) {
        alert('يجب أن يكون هناك لاعبين على الأقل لبدء اللعبة');
        return;
    }
    
    // تحديث حالة اللعبة
    currentGame.status = 'playing';
    saveGame(currentGame);
    
    // تهيئة حالة اللعبة
    gameState = {
        players: [...currentGame.players],
        currentPlayerIndex: 0,
        cups: [0, 0],
        gameStarted: true,
        gameEnded: false
    };
    
    // الانتقال لصفحة اللعبة
    showPage('game');
    initializeGame();
}

// الخوادم والانضمام للألعاب
function loadAvailableGames() {
    const games = getGames();
    const availableGames = document.getElementById('availableGames');
    availableGames.innerHTML = '';
    
    Object.values(games).forEach(game => {
        if (game.status === 'waiting' && game.players.length < 2) {
            const gameItem = document.createElement('div');
            gameItem.className = 'game-item';
            gameItem.innerHTML = `
                <h3>${game.name}</h3>
                <p>المضيف: ${game.host}</p>
                <p>اللاعبين: ${game.players.length}/2</p>
                <p>الكود: ${game.id}</p>
                <button class="btn btn-primary" onclick="joinGameByCode('${game.id}')">انضم</button>
            `;
            availableGames.appendChild(gameItem);
        }
    });
}

function handleJoinGame() {
    const gameCode = document.getElementById('joinGameCode').value.trim().toUpperCase();
    
    if (!gameCode) {
        alert('يرجى إدخال كود اللعبة');
        return;
    }
    
    joinGameByCode(gameCode);
}

function joinGameByCode(gameCode) {
    const games = getGames();
    const game = games[gameCode];
    
    if (!game) {
        alert('كود اللعبة غير صحيح');
        return;
    }
    
    if (game.status !== 'waiting') {
        alert('هذه اللعبة غير متاحة للانضمام');
        return;
    }
    
    if (game.players.length >= 2) {
        alert('هذه اللعبة ممتلئة');
        return;
    }
    
    if (game.players.includes(currentUser)) {
        alert('أنت بالفعل في هذه اللعبة');
        return;
    }
    
    // الانضمام للعبة
    game.players.push(currentUser);
    saveGame(game);
    currentGame = game;
    
    // الانتقال لصفحة اللعبة
    showPage('game');
    initializeGame();
}

// تهيئة اللعبة
function initializeGame() {
    if (!currentGame) return;
    
    // عرض معلومات اللعبة
    document.getElementById('gameNameDisplay').textContent = currentGame.name;
    
    // تهيئة أسماء اللاعبين
    document.getElementById('player1Name').textContent = gameState.players[0] || 'اللاعب 1';
    document.getElementById('player2Name').textContent = gameState.players[1] || 'اللاعب 2';
    
    // إخفاء لوحة اللعبة وإظهار العد التنازلي
    document.getElementById('gameBoard').classList.add('hidden');
    document.getElementById('countdown').classList.remove('hidden');
    
    // بدء العد التنازلي
    startCountdown();
}

function startCountdown() {
    let count = 10;
    const countdownElement = document.getElementById('countdownNumber');
    
    const countdownInterval = setInterval(() => {
        countdownElement.textContent = count;
        count--;
        
        if (count < 0) {
            clearInterval(countdownInterval);
            document.getElementById('countdown').classList.add('hidden');
            document.getElementById('gameBoard').classList.remove('hidden');
            startGamePlay();
        }
    }, 1000);
}

function startGamePlay() {
    updateGameDisplay();
    updatePlayerTurn();
}

function updateGameDisplay() {
    // تحديث مستوى الماء في الكؤوس
    const water1 = document.getElementById('water1');
    const water2 = document.getElementById('water2');
    const cupLabel1 = document.querySelector('#player1 .cup-label');
    const cupLabel2 = document.querySelector('#player2 .cup-label');
    
    const waterLevel1 = (gameState.cups[0] / 30) * 100;
    const waterLevel2 = (gameState.cups[1] / 30) * 100;
    
    water1.style.height = `${waterLevel1}%`;
    water2.style.height = `${waterLevel2}%`;
    
    cupLabel1.textContent = `${30 - gameState.cups[0]} لتر`;
    cupLabel2.textContent = `${30 - gameState.cups[1]} لتر`;
    
    // تحديث حالة اللاعبين
    document.getElementById('player1Status').textContent = 
        gameState.currentPlayerIndex === 0 ? 'دورك الآن!' : 'في انتظار الدور';
    document.getElementById('player2Status').textContent = 
        gameState.currentPlayerIndex === 1 ? 'دورك الآن!' : 'في انتظار الدور';
    
    // إضافة تأثير للاعب النشط
    document.getElementById('player1').classList.toggle('active', gameState.currentPlayerIndex === 0);
    document.getElementById('player2').classList.toggle('active', gameState.currentPlayerIndex === 1);
}

function updatePlayerTurn() {
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    document.getElementById('currentPlayerTurn').textContent = `دور: ${currentPlayer}`;
    document.getElementById('gameStatus').textContent = `دور ${currentPlayer}`;
}

// رمي الحجر
function rollDice() {
    if (gameState.gameEnded) return;
    
    const diceBtn = document.getElementById('rollDiceBtn');
    diceBtn.disabled = true;
    
    // تأثير رمي الحجر
    const dice = document.getElementById('dice');
    dice.style.animation = 'none';
    setTimeout(() => {
        dice.style.animation = 'pulse 0.5s ease-in-out';
    }, 10);
    
    // توليد رقم عشوائي
    const roll = Math.floor(Math.random() * 6) + 1;
    
    setTimeout(() => {
        // عرض النتيجة
        const diceFace = document.getElementById('diceFace');
        diceFace.textContent = getDiceEmoji(roll);
        
        // تطبيق النتيجة
        applyDiceResult(roll);
        
        diceBtn.disabled = false;
    }, 1000);
}

function getDiceEmoji(number) {
    const emojis = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
    return emojis[number - 1];
}

function applyDiceResult(roll) {
    const currentPlayer = gameState.currentPlayerIndex;
    const currentCup = gameState.cups[currentPlayer];
    
    // إضافة الماء للكأس
    const newAmount = Math.min(currentCup + roll, 30);
    gameState.cups[currentPlayer] = newAmount;
    
    // تحديث العرض
    updateGameDisplay();
    
    // التحقق من الفوز
    if (newAmount >= 30) {
        endGame(currentPlayer);
        return;
    }
    
    // إذا كان الرقم 6، يحصل على دور إضافي
    if (roll === 6) {
        document.getElementById('gameStatus').textContent = 
            `${gameState.players[currentPlayer]} حصل على 6! دور إضافي!`;
        setTimeout(() => {
            updatePlayerTurn();
        }, 2000);
    } else {
        // الانتقال للاعب التالي
        gameState.currentPlayerIndex = (gameState.currentPlayerIndex + 1) % 2;
        setTimeout(() => {
            updatePlayerTurn();
        }, 2000);
    }
}

function endGame(winnerIndex) {
    gameState.gameEnded = true;
    const winner = gameState.players[winnerIndex];
    
    // إخفاء لوحة اللعبة وإظهار النتيجة
    document.getElementById('gameBoard').classList.add('hidden');
    document.getElementById('gameResult').classList.remove('hidden');
    
    // عرض النتيجة
    document.getElementById('winnerText').textContent = '🎉 مبروك!';
    document.getElementById('winnerMessage').textContent = `${winner} فاز باللعبة!`;
    
    // إضافة تأثير الفوز
    document.getElementById(`player${winnerIndex + 1}`).classList.add('winner');
    
    // تحديث حالة اللعبة
    if (currentGame) {
        currentGame.status = 'finished';
        saveGame(currentGame);
    }
}

function playAgain() {
    // إعادة تعيين حالة اللعبة
    gameState = {
        players: [...currentGame.players],
        currentPlayerIndex: 0,
        cups: [0, 0],
        gameStarted: true,
        gameEnded: false
    };
    
    // إخفاء النتيجة وإظهار العد التنازلي
    document.getElementById('gameResult').classList.add('hidden');
    document.getElementById('countdown').classList.remove('hidden');
    
    // إزالة تأثير الفوز
    document.getElementById('player1').classList.remove('winner');
    document.getElementById('player2').classList.remove('winner');
    
    // بدء العد التنازلي مرة أخرى
    startCountdown();
}

// وظائف مساعدة
function showNotification(message, type = 'info') {
    // إنشاء إشعار بسيط
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#48bb78' : type === 'error' ? '#f56565' : '#4299e1'};
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 1000;
        font-family: 'Cairo', sans-serif;
        font-weight: 600;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// تحديث دوري للألعاب المتاحة (محاكاة)
setInterval(() => {
    if (pages.servers.classList.contains('active')) {
        loadAvailableGames();
    }
}, 5000);
