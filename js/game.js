// game.js - Module principal du jeu

// Importer les modules nécessaires
import audioManager from './audio.js';
import { getLevelWords, getLevelInfo, getNextLevel } from './levels.js';

// Classe principale du jeu
class CodeTetrisGame {
  constructor(elements, audioManager) {
    // Références aux éléments du DOM
    this.elements = elements;
    this.audioManager = audioManager;
    
    // État du jeu
    this.state = {
      gameRunning: false,
      activeWords: [],
      wordQueue: [],
      totalTyped: 0,
      correctTyped: 0,
      maxCombo: 0,
      score: 0,
      lives: 3,
      level: 1,
      combo: 0,
      fallSpeed: 1,
      spawnInterval: 2000,
      currentLanguage: 'javascript',
      difficulty: 'normal',
      stats: {
        totalKeystrokes: 0,
        correctKeystrokes: 0,
        wordsCompleted: 0,
        wordsFailed: 0,
        timePlayed: 0,
        levelsCompleted: 0,
        maxLevelReached: 1
      }
    };
    
    // Références aux éléments du DOM
    this.gameContainer = elements.game;
    this.input = elements.input;
    this.scoreEl = elements.score;
    this.livesEl = elements.lives;
    this.levelEl = elements.level;
    this.comboEl = elements.combo;
    
    // Initialisation
    this.init();
  }
  
  // Initialiser le jeu
  init() {
    // Configurer les écouteurs d'événements
    this.setupEventListeners();
    
    // Charger les paramètres sauvegardés
    this.loadSettings();
    
    // Mettre à jour l'interface utilisateur
    this.updateUI();
    
    // Démarrer la boucle de jeu
    this.gameLoop();
  }
  
  // Configurer les écouteurs d'événements
  setupEventListeners() {
    // Boutons du menu
    this.elements.startBtn?.addEventListener('click', () => this.startGame());
    this.elements.retryBtn?.addEventListener('click', () => this.retryGame());
    this.elements.nextLevelBtn?.addEventListener('click', () => this.startNextLevel());
    this.elements.quitBtn?.addEventListener('click', () => this.quitToMenu());
    this.elements.backToMenuBtn?.addEventListener('click', () => this.quitToMenu());
    this.elements.mainMenuBtn?.addEventListener('click', () => this.quitToMenu());
    this.elements.continueBtn?.addEventListener('click', () => this.hideLevelUpOverlay());
    
    // Gestion de la saisie
    this.input?.addEventListener('input', (e) => this.handleInput(e));
    
    // Gestion des touches du clavier
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.state.gameRunning) {
        e.preventDefault();
        if (confirm('Voulez-vous vraiment quitter la partie en cours ?')) {
          this.quitToMenu();
        }
      }
    });
    
    // Gestion du redimensionnement de la fenêtre
    window.addEventListener('resize', () => this.handleResize());
  }
  
  // Charger les paramètres sauvegardés
  loadSettings() {
    const savedVolume = localStorage.getItem('gameVolume');
    const savedMuted = localStorage.getItem('gameMuted');
    const savedLanguage = localStorage.getItem('gameLanguage');
    
    if (savedVolume !== null) {
      this.audioManager.setVolume(parseFloat(savedVolume));
    }
    
    if (savedMuted === 'true') {
      this.audioManager.toggleMute();
    }
    
    if (savedLanguage) {
      this.state.currentLanguage = savedLanguage;
      this.gameContainer.className = `lang-${savedLanguage}`;
    }
  }
  
  // Mettre à jour l'interface utilisateur
  updateUI() {
    if (this.scoreEl) this.scoreEl.textContent = this.state.score;
    if (this.livesEl) this.livesEl.textContent = this.state.lives;
    if (this.levelEl) this.levelEl.textContent = this.state.level;
    if (this.comboEl) this.comboEl.textContent = this.state.combo;
  }
  
  // Démarrer une nouvelle partie
  startGame() {
    // Réinitialiser l'état du jeu
    this.resetGameState();
    
    // Cacher les écrans de menu et de fin de partie
    if (this.elements.menu) this.elements.menu.style.display = 'none';
    if (this.elements.gameOverScreen) this.elements.gameOverScreen.style.display = 'none';
    if (this.elements.victoryScreen) this.elements.victoryScreen.style.display = 'none';
    
    // Mettre à jour l'état du jeu
    this.state.gameRunning = true;
    
    // Donner le focus au champ de saisie
    if (this.input) this.input.focus();
    
    // Jouer le son de démarrage
    this.audioManager.play('start');
    
    // Démarrer la génération de mots
    this.scheduleNextWord();
  }
  
  // Réinitialiser l'état du jeu
  resetGameState() {
    this.state = {
      ...this.state,
      gameRunning: false,
      activeWords: [],
      wordQueue: [],
      score: 0,
      lives: 3,
      combo: 0,
      totalTyped: 0,
      correctTyped: 0,
      maxCombo: 0,
      stats: {
        ...this.state.stats,
        totalKeystrokes: 0,
        correctKeystrokes: 0,
        wordsCompleted: 0,
        wordsFailed: 0
      }
    };
    
    // Nettoyer le conteneur de jeu
    if (this.gameContainer) {
      this.gameContainer.innerHTML = '';
    }
    
    // Réinitialiser le champ de saisie
    if (this.input) {
      this.input.value = '';
    }
  }
  
  // Gérer la saisie de l'utilisateur
  handleInput(event) {
    if (!this.state.gameRunning) return;
    
    const input = event.target;
    const value = input.value.trim();
    
    // Mettre à jour les statistiques de frappe
    this.state.stats.totalKeystrokes++;
    
    // Vérifier si un mot correspond à la saisie
    let wordMatched = false;
    
    for (let i = 0; i < this.state.activeWords.length; i++) {
      const word = this.state.activeWords[i];
      
      if (word.text.startsWith(value)) {
        // Mettre en surbrillance la partie du mot déjà tapée
        word.element.classList.add('typing');
        wordMatched = true;
        
        // Si le mot est complètement tapé
        if (word.text === value) {
          this.handleWordCompleted(word, i);
          input.value = '';
          return;
        }
      } else {
        word.element.classList.remove('typing');
      }
    }
    
    // Si aucun mot ne correspond, réinitialiser le champ de saisie
    if (!wordMatched && value.length > 0) {
      input.value = '';
      this.audioManager.play('error');
      this.state.combo = 0;
      this.updateUI();
    }
  }
  
  // Gérer la complétion d'un mot
  handleWordCompleted(word, index) {
    // Mettre à jour le score et les statistiques
    this.state.score += 10 + (this.state.combo * 2);
    this.state.combo++;
    this.state.correctTyped += word.text.length;
    this.state.stats.correctKeystrokes += word.text.length;
    this.state.stats.wordsCompleted++;
    
    // Mettre à jour le combo maximum
    if (this.state.combo > this.state.maxCombo) {
      this.state.maxCombo = this.state.combo;
    }
    
    // Jouer le son de succès
    this.audioManager.play('success');
    
    // Si le combo est un multiple de 5, jouer un son spécial
    if (this.state.combo % 5 === 0) {
      this.audioManager.play('combo');
    }
    
    // Supprimer le mot du tableau des mots actifs
    this.state.activeWords.splice(index, 1);
    
    // Mettre à jour l'interface utilisateur
    this.updateUI();
    
    // Vérifier si le niveau est terminé
    this.checkLevelCompletion();
  }
  
  // Vérifier si le niveau est terminé
  checkLevelCompletion() {
    // Logique pour vérifier si le niveau est terminé
    // À implémenter selon les règles du jeu
  }
  
  // Planifier l'apparition du prochain mot
  scheduleNextWord() {
    if (!this.state.gameRunning) return;
    
    // Calculer l'intervalle avant le prochain mot en fonction du niveau
    const interval = Math.max(500, this.state.spawnInterval - (this.state.level * 50));
    
    setTimeout(() => {
      if (this.state.gameRunning) {
        this.spawnNewWord();
        this.scheduleNextWord();
      }
    }, interval);
  }
  
  // Faire apparaître un nouveau mot
  spawnNewWord() {
    // Vérifier si le jeu est en cours
    if (!this.state.gameRunning) return;
    
    // Générer un nouveau mot aléatoire
    const word = this.generateRandomWord();
    
    // Créer un élément DOM pour le mot
    const wordElement = document.createElement('div');
    wordElement.className = 'word';
    wordElement.textContent = word;
    
    // Positionner le mot de manière aléatoire en haut de l'écran
    const maxLeft = window.innerWidth - 200; // Largeur maximale pour éviter le débordement
    const left = Math.max(20, Math.floor(Math.random() * maxLeft));
    
    wordElement.style.left = `${left}px`;
    wordElement.style.top = '20px';
    
    // Ajouter le mot au conteneur de jeu
    if (this.gameContainer) {
      this.gameContainer.appendChild(wordElement);
    }
    
    // Ajouter le mot à la liste des mots actifs
    this.state.activeWords.push({
      text: word,
      element: wordElement,
      speed: this.state.fallSpeed,
      y: 20
    });
  }
  
  // Générer un mot aléatoire
  generateRandomWord() {
    // Mots possibles pour le niveau actuel
    const words = [
      'function', 'return', 'const', 'let', 'var', 'if', 'else', 'for', 'while', 'do',
      'switch', 'case', 'break', 'continue', 'class', 'extends', 'import', 'export',
      'try', 'catch', 'finally', 'throw', 'new', 'this', 'super', 'typeof', 'instanceof',
      'true', 'false', 'null', 'undefined', 'NaN', 'Infinity', 'async', 'await', 'yield'
    ];
    
    // Retourner un mot aléatoire
    return words[Math.floor(Math.random() * words.length)];
  }
  
  // Gérer le redimensionnement de la fenêtre
  handleResize() {
    // Ajuster la position des mots actifs
    this.state.activeWords.forEach(word => {
      if (word.element) {
        const rect = word.element.getBoundingClientRect();
        const maxLeft = window.innerWidth - rect.width - 20;
        const left = Math.min(parseInt(word.element.style.left) || 0, maxLeft);
        word.element.style.left = `${Math.max(20, left)}px`;
      }
    });
  }
  
  // Démarrer le niveau suivant
  startNextLevel() {
    this.state.level++;
    this.state.stats.levelsCompleted++;
    this.state.stats.maxLevelReached = Math.max(this.state.stats.maxLevelReached, this.state.level);
    
    // Augmenter la difficulté
    this.state.fallSpeed += 0.2;
    this.state.spawnInterval = Math.max(500, this.state.spawnInterval - 100);
    
    // Mettre à jour l'interface utilisateur
    this.updateUI();
    
    // Cacher l'écran de victoire
    if (this.elements.victoryScreen) {
      this.elements.victoryScreen.style.display = 'none';
    }
    
    // Redonner le focus au champ de saisie
    if (this.input) this.input.focus();
    
    // Reprendre le jeu
    this.state.gameRunning = true;
    this.audioManager.play('level');
  }
  
  // Afficher l'écran de niveau supérieur
  showLevelUpOverlay() {
    if (this.elements.levelUpOverlay) {
      this.elements.levelUpOverlay.style.display = 'flex';
      this.audioManager.play('level');
    }
  }
  
  // Masquer l'écran de niveau supérieur
  hideLevelUpOverlay() {
    if (this.elements.levelUpOverlay) {
      this.elements.levelUpOverlay.style.display = 'none';
      this.startNextLevel();
    }
  }
  
  // Recommencer la partie
  retryGame() {
    this.resetGameState();
    this.startGame();
  }
  
  // Quitter vers le menu principal
  quitToMenu() {
    // Arrêter le jeu
    this.state.gameRunning = false;
    
    // Afficher le menu principal
    if (this.elements.menu) {
      this.elements.menu.style.display = 'flex';
    }
    
    // Cacher les autres écrans
    if (this.elements.gameOverScreen) this.elements.gameOverScreen.style.display = 'none';
    if (this.elements.victoryScreen) this.elements.victoryScreen.style.display = 'none';
    if (this.elements.levelUpOverlay) this.elements.levelUpOverlay.style.display = 'none';
    
    // Jouer le son de retour au menu
    this.audioManager.play('menu');
  }
  
  // Afficher l'écran de fin de partie
  showGameOver() {
    this.state.gameRunning = false;
    
    // Afficher l'écran de fin de partie
    if (this.elements.gameOverScreen) {
      this.elements.gameOverScreen.style.display = 'flex';
    }
    
    // Jouer le son de fin de partie
    this.audioManager.play('gameOver');
  }
  
  // Afficher l'écran de victoire
  showVictory() {
    this.state.gameRunning = false;
    
    // Afficher l'écran de victoire
    if (this.elements.victoryScreen) {
      this.elements.victoryScreen.style.display = 'flex';
    }
    
    // Jouer le son de victoire
    this.audioManager.play('victory');
  }
  
  // Boucle principale du jeu
  gameLoop() {
    if (this.state.gameRunning) {
      // Mettre à jour la position des mots
      this.updateWords();
      
      // Mettre à jour les statistiques de temps de jeu
      this.state.stats.timePlayed += 16; // Environ 60 FPS
    }
    
    // Continuer la boucle
    requestAnimationFrame(() => this.gameLoop());
  }
  
  // Mettre à jour la position des mots
  updateWords() {
    const wordsToRemove = [];
    
    // Parcourir tous les mots actifs
    for (let i = 0; i < this.state.activeWords.length; i++) {
      const word = this.state.activeWords[i];
      
      if (!word.element) {
        wordsToRemove.push(i);
        continue;
      }
      
      // Mettre à jour la position verticale
      word.y += word.speed;
      word.element.style.top = `${word.y}px`;
      
      // Vérifier si le mot est sorti de l'écran
      const wordRect = word.element.getBoundingClientRect();
      if (wordRect.bottom > window.innerHeight) {
        // Le mot est sorti de l'écran, le supprimer
        wordsToRemove.push(i);
        
        // Mettre à jour les statistiques
        this.state.lives--;
        this.state.combo = 0;
        this.state.stats.wordsFailed++;
        
        // Jouer le son d'erreur
        this.audioManager.play('error');
        
        // Vérifier si la partie est terminée
        if (this.state.lives <= 0) {
          this.showGameOver();
        }
        
        // Mettre à jour l'interface utilisateur
        this.updateUI();
      }
    }
    
    // Supprimer les mots qui sont sortis de l'écran
    for (let i = wordsToRemove.length - 1; i >= 0; i--) {
      const index = wordsToRemove[i];
      if (this.state.activeWords[index]?.element) {
        this.state.activeWords[index].element.remove();
      }
      this.state.activeWords.splice(index, 1);
    }
  }
}

// Fonction d'initialisation du jeu
function initGame() {
  // Récupérer les éléments du DOM
  const elements = {
    game: document.getElementById('game'),
    input: document.getElementById('input'),
    score: document.getElementById('score'),
    lives: document.getElementById('lives'),
    level: document.getElementById('level'),
    combo: document.getElementById('combo'),
    menu: document.getElementById('menu'),
    gameOverScreen: document.getElementById('gameOverScreen'),
    victoryScreen: document.getElementById('victoryScreen'),
    levelUpOverlay: document.getElementById('levelUpOverlay'),
    startBtn: document.getElementById('startBtn'),
    retryBtn: document.getElementById('retryBtn'),
    nextLevelBtn: document.getElementById('nextLevelBtn'),
    quitBtn: document.getElementById('quitBtn'),
    backToMenuBtn: document.getElementById('backToMenuBtn'),
    mainMenuBtn: document.getElementById('mainMenuBtn'),
    continueBtn: document.getElementById('continueBtn')
  };

  // Créer une instance du jeu
  const game = new CodeTetrisGame(elements, audioManager);
  
  // Retourner l'instance pour un accès externe si nécessaire
  return game;
}

// Initialiser automatiquement le jeu lorsque le DOM est chargé
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGame);
} else {
  // Le DOM est déjà chargé, initialiser immédiatement
  initGame();
}

// Exporter la fonction d'initialisation pour une utilisation externe
export { initGame };
