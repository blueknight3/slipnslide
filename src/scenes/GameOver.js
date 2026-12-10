// "Every great game begins with a single scene. Let's make this one unforgettable!"
export class GameOver extends Phaser.Scene {
    constructor() {
        super('GameOver');
    }

    preload() {
        this.load.image('background', 'assets/gb.png');
        
    }

    create() {
        const centerX = this.cameras.main.centerX;
        const centerY = this.cameras.main.centerY;
        this.background = this.add.sprite(centerX, centerY, 'background');
        this.add.text(centerX, centerY - 90, 'GAME OVER MAN.', {
            fontSize: '96px',
            fill: '#FFF',
            align: 'center'
        }).setOrigin(0.5);
        this.add.text(centerX, centerY + 20, 'GAME OVER', {
            fontSize: '64px',
            fill: '#FFF',
            align: 'center'
        }).setOrigin(0.5);
        this.add.text(centerX, centerY + 120, 'Press R to restart', {
            fontSize: '32px',
            fill: '#FFF',
            align: 'center'
        }).setOrigin(0.5);

        this.input.keyboard.once('keydown-R', () => this.scene.start('Start'));
    }

}
