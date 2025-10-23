// Hayvan verileri
const animals = [
    { id: 'cat', name: 'Kedi', image: 'assets/animal-cat.png', color: '#FF9800' },
    { id: 'dog', name: 'Köpek', image: 'assets/animal-dog.png', color: '#FFEB3B' },
    { id: 'rabbit', name: 'Tavşan', image: 'assets/animal-rabbit.png', color: '#E91E63' },
    { id: 'duck', name: 'Ördek', image: 'assets/animal-duck.png', color: '#2196F3' }
];

// Oyun durumu
let gameState = {
    board: [],
    solution: [],
    selectedAnimal: null,
    selectedCell: null,
    moves: 0,
    hints: 3
};

// 4x4 Sudoku bulmacası oluştur
function generateSudoku() {
    // Basit 4x4 sudoku çözümü
    const solution = [
        [0, 1, 2, 3],
        [2, 3, 0, 1],
        [1, 0, 3, 2],
        [3, 2, 1, 0]
    ];

    // Çözümü karıştır
    shuffleArray(solution);

    // Bazı hücreleri boş bırak (zorluk seviyesi)
    const board = solution.map(row => [...row]);
    const emptyCells = 8; // 4x4 = 16 hücreden 8'ini boş bırak

    for (let i = 0; i < emptyCells; i++) {
        let row, col;
        do {
            row = Math.floor(Math.random() * 4);
            col = Math.floor(Math.random() * 4);
        } while (board[row][col] === -1);
        board[row][col] = -1; // -1 boş hücreyi gösterir
    }

    return { board, solution };
}

// Array'i karıştır
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Oyun tahtasını oluştur
function initializeGame() {
    const { board, solution } = generateSudoku();
    gameState.board = board;
    gameState.solution = solution;
    gameState.selectedAnimal = null;
    gameState.selectedCell = null;
    gameState.moves = 0;
    gameState.hints = 3;

    renderBoard();
    renderAnimalsSelector();
    clearFeedback();
}

// Tahtayı ekrana çiz
function renderBoard() {
    const gameBoard = document.getElementById('gameBoard');
    gameBoard.innerHTML = '';

    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = row;
            cell.dataset.col = col;

            const value = gameState.board[row][col];

            if (value === -1) {
                cell.classList.add('empty');
                cell.innerHTML = '';
            } else {
                const animal = animals[value];
                cell.innerHTML = `<img src="${animal.image}" alt="${animal.name}">`;
            }

            cell.addEventListener('click', () => selectCell(row, col, cell));
            gameBoard.appendChild(cell);
        }
    }
}

// Hayvan seçim düğmelerini oluştur
function renderAnimalsSelector() {
    const selector = document.getElementById('animalsSelector');
    selector.innerHTML = '';

    animals.forEach((animal, index) => {
        const btn = document.createElement('button');
        btn.className = 'animal-btn';
        btn.innerHTML = `<img src="${animal.image}" alt="${animal.name}">`;
        btn.addEventListener('click', () => selectAnimal(index));
        selector.appendChild(btn);
    });
}

// Hayvan seç
function selectAnimal(index) {
    gameState.selectedAnimal = index;

    // Seçim görselini güncelle
    document.querySelectorAll('.animal-btn').forEach((btn, i) => {
        if (i === index) {
            btn.style.transform = 'scale(1.15)';
            btn.style.boxShadow = '0 0 20px rgba(102, 126, 234, 0.6)';
        } else {
            btn.style.transform = 'scale(1)';
            btn.style.boxShadow = '';
        }
    });

    // Eğer hücre seçiliyse, hayvanı yerleştir
    if (gameState.selectedCell) {
        placeAnimal();
    }
}

// Hücre seç
function selectCell(row, col, cellElement) {
    // Dolu hücrelere tıklamayı engelle
    if (gameState.board[row][col] !== -1) {
        showFeedback('Bu hücre zaten dolu! 🚫', 'error');
        return;
    }

    gameState.selectedCell = { row, col, element: cellElement };

    // Seçim görselini güncelle
    document.querySelectorAll('.cell').forEach(cell => {
        cell.classList.remove('selected');
    });
    cellElement.classList.add('selected');

    // Eğer hayvan seçiliyse, hayvanı yerleştir
    if (gameState.selectedAnimal !== null) {
        placeAnimal();
    }
}

// Hayvanı tahtaya yerleştir
function placeAnimal() {
    if (!gameState.selectedCell || gameState.selectedAnimal === null) {
        return;
    }

    const { row, col, element } = gameState.selectedCell;
    const animalIndex = gameState.selectedAnimal;

    // Hayvanı yerleştir
    gameState.board[row][col] = animalIndex;
    const animal = animals[animalIndex];
    element.innerHTML = `<img src="${animal.image}" alt="${animal.name}">`;
    element.classList.remove('empty');

    gameState.moves++;

    // Doğru mu kontrol et
    if (animalIndex === gameState.solution[row][col]) {
        element.classList.add('correct');
        playSound('correct');
        showFeedback('✨ Doğru! Harika! ✨', 'success');

        // Oyun tamamlandı mı kontrol et
        if (isGameComplete()) {
            setTimeout(() => {
                showFeedback('🎉 Tebrikler! Oyunu tamamladın! 🎉', 'success');
                playSound('complete');
            }, 500);
        }
    } else {
        element.classList.add('incorrect');
        playSound('incorrect');
        showFeedback('❌ Yanlış! Tekrar dene! ❌', 'error');

        // Hücreyi boş bırak
        setTimeout(() => {
            gameState.board[row][col] = -1;
            element.innerHTML = '';
            element.classList.add('empty');
            element.classList.remove('incorrect');
        }, 500);
    }

    // Seçimi sıfırla
    gameState.selectedCell = null;
    gameState.selectedAnimal = null;
    document.querySelectorAll('.animal-btn').forEach(btn => {
        btn.style.transform = 'scale(1)';
        btn.style.boxShadow = '';
    });
}

// Oyun tamamlandı mı kontrol et
function isGameComplete() {
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
            if (gameState.board[row][col] === -1) {
                return false;
            }
        }
    }
    return true;
}

// İpucu ver
function giveHint() {
    if (gameState.hints <= 0) {
        showFeedback('💡 İpucu kalmadı! 💡', 'error');
        return;
    }

    // Boş bir hücre bul
    let emptyCells = [];
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
            if (gameState.board[row][col] === -1) {
                emptyCells.push({ row, col });
            }
        }
    }

    if (emptyCells.length === 0) {
        showFeedback('Boş hücre yok! 🎉', 'info');
        return;
    }

    // Rastgele boş hücre seç
    const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    const { row, col } = randomCell;

    // Doğru hayvanı yerleştir
    const correctAnimal = gameState.solution[row][col];
    gameState.board[row][col] = correctAnimal;

    const animal = animals[correctAnimal];
    const cellElement = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    cellElement.innerHTML = `<img src="${animal.image}" alt="${animal.name}">`;
    cellElement.classList.remove('empty');
    cellElement.classList.add('correct');

    gameState.hints--;
    showFeedback(`💡 İpucu kullanıldı! (${gameState.hints} kaldı)`, 'info');

    // Oyun tamamlandı mı kontrol et
    if (isGameComplete()) {
        setTimeout(() => {
            showFeedback('🎉 Tebrikler! Oyunu tamamladın! 🎉', 'success');
            playSound('complete');
        }, 500);
    }
}

// Geri bildirim göster
function showFeedback(message, type) {
    const feedback = document.getElementById('feedback');
    feedback.textContent = message;
    feedback.className = `feedback ${type}`;
}

// Geri bildirimi temizle
function clearFeedback() {
    const feedback = document.getElementById('feedback');
    feedback.textContent = '';
    feedback.className = 'feedback';
}

// Ses çal (basit)
function playSound(type) {
    // Web Audio API kullanarak basit sesler oluştur
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();

    if (type === 'correct') {
        // Başarılı ses: yükselen ton
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.connect(gain);
        gain.connect(audioContext.destination);

        osc.frequency.setValueAtTime(400, audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(800, audioContext.currentTime + 0.2);
        gain.gain.setValueAtTime(0.3, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);

        osc.start(audioContext.currentTime);
        osc.stop(audioContext.currentTime + 0.2);
    } else if (type === 'incorrect') {
        // Hata ses: düşen ton
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.connect(gain);
        gain.connect(audioContext.destination);

        osc.frequency.setValueAtTime(300, audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.2);
        gain.gain.setValueAtTime(0.3, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);

        osc.start(audioContext.currentTime);
        osc.stop(audioContext.currentTime + 0.2);
    } else if (type === 'complete') {
        // Tamamlanma ses: sevinç melodi
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C, E, G, C (bir oktav üstü)
        notes.forEach((freq, index) => {
            const osc = audioContext.createOscillator();
            const gain = audioContext.createGain();
            osc.connect(gain);
            gain.connect(audioContext.destination);

            const startTime = audioContext.currentTime + index * 0.1;
            osc.frequency.setValueAtTime(freq, startTime);
            gain.gain.setValueAtTime(0.2, startTime);
            gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.15);

            osc.start(startTime);
            osc.stop(startTime + 0.15);
        });
    }
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Yeni oyun butonu
    document.getElementById('newGameBtn').addEventListener('click', () => {
        initializeGame();
        showFeedback('🎮 Yeni oyun başladı! 🎮', 'info');
    });

    // İpucu butonu
    document.getElementById('hintBtn').addEventListener('click', () => {
        giveHint();
    });

    // İlk oyunu başlat
    initializeGame();
});

