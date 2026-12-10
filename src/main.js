import { Start } from './scenes/Start.js';
import { GameOver } from './scenes/GameOver.js';
import { EndLevel } from './scenes/endLevel.js';

const config = {
    type: Phaser.AUTO,
    title: 'Overlord Rising',
    description: '',
    parent: 'game-container',
    width: 960,
    height: 960,
    backgroundColor: '#000000',
    pixelArt: true,
    physics: {default: "arcade"},
    scene: [
        Start, GameOver, EndLevel
    ],
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
}

new Phaser.Game(config);
            
