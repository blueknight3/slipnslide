export class EndLevel extends Phaser.Scene {
    constructor() {
        super('endLevel');
    }

    create() {
        this.add.text(480, 430, 'it is over', {
            fontSize: '64px',
            color: '#ffffff'
        }).setOrigin(0.5);

        this.add.text(480, 520, 'you win, but did you really?', {
            fontSize: '32px',
            color: '#ffffff'
        }).setOrigin(0.5);
    }
}
