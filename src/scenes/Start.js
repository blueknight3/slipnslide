import { Bullet } from '../gameobjects/bullet.js';
import { Enemy } from '../gameobjects/enemy.js';
import { Boss } from '../gameobjects/boss.js';

export class Start extends Phaser.Scene {

    constructor() {
        super('Start');
    }

    preload() {
        this.load.image('background', 'assets/gb.png');
        this.load.spritesheet('character', 'assets/theguy.png', { frameWidth: 320, frameHeight: 320 });
        
        this.load.image('projectile', 'assets/lasar.png'); //this probably needs to be changed, it can be much simpler
        this.load.json('spawns', 'data/spawns.json');
 
        // enemy sprites
        this.load.image('barnacle', 'assets/barnacle.png');
        this.load.image('bee', 'assets/bee.png');
        this.load.image('block', 'assets/block.png');
        this.load.image('blue_fish', 'assets/blue_fish.png');
        this.load.image('blue_worm', 'assets/blue_worm.png');
        this.load.image('mean_block', 'assets/enemy.png');
        this.load.image('fly', 'assets/fly.png');
        this.load.image('frog', 'assets/frog.png');
        this.load.image('ladybug', 'assets/ladybug.png');
        this.load.image('mouse', 'assets/mouse.png');
        this.load.image('saw', 'assets/saw.png');
        this.load.image('slime_block', 'assets/slime_block.png');
        this.load.image('slime_fire', 'assets/slime_fire.png');
        this.load.image('snail', 'assets/spike_slime.png');
        this.load.image('yellow_fish', 'assets/yellow_fish.png');
        this.load.image('yellow_worm', 'assets/yellow_worm.png');
        this.N = 4;
        this.load.image("landscape", "assets/plchldrtilesheet.png");
        for (var i = 0; i < this.N; ++i)
            this.load.tilemapTiledJSON('tilemap'+i, 'assets/tilemap' + i  + '.tmj');

        this.M = 2;
        for (var i = 0; i < this.M; ++i)
            this.load.tilemapTiledJSON('objectmap'+i, 'assets/objectmap' + i  + '.tmj');

        this.load.image("dot", "assets/dot.png");

       
        this.load.image("coin", "assets/coin.png");

        // from: https://opengameart.org/content/dungeon-crawl-32x32-tiles (CC-0 licensed)
        this.load.image("heal", "assets/hp.png");
        this.load.image("speed", "assets/speed.png");
        this.load.image("shield", "assets/shield.png");
        this.load.image("attackspeed", "assets/attack_speed.png");

        // particles
        this.load.image("fire1", "assets/fire1.png");
        this.load.image("fire2", "assets/fire2.png");
        this.load.image("star1", "assets/star1.png");
        this.load.image("star2", "assets/star2.png");
        this.load.image("star3", "assets/star3.png");
        this.load.image("star4", "assets/star4.png");


        // sound effects
        
        this.load.audio("bg", "assets/11_19_26 jam (Wow!).m4a");


    }

    makeTilemap(x,y,which)
    {
        const tileSize = which === 2 ? 16 : 32;
        const sides = which === 2 ? 60 : 30;
        const spacing = which === 2 ? 1 : 2;
        if (this.tilemaps[x+"_" + y]) return;
        this.tilemaps[x+"_" + y] = true;
        x = x*sides*tileSize;
        y = y*sides*tileSize;
        const background = this.add.tilemap('tilemap'+which, tileSize, tileSize, sides, sides);
       
        const tileset = background.addTilesetImage("landscape", "landscape", tileSize, tileSize, 0, spacing);
        var bg = background.createLayer("background", tileset, x, y);
        bg.setDepth(0);
        var layer = background.createLayer("obstacles", tileset, x, y);
        layer.setCollisionBetween(1,1767);
        layer.setDepth(2);
        this.physics.add.collider(layer, this.player);
        var paths = background.createLayer("paths", tileset, x, y);
        paths.setDepth(1);
        this.paths.add(paths);
        paths.setCollisionBetween(1,1767);
        let deco = background.createLayer("decoration", tileset, x, y);
        deco.setDepth(3);

        let objects = background.getObjectLayer("Collectibles");
        if (!objects)
        {
            const objectMapIndex = which % this.M;
            const objmap = this.add.tilemap('objectmap'+objectMapIndex, 32, 32, 30, 30);
            objects = objmap.getObjectLayer("Collectibles");
        }
        if (objects)
        {
            for (var obj of objects.objects)
            {
                if (obj.properties)
                {
                    const valueProperty = obj.properties.find(property => property.name === "value");
                    const powerupProperty = obj.properties.find(property => property.name === "powerup");
                    if (valueProperty && valueProperty.value)
                    {
                        let coin = this.physics.add.staticSprite(x+obj.x +16, y+obj.y-16, "coin");
                        coin.value = Math.min(valueProperty.value, 100);
                        coin.setDepth(8);
                        coin.setScale(1 + coin.value/100);
                        if (coin.value > 25)
                        coin.tint = 0xffbbbb;
                        if (coin.value > 50)
                        coin.tint = 0xff5555;
                        if (coin.value > 90)
                        coin.tint = 0xff0000;
                        this.coins.add(coin);
                    }
                    if (powerupProperty)
                    {
                        const powerup = this.physics.add.staticSprite(x + obj.x + 16, y + obj.y - 16, powerupProperty.value);
                        powerup.powerup_type = powerupProperty.value;
                        powerup.setDepth(8);
                        powerup.setScale(2);
                        this.powerups.add(powerup);
                    }
                }
            }
        }
    }

    create() {
        //placeholder sound
        if (!this.sound.patched)
        {
            const realPlay = this.sound.play.bind(this.sound);
            this.sound.play = (key, config) => this.cache.audio.exists(key) ? realPlay(key, config) : false;
            this.sound.patched = true;
        }





        //makes player animated
        
        if (!this.anims.exists('walk'))
        {
            this.anims.create({
                key: 'walk',
                frames: [
                { key: 'character', frame: 0 },
                { key: 'character', frame: 1 },
                { key: 'character', frame: 0 },
                { key: 'character', frame: 2 }
                ],
                frameRate: 8,
                repeat: -1
            });
        }
        this.player = this.add.sprite(720, 320, 'character', 0);
        this.player.setScale(0.5, 0.5);
        this.player.setDepth(6);
        this.physics.add.existing(this.player);
        this.player.body.setSize(30, 30);
        this.enemy_group = this.add.group("enemies");
        this.coins = this.add.group("coins");
        this.powerups = this.add.group("powerups");
        this.wave = 1;
        this.wave_label = this.add.text(640, 100, "", { fontSize: '64px', fill: '#FF0000', align: "center" }).setScrollFactor(0);
        this.wave_label.setOrigin(0.5, 0.5);
        this.wave_label.setDepth(10);
        this.description_label = this.add.text(640, 180, "", { fontSize: '32px', fill: '#FF0000', align: "center" }).setScrollFactor(0);
        this.description_label.setOrigin(0.5, 0.5);
        this.description_label.setDepth(10);
        this.sound.play("bg", {loop: true});
        this.tilemaps = {};
        this.paths = this.add.group("paths");
/*
        for (let i = 0; i< 3; i++)
        {
            for (let j = 0; j < 3; ++j)
            {
                this.makeTilemap(i, j);
            }
        }
   */    
        this.level = 1;
        this.makeTilemap(0, 0, 2);
        this.spawnPoints = [];
        this.makeEnemies(this.level);
       // this.spawnBoss();
        this.player.score = 0;
        this.player.hp = 100;
        this.player.level = 1;
        this.player.speed = 300;
        this.player.bonus_speed = 0;
        this.player.bonus_speed_stacks = 0;
        this.player.bullet_speed = 350;
        this.player.last_attack = 0;
        this.player.shield = 0;
        this.player.shield_stacks = 0;
        this.player.attack_speed = 1000;
        this.player.attack_speed_bonus = 1;
        this.player.damage = 1;
        this.score_label = this.add.text(0, 0, 'Points: ' + this.player.score, { fontSize: '32px', fill: '#000000' }).setScrollFactor(0);
        this.score_label.setDepth(10);
        
        this.last_time = 0;
        this.player_bullets = this.add.group("player_bullets");
        this.enemy_bullets = this.add.group("enemy_bullets");

        this.up = this.input.keyboard.addKey("W", false, true);
        this.down = this.input.keyboard.addKey("S", false, true);
        this.left = this.input.keyboard.addKey("A", false, true);
        this.right = this.input.keyboard.addKey("D", false, true);

        this.cameras.main.setDeadzone(800, 400);

        
    }

    /*
    newWave()
    {
        const spawns = this.cache.json.get("spawns");
        let idx = Math.floor(Math.random()*spawns.length);
        const spawn = spawns[idx];
        this.wave_label.text = "BEWARE the " + spawn.name;
        this.description_label.text = spawn.description;
        this.time.delayedCall(5000, () => { this.wave_label.text = "";
                                            this.description_label.text = ""; });
        const n = spawn.count*(Math.log(this.wave)*this.wave+1)
        for (let i = 0; i < n; ++i)
        {
            const dist = 1000 + i*200 + Math.random()*500; 
            const angle = i * 120/spawn.count  + Math.random()*40 - 80;
            idx = Math.floor(Math.random()*spawn.target.length);
            const target = spawn.target[idx];
            const e = new Enemy(this, dist, 0, spawn.sprite, angle, spawn.speed, spawn.attack_rate, spawn.bullet_speed, spawn.damage, this.getTarget(target), this.time.now);
            e.setScale(0.2);
            Phaser.Math.RotateAround(e, this.player.x, this.player.y, Phaser.Math.DegToRad(angle));
            this.enemy_group.add(e);
            this.physics.add.existing(e);
            
        }

        this.time.delayedCall(30000, () => {    this.makeEnemies(level+1);
                                             this.wave++;});
    }
    */
    makeEnemies(count)
    {
        const spawns = this.cache.json.get("spawns");
        const spawn = spawns[Math.floor(Math.random()*spawns.length)];
        const enemyCount = count * spawn.count;

        for (let i = 0; i < enemyCount; ++i)
        {
            const min = 20;
            const max = 700;
            let x, y;
            do
            {
                x = Math.floor(Math.random() * (max - min + 1)) + min;
                y = Math.floor(Math.random() * (max - min + 1)) + min;
            } while (this.spawnPoints.some(([px, py]) => px === x && py === y));
            this.spawnPoints.push([x, y]);
            const e = new Enemy(this, x, y, spawn.sprite, spawn.attack_rate, spawn.bullet_speed, spawn.damage);
            e.spawnPoint = [x, y];
            e.setScale(0.5);
            this.enemy_group.add(e);
        }

    }


    spawnBoss()
    {
        const e = new Boss(this, 1350, 480, "mean_block", 120, 400, 600, 20, this.time.now);
        e.setDepth(9);
        this.wave_label.text = e.name;
        this.description_label.text = "Good Luck! You will need it.";
        this.time.delayedCall(5000, () => { this.wave_label.text = "";
                                            this.description_label.text = ""; });
        
        e.setScale(0.1);
        this.enemy_group.add(e);
        this.physics.add.existing(e);
        this.cameras.main.shake(1500, 0.005);
        this.tweens.add({targets: e, scale: 1.2, duration: 1500});
    }


    getTarget(name)
    {
        if (name == "player")
        {
            return this.player;
        }
        if (name == "random")
        {
            return {x: this.player.x + Math.random()*this.game.canvas.width, y: this.player.y + Math.random()*this.game.canvas.height - this.game.canvas.height/2};
        }
        if (name == "center")
        {
            return {x: this.player.x + this.game.canvas.width/4, y: this.player.y};
        }
    }

    update(time) {
        let dt = (time - this.last_time)/1000;
        this.last_time = time;
        let attack = false;
        let move = new Phaser.Math.Vector2(0,0);
        if (this.up.isDown) move.y -= 1; 
        if (this.down.isDown) move.y += 1;
        if (this.left.isDown) move.x -= 1;
        if (this.right.isDown) move.x += 1;
        let factor = 1;
        let speed = this.player.speed + this.player.bonus_speed;
        this.player_moving = move.length() > 0;
        if (move.length() > 0)
        {
            move.normalize();
            this.player.body.velocity.x = move.x*speed*factor;
            this.player.body.velocity.y = move.y*speed*factor;
            this.player.anims.play('walk', true);   
        }
        else
        {
            this.player.body.velocity.x = 0;
            this.player.body.velocity.y = 0;
            this.player.anims.stop();
            this.player.setFrame(0);
        }
        
        if (!this.player_moving && this.player.last_attack + this.player.attack_speed*this.player.attack_speed_bonus < time)
        {
            this.player.last_attack = time;

            for (let i = 0; i < 4; i++)
            {
                let bullet = new Bullet(this, this.player.x, this.player.y, i*90, this.player.bullet_speed);
                this.player_bullets.add(bullet);
            }
        }       

        
        this.physics.world.overlap(this.player_bullets, this.enemy_group, (b,e) => { 
                                if (e.takeDamage(this.player.damage)) { 
                                    e.body.enable = false;
                                    if (this.onEnemyDestroy(e))
                                    {
                                        this.scene.stop("Start");
                                        this.scene.start('YouWin');
                                    } 
                                } 
                                b.destroy(true); 
                            });
        this.physics.world.overlap(this.player, this.enemy_bullets, (p,b) => { this.playerTakeDamage(b); b.destroy(true);});
        this.physics.world.overlap(this.player, this.enemy_group, (p,e) => { 
                                if (e.invulnerable) return;
                                this.playerTakeDamage({ damage: 10 });
                                e.invulnerable = true;
                                this.time.delayedCall(1000, () => { if (e.active) e.invulnerable = false; });
                            });
        this.physics.world.overlap(this.player, this.coins, (p,c) => { 
               c.body.enable = false;
               this.tweens.add({
                  targets: c, 
                  scale: 0.2, 
                  duration: 300, 
                  onComplete: () => {
                        c.destroy(true);}
                }); 
                p.score += c.value; 
                this.checkLevelUp();});
        this.physics.world.overlap(this.player, this.powerups, (p,pu) => { 
                    pu.body.enable = false;
                    this.tweens.add({
                        targets: pu, 
                        scale: 0.2, 
                        duration: 300, 
                        onComplete: () => {
                                pu.destroy(true);}
                    });
                    this.applyPowerup(pu.powerup_type);});
        let percentage = Math.round(100*(this.player.score - this.threshold(this.player.level-1))/(this.threshold(this.player.level) - this.threshold(this.player.level-1)));
        let text = "XP: " + this.player.score + " Level: " + this.player.level + " (" + percentage + "%) HP: " + this.player.hp;
        if (this.player.shield)
        {
            text += " (Shield: " + this.player.shield + ")";
        }
        this.score_label.text = text;

        if (this.enemy_group.getChildren().length === 0)
        {
            if (this.level === 5){
                this.scene.start('endLevel');
                return;
            }
            this.level++;
            this.player.attack_speed *= 0.85;
            this.makeEnemies(this.level);
            
        }
    }

    applyPowerup(type)
    {
        if (type == "heal")
        {
            this.player.hp = Math.min(this.player.hp + 10, 100);
        }
        if (type == "speed")
        {
            this.player.bonus_speed = 100;
            // extend duration
            this.player.bonus_speed_stacks++;
            this.time.delayedCall(10000, () => { 
                            this.player.bonus_speed_stacks--;
                            if (this.player.bonus_speed_stacks == 0)
                                 this.player.bonus_speed = 0;
                            });
        }
        if (type == "shield")
        {
            // extend duration + stack amount
            this.player.shield += 50;
            this.player.shield_stacks++;
            this.time.delayedCall(15000, () => {
                             this.player.shield_stacks--;
                             if (this.player.shield_stacks == 0)
                                 this.player.shield = 0;
                            });
        }
        if (type == "attackspeed")
        {
            // stack intensity
            this.player.attack_speed_bonus *= 0.25;
            this.time.delayedCall(5000, () => {this.player.attack_speed_bonus *= 4;});
        }

    }

    playerTakeDamage(bullet)
    {
        let damage = bullet.damage;
        if (this.player.shield > 0)
        {
            this.player.shield -= damage;
            damage = 0;
            if (this.player.shield < 0)
            {
                damage = -this.player.shield;
                this.player.shield = 0;
            }
        }
        if (damage == 0) return;
        this.player.hp -= damage; 
        this.onPlayerDamage(this.player, damage);
        
        this.checkEndGame();
    }

    checkEndGame()
    {
        if (this.player.hp <= 0)
        {
            this.scene.stop("Start");
            this.scene.start('GameOver');
        }
    }

    threshold(level)
    {
        let n = level;
        // sum of first n squares
        // level 2 at 1^2*10 = 10
        // level 3 at (1^2 + 2^2)*10 = 50
        // level 4 at (1^2 + 2^2 + 3^2)*10 = 140
        // etc. (delta between two levels is level*level*10)
        return (n*(n+1)*(2*n+1)/6)*10;
    }


    checkLevelUp()
    {
        let n = this.player.level
        if (this.player.score >= this.threshold(this.player.level))
        {
            this.player.level++;
            this.onPlayerLevelUp(this.player, this.player.level);
            this.player.attack_speed *= 0.85;
            this.player.speed += 15;
            this.player.bullet_speed += 20;
            this.player.damage = Math.ceil(this.player.level/10);
        }
    }


    onPlayerDamage(player, damage)
    {
        // you can change this completely
        player.tint = 0xff0000;
        this.time.delayedCall(500, () => { player.tint = 0xffffff; }); 

        const hurtSounds = ['hurt1', 'hurt2', 'hurt3'];
        const randomHurt = hurtSounds[Phaser.Math.Between(0, hurtSounds.length - 1)];
        this.sound.play(randomHurt, { volume: 0.5 });
        

        const dmgText = this.add.text(player.x, player.y - 40, `-${damage}`, {
        fontSize: '24px',
        fill: '#ff0000',
        fontStyle: 'bold'
        }).setDepth(10);
        dmgText.setOrigin(0.5, 0.5);
        this.tweens.add({
            targets: dmgText,
            y: player.y - 100,
            alpha: 0,
            duration: 800,
            ease: 'Cubic.easeOut',
            onComplete: () => dmgText.destroy()}
            );

        const p = this.add.particles(player.x, player.y, "star2",{
            speed: { min: -80, max: 80 }, lifespan: 250, quantity: 6, scale: { start: 0.1, end: 0 }, gravityY: 200 });
            this.time.delayedCall(500, () => { p.destroy(true); });
        p.setDepth(5);
        this.cameras.main.shake(200, 0.01); 
    }

    onEnemyDestroy(enemy)
    {
        const boom = ["explosion1", "explosion2", "explosion3"][Math.floor(Math.random()*3)];
		this.sound.play(boom, { volume: 0.6 });
		const burstSprite = this.add.sprite(enemy.x, enemy.y, 'fire2');
		burstSprite.setDepth(8);
		burstSprite.setScale(0.1);
		burstSprite.alpha = 1;
		this.tweens.add({
			targets: burstSprite,
			scaleX: 0.6,
			scaleY: 0.6,
			alpha: 0,
			duration: 350,
			ease: 'Sine.easeOut',
			onComplete: () => burstSprite.destroy()
		});

		this.tweens.add({
			targets: enemy,
			angle: enemy.angle + 360,
			scaleX: 0,
			scaleY: 0,
			alpha: 0,
			duration: 300,
			ease: 'Back.easeIn',
			onComplete: () => {
				if (enemy.dot) enemy.dot.destroy(true);
                if (enemy.spawnPoint)
                    this.spawnPoints = this.spawnPoints.filter(([x, y]) => x !== enemy.spawnPoint[0] || y !== enemy.spawnPoint[1]);
				enemy.destroy(true);
			}
		});
        if (enemy.isboss) return true;
        return false;
    }

    onPlayerLevelUp(player, level)
    {
        let particles = this.add.particles(this.player.x, this.player.y, 'star3',{
            scale: {start: 0.1, end: 0.05, random: false},
            angle: {min:0, max:180},
            x: {min: 0, max: 10},
            y: 0,
            gravityY: 0,
            speed: 100,
            color: [0xcaebee, 0xff0000]
        }); 
        particles.setDepth(25);
       // this.particles.start();
        this.time.delayedCall(300, () => particles.destroy(true));
        const levelUpSounds = ['level_up_male', 'level_up_female', ''];
        const randomSound = Phaser.Utils.Array.GetRandom(levelUpSounds);
        if (randomSound)
            this.sound.play(randomSound);
        const lvlText = this.add.text(player.x, player.y - 40, `Level ${level}!`, {
        fontSize: '28px',
        color: '#ffd700',
        stroke: '#000000',
        strokeThickness: 4
        }).setDepth(20);
        this.tweens.add({
            targets: lvlText,
            y: lvlText.y - 36,
            alpha: 0,
            duration: 900,
            onComplete: () => lvlText.destroy()
        });
    }
    
}
