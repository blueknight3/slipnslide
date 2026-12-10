import {Bullet} from "./bullet.js";

export class Enemy extends Phaser.GameObjects.Sprite {
    constructor(scene, x, y, texture, attack_rate, bullet_speed, damage){
         super(scene, x, y, texture);
         scene.add.existing(this);
         scene.physics.add.existing(this);
         this.setDepth(3);
         this.scene = scene;
         this.attack_rate = attack_rate;
         this.bullet_speed = Math.min(bullet_speed*0.5, 500);
         this.damage = damage;
         this.hp = 5;
         this.last_attack = scene.time.now;
         this.dot = scene.add.sprite(0, 0, "dot");
         this.dot.setDepth(6);
         
         
    }

    preUpdate(time, delta)
    {
        const dx = this.scene.player.x - this.x;
        const dy = this.scene.player.y - this.y;
        const angle = Math.atan2(dy, dx);
        this.rotation = angle+Math.PI;

        if (this.last_attack + this.attack_rate <= time)
        {
            this.last_attack = time;
            let b = new Bullet(this.scene, this.x, this.y, Phaser.Math.RadToDeg(angle), this.bullet_speed, this.damage);
            b.tint = 0xff0000;
            this.scene.enemy_bullets.add(b);
        }
        let bounds = this.scene.cameras.main.worldView;
        let show_dot = false;
        this.dot.x = this.x;
        this.dot.y = this.y;
        if (this.x < bounds.left)
        {
            this.dot.x = bounds.left + 10;
            show_dot = true;
        }
        if (this.x > bounds.right)
        {
            this.dot.x = bounds.right - 10;
            show_dot = true;
        }
        if (this.y < bounds.top)
        {
            this.dot.y = bounds.top + 10;
            show_dot = true;
        }
        if (this.y > bounds.bottom)
        {
            this.dot.y = bounds.bottom - 10;
            show_dot = true;
        }
        this.dot.visible = show_dot;
    }

    takeDamage(amount)
    {
        this.hp -= amount;
        return this.hp <= 0;
    }
}
