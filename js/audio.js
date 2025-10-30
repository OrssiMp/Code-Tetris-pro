// Gestionnaire audio pour le jeu
class AudioManager {
    constructor() {
        this.sounds = {};
        this.muted = false;
        this.volume = parseFloat(localStorage.getItem("gameVolume") || "0.7");
        this.lastPlayed = {};
        this.minInterval = { 
            type: 45, 
            error: 80, 
            success: 120, 
            combo: 300, 
            fail: 400, 
            level: 500,
            click: 100,
            hover: 50,
            quit: 200
        };
        
        this.init();
    }

    // Initialise tous les sons du jeu
    async init() {
        try {
            // Sons de base
            this.sounds = {
                // Sons de jeu
                type: this.createSound("https://assets.mixkit.co/sfx/preview/mixkit-quick-positive-alert-955.mp3"),
                error: this.createSound("https://assets.mixkit.co/sfx/preview/mixkit-negative-tone-interface-tap-2569.mp3"),
                success: this.createSound("https://assets.mixkit.co/sfx/preview/mixkit-game-level-completed-2059.mp3"),
                combo: this.createSound("https://assets.mixkit.co/sfx/preview/mixkit-game-magic-coin-collect-1939.mp3"),
                fail: this.createSound("https://assets.mixkit.co/sfx/preview/mixkit-player-losing-or-failing-2042.mp3"),
                level: this.createSound("https://assets.mixkit.co/sfx/preview/mixkit-melodic-win-sound-2019.mp3"),
                
                // Sons d'interface
                click: this.createSound("https://assets.mixkit.co/sfx/preview/mixkit-select-click-1109.mp3"),
                hover: this.createSound("https://assets.mixkit.co/sfx/preview/mixkit-modern-click-box-check-1120.mp3"),
                
                // Sons de niveau
                levelUp: this.createSound("https://assets.mixkit.co/sfx/preview/mixkit-unlock-game-notification-253.mp3"),
                levelComplete: this.createSound("https://assets.mixkit.co/sfx/preview/mixkit-winning-chimes-2015.mp3"),
                
                // Sons de jeu spéciaux
                quit: this.createSound("https://assets.mixkit.co/sfx/preview/mixkit-arcade-game-explosion-2759.mp3"),
                gameOver: this.createSound("https://assets.mixkit.co/sfx/preview/mixkit-retro-arcade-lose-2027.mp3"),
                victory: this.createSound("https://assets.mixkit.co/sfx/preview/mixkit-unlock-game-notification-253.mp3"),
                
                // Sons de progression
                powerUp: this.createSound("https://assets.mixkit.co/sfx/preview/mixkit-achievement-bell-600.mp3"),
                unlock: this.createSound("https://assets.mixkit.co/sfx/preview/mixkit-unlock-game-notification-253.mp3")
            };
            
            // Initialiser le volume
            this.setVolume(this.volume);
            
            // Précharger les sons
            await this.preloadSounds();
            
            console.log('AudioManager initialisé avec succès');
        } catch (error) {
            console.error('Erreur lors de l\'initialisation d\'AudioManager:', error);
        }
    }
    
    // Crée un élément audio
    createSound(src) {
        const audio = new Audio(src);
        audio.volume = this.volume;
        audio.preload = 'auto';
        return audio;
    }
    
    // Préchage des sons pour éviter les délais
    async preloadSounds() {
        const promises = Object.values(this.sounds).map(sound => {
            return new Promise((resolve) => {
                sound.addEventListener('canplaythrough', () => resolve(), { once: true });
                // Forcer le chargement
                if (sound.readyState === 0) { // 0 = HAVE_NOTHING
                    sound.load();
                }
            });
        });
        
        try {
            await Promise.race([
                Promise.all(promises),
                new Promise((_, reject) => setTimeout(() => reject(new Error('Délai de chargement des sons dépassé')), 5000))
            ]);
        } catch (error) {
            console.warn('Certains sons n\'ont pas pu être préchargés:', error);
        }
    }
    
    // Joue un son
    play(name, volume = null) {
        if (this.muted || !this.sounds[name]) return;
        
        const now = Date.now();
        const last = this.lastPlayed[name] || 0;
        const min = this.minInterval[name] || 60;
        
        // Éviter les déclenchements trop rapprochés
        if (now - last < min) return;
        
        const sound = this.sounds[name];
        
        // Si un volume spécifique est fourni, l'utiliser temporairement
        if (volume !== null) {
            const originalVolume = sound.volume;
            sound.volume = volume;
            
            // Réinitialiser le volume après la lecture
            sound.addEventListener('ended', function resetVolume() {
                sound.volume = originalVolume;
                sound.removeEventListener('ended', resetVolume);
            }, { once: true });
        }
        
        try {
            sound.currentTime = 0;
            sound.play().catch(e => console.warn(`Impossible de jouer le son ${name}:`, e));
            this.lastPlayed[name] = now;
        } catch (e) {
            console.error(`Erreur lors de la lecture du son ${name}:`, e);
        }
    }
    
    // Définit le volume global
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        localStorage.setItem("gameVolume", this.volume);
        
        // Mettre à jour le volume de tous les sons
        Object.values(this.sounds).forEach(sound => {
            sound.volume = this.volume;
        });
    }
    
    // Active/désactive le son
    toggleMute() {
        this.muted = !this.muted;
        localStorage.setItem("gameMuted", this.muted);
        return this.muted;
    }
    
    // Joue un son de clic
    playClick() {
        this.play('click');
    }
    
    // Joue un son de survol
    playHover() {
        this.play('hover', this.volume * 0.6); // Volume plus bas pour le survol
    }
    
    // Joue un son de victoire
    playVictory() {
        this.play('victory');
    }
    
    // Joue un son de défaite
    playGameOver() {
        this.play('gameOver');
    }
    
    // Joue un son de niveau réussi
    playLevelComplete() {
        this.play('levelComplete');
    }
    
    // Joue un son de sortie
    playQuit() {
        this.play('quit', this.volume * 0.8);
    }
}

// Exporter une instance unique d'AudioManager
const audioManager = new AudioManager();
export default audioManager;
