const learningPath = {
    // Niveau 1 - Découverte du langage
    level1: {
        title: "Découverte du langage",
        description: "Apprenez les bases de la syntaxe et des concepts fondamentaux.",
        speed: 1,
        words: [
            // Variables et affichage
            ["let", "const", "var", "=", "+", "-", "*", "/"],
            ["console.log", "print", "System.out.println"],
            
            // Structures de contrôle basiques
            ["if", "else", "{", "}", "(", ")"],
            ["for", "while", "do"],
            
            // Types de base
            ["number", "string", "boolean", "array", "object"]
        ],
        nextLevel: "level2"
    },
    
    // Niveau 2 - Structures de contrôle
    level2: {
        title: "Structures de contrôle",
        description: "Maîtrisez les boucles et les conditions.",
        speed: 1.5,
        words: [
            // Conditions avancées
            ["===", "!==", ">", "<", ">=", "<=", "&&", "||", "!"],
            ["switch", "case", "default", ":", "break"],
            
            // Boucles
            ["for", "while", "do-while", "break", "continue"],
            ["for...in", "for...of", "forEach"],
            
            // Opérateurs
            ["++", "--", "+=", "-=", "*=", "/=", "%="]
        ],
        nextLevel: "level3"
    },
    
    // Niveau 3 - Fonctions et portée
    level3: {
        title: "Fonctions et portée",
        description: "Apprenez à créer et utiliser des fonctions.",
        speed: 2,
        words: [
            // Déclaration de fonctions
            ["function", "()", "=>", "return", "arguments"],
            ["function", "()", "{", "}", "return"],
            
            // Portée et fermetures
            ["let", "const", "var", "global", "local", "scope", "closure"],
            
            // Fonctions fléchées
            ["()", "=>", "{}", "return", "this"]
        ],
        nextLevel: "level4"
    },
    
    // Niveau 4 - Tableaux et objets
    level4: {
        title: "Structures de données",
        description: "Manipulez les tableaux et les objets.",
        speed: 2.5,
        words: [
            // Tableaux
            ["[]", ".length", ".push()", ".pop()", ".shift()", ".unshift()"],
            [".map()", ".filter()", ".reduce()", ".find()", ".some()", ".every()"],
            
            // Objets
            ["{}", "key", "value", ":", ","],
            ["Object.keys()", "Object.values()", "Object.entries()"],
            
            // Désctructuration
            ["const", "{", "}", "=", "[", "]"]
        ],
        nextLevel: "level5"
    },
    
    // Niveau 5 - Programmation orientée objet
    level5: {
        title: "Programmation Orientée Objet",
        description: "Découvrez les classes et l'héritage.",
        speed: 3,
        words: [
            // Classes
            ["class", "constructor()", "new", "this", "extends", "super()"],
            ["get", "set", "static", "private", "public", "#"],
            
            // Héritage
            ["extends", "super()", "override", "instanceof"],
            
            // Modules
            ["import", "export", "default", "from", "as"]
        ],
        nextLevel: "level6"
    },
    
    // Niveau 6 - Gestion des erreurs
    level6: {
        title: "Gestion des erreurs",
        description: "Apprenez à gérer les erreurs de manière élégante.",
        speed: 3.5,
        words: [
            // Try/Catch
            ["try", "catch", "(e)", "throw", "Error"],
            ["finally", "new Error()", "Error.message", "Error.stack"],
            
            // Promesses
            ["Promise", ".then()", ".catch()", ".finally()"],
            ["async", "await", "try", "catch"],
            
            // Debugging
            ["debugger", "console.error()", "console.warn()", "console.trace()"]
        ],
        nextLevel: "level7"
    },
    
    // Niveau 7 - Fonctions avancées
    level7: {
        title: "Fonctions avancées",
        description: "Approfondissez votre compréhension des fonctions.",
        speed: 4,
        words: [
            // Fonctions d'ordre supérieur
            ["function", "=>", "callback", "return function"],
            [".map()", ".filter()", ".reduce()", ".sort()", ".forEach()"],
            
            // Récursivité
            ["function", "if", "return", "base case", "recursive case"],
            
            // Fonctions pures
            ["pure function", "side effect", "immutability", "const"]
        ],
        nextLevel: "level8"
    },
    
    // Niveau 8 - Manipulation du DOM
    level8: {
        title: "Manipulation du DOM",
        description: "Interagissez avec la page web.",
        speed: 4.5,
        words: [
            // Sélection d'éléments
            ["document.querySelector()", "document.getElementById()"],
            ["document.querySelectorAll()", "document.getElementsByClassName()"],
            
            // Manipulation du DOM
            [".innerHTML", ".textContent", ".value", ".setAttribute()"],
            [".addEventListener()", "click", "submit", "keydown", "keyup"],
            
            // Création d'éléments
            ["document.createElement()", ".appendChild()", ".removeChild()"],
            [".classList.add()", ".classList.remove()", ".classList.toggle()"]
        ],
        nextLevel: "level9"
    },
    
    // Niveau 9 - Asynchrone avancé
    level9: {
        title: "Programmation asynchrone",
        description: "Maîtrisez les opérations asynchrones.",
        speed: 5,
        words: [
            // Promesses avancées
            ["Promise.all()", "Promise.race()", "Promise.any()"],
            ["async/await", "try/catch", "throw new Error()"],
            
            // Fetch API
            ["fetch()", ".then()", ".json()", "response", "Request", "Headers"],
            ["GET", "POST", "PUT", "DELETE", "PATCH"],
            
            // Web Workers
            ["Worker", "postMessage()", "onmessage", "importScripts()"]
        ],
        nextLevel: "level10"
    },
    
    // Niveau 10 - Projet final
    level10: {
        title: "Projet final",
        description: "Mettez en pratique tout ce que vous avez appris !",
        speed: 6,
        words: [
            // Tous les concepts mélangés
            ["function", "class", "async/await", "try/catch", "fetch"],
            ["const", "let", "var", "if", "for", "while", "switch"],
            ["map", "filter", "reduce", "find", "some", "every"],
            ["Promise", ".then()", ".catch()", "new Error()"],
            ["document", "querySelector", "addEventListener", "innerHTML"]
        ],
        nextLevel: null  // Fin du jeu
    }
};

// Fonction pour obtenir les mots d'un niveau spécifique
function getLevelWords(level) {
    if (!learningPath[level]) return [];
    return learningPath[level].words.flat();
}

// Fonction pour obtenir les informations d'un niveau
function getLevelInfo(level) {
    return learningPath[level] || null;
}

// Fonction pour obtenir le niveau suivant
function getNextLevel(currentLevel) {
    return learningPath[currentLevel]?.nextLevel || null;
}

export { getLevelWords, getLevelInfo, getNextLevel };
