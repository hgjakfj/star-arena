// 状态类型定义
class BuffType {
    static YONG_TAN_DIAO = "咏叹调";
    static XIE_ZOU = "协奏";
    static LING_TING = "聆听者";
    static SHANG_HAI_JIAN_MIAN = "伤害减免";
    static QIANG_XIAO_FAN_JI = "强效反击";
    static ZENG_FU = "增幅";
}

class DebuffType {
    static DIAN_CHU = "触电";
    static JUE_MING = "绝命对峙";
    static YI_SHANG = "易伤";
}

class StatusEffect {
    constructor(stype, duration) {
        this.stype = stype;
        this.duration = duration;
    }

    onTurnEnd(target) {
        this.duration -= 1;
    }
}

class Character {
    constructor(name, role, battleSystem) {
        this.name = name;
        this.role = role;
        this.maxHp = 10;
        this.hp = 10;
        this.energy = 0;
        this.maxEnergy = 2;
        this.shield = 0;
        this.buffs = {};
        this.debuffs = {};
        this.alive = true;
        this.log = [];
        this.lockedTarget = null;
        this.battleSystem = battleSystem;
        this.turnOrderMod = false;
        this.zengfuStacks = 0;
        
        this.initRoleProperties();
        
        Object.values(BuffType).forEach(type => this.buffs[type] = []);
        Object.values(DebuffType).forEach(type => this.debuffs[type] = []);
    }

    initRoleProperties() {
        if (this.role === "坦克") {
            this.maxHp = 15;
            this.hp = 15;
        } else if (this.role === "牧师") {
            this.maxEnergy = 3;
        } else if (this.role === "希儿") {
            this.maxEnergy = 3;
        } else if (this.role === "景元") {
            this.maxEnergy = 3;
        } else if (this.role === "知更鸟") {
            this.maxEnergy = 5;
        }
    }

    takeDamage(damage, source = null, ignoreShield = false) {
        let actual = damage;
        
        if (this.debuffs[DebuffType.YI_SHANG].length > 0) {
            actual *= 2;
        }
        
        if (source && source.buffs[BuffType.YONG_TAN_DIAO].length > 0) {
            actual = Math.floor(actual * 0.5);
        }
        
        if (!ignoreShield && this.shield > 0) {
            if (this.shield >= actual) {
                this.shield -= actual;
                actual = 0;
                
                if (source && source.role === "波提欧" && this.shield === 0) {
                    this.takeDamage(3, source, true);
                }
            } else {
                actual -= this.shield;
                this.shield = 0;
                
                if (source && source.role === "波提欧") {
                    this.takeDamage(3, source, true);
                }
            }
        }
        
        if (this.buffs[BuffType.SHANG_HAI_JIAN_MIAN].length > 0) {
            actual = Math.floor(actual * 0.5);
        }
        
        if (source && source.zengfuStacks > 0) {
            actual = Math.floor(actual * (1 + source.zengfuStacks * 0.5));
        }
        
        this.hp -= actual;
        if (actual > 0) {
            this.log.push(`${this.name}受到${actual}点伤害`);
        }
        if (this.hp <= 0) {
            this.hp = 0;
            this.alive = false;
        }
        
        if (this.role === "克拉拉" && actual > 0 && source) {
            const counterChance = this.buffs[BuffType.QIANG_XIAO_FAN_JI].length > 0 ? 0.8 : 0.5;
            if (Math.random() < counterChance) {
                const counterDmg = this.buffs[BuffType.QIANG_XIAO_FAN_JI].length > 0 ? 4 : 2;
                source.takeDamage(counterDmg, this);
                this.log.push(`${this.name}对${source.name}进行了${this.buffs[BuffType.QIANG_XIAO_FAN_JI].length > 0 ? '强效' : ''}反击，造成${counterDmg}点伤害`);
            }
        }
        
        return actual;
    }

    addBuff(buffType, duration) {
        if (buffType === BuffType.ZENG_FU && this.role === "希儿") {
            if (this.zengfuStacks < 2) {
                this.zengfuStacks++;
            }
            return;
        }
        
        this.buffs[buffType].push(new StatusEffect(buffType, duration));
    }

    addDebuff(debuffType, duration) {
        this.debuffs[debuffType].push(new StatusEffect(debuffType, duration));
    }

    processStatus() {
        if (this.debuffs[DebuffType.DIAN_CHU].length > 0) {
            const layers = this.debuffs[DebuffType.DIAN_CHU].length;
            this.takeDamage(layers, null);
            this.log.push(`${this.name}受到${layers}层触电伤害`);
        }

        Object.values(this.buffs).forEach(buffs => {
            for (let i = buffs.length - 1; i >= 0; i--) {
                buffs[i].onTurnEnd(this);
                if (buffs[i].duration <= 0) {
                    buffs.splice(i, 1);
                }
            }
        });
        
        Object.values(this.debuffs).forEach(debuffs => {
            for (let i = debuffs.length - 1; i >= 0; i--) {
                debuffs[i].onTurnEnd(this);
                if (debuffs[i].duration <= 0) {
                    debuffs.splice(i, 1);
                }
            }
        });
        
        if (this.buffs[BuffType.LING_TING].length > 0) {
            this.damageMultiplier = 2;
        } else {
            this.damageMultiplier = 1;
        }
    }

    basicAttack(target) {
        if (this.role === "波提欧" && this.lockedTarget && target !== this.lockedTarget) {
            this.log.push(`${this.name}处于绝命对峙状态，只能攻击${this.lockedTarget.name}`);
            return;
        }
        
        let dmg = 1;
        
        if (this.role === "知更鸟" && this.buffs[BuffType.XIE_ZOU].length > 0) {
            dmg = 20;
        } else if (this.role === "法师") {
            dmg = 1;
            target.shield = 0;
        } else if (this.role === "波提欧" && this.lockedTarget) {
            dmg = 3;
        }
        
        if (this.buffs[BuffType.LING_TING].length > 0) {
            dmg *= 2;
        }
        
        const actual = target.takeDamage(dmg, this);
        this.log.push(`${this.name}对${target.name}使用了普攻，造成${actual}点伤害`);
        
        this.energy = Math.min(this.energy + 1, this.maxEnergy);
    }

    skill(targets) {
        if (this.role === "波提欧" && this.lockedTarget) {
            this.log.push(`${this.name}处于绝命对峙状态，无法使用战技`);
            return;
        }
        
        if (this.role === "坦克") {
            this.log.push(`${this.name}没有战技`);
            return;
        }
        
        switch (this.role) {
            case "法师":
                for (const t of targets) {
                    if (t !== this) {
                        t.shield = 0;
                        t.takeDamage(2, this);
                    }
                }
                this.hp = Math.min(this.hp + 2, this.maxHp);
                this.log.push(`${this.name}释放了奥术风暴，对所有其他角色造成伤害，并恢复了2点生命值`);
                break;
                
            case "波提欧":
                const target = targets[Math.floor(Math.random() * targets.length)];
                this.lockedTarget = target;
                target.addDebuff(DebuffType.JUE_MING, 999);
                this.log.push(`${this.name}与${target.name}进入绝命对峙状态`);
                break;
                
            case "克拉拉":
                const claraTarget = targets[Math.floor(Math.random() * targets.length)];
                claraTarget.takeDamage(2, this);
                this.log.push(`${this.name}对${claraTarget.name}造成2点伤害`);
                break;
                
            case "卡芙卡":
                const kafkaTarget = targets[Math.floor(Math.random() * targets.length)];
                for (let i = 0; i < 3; i++) {
                    kafkaTarget.addDebuff(DebuffType.DIAN_CHU, 3);
                }
                kafkaTarget.takeDamage(2, this);
                this.log.push(`${this.name}对${kafkaTarget.name}造成2点伤害并施加3层触电`);
                break;
                
            case "知更鸟":
                for (const t of targets) {
                    if (t !== this) {
                        t.addDebuff(DebuffType.YI_SHANG, 3);
                    }
                }
                this.addBuff(BuffType.YONG_TAN_DIAO, 3);
                this.log.push(`${this.name}施加了群体易伤，自身获得咏叹调`);
                break;
                
            case "牧师":
                this.hp = Math.min(this.hp + 2, this.maxHp);
                this.log.push(`${this.name}使用了治疗，恢复了2点生命值`);
                break;
                
            case "希儿":
                const hildeTarget = targets[Math.floor(Math.random() * targets.length)];
                hildeTarget.takeDamage(2, this);
                this.log.push(`${this.name}对${hildeTarget.name}造成2点伤害`);
                break;
                
            case "景元":
                for (const t of targets) {
                    if (t !== this) {
                        t.takeDamage(2, this, true);
                    }
                }
                this.energy = Math.min(this.energy + 1, this.maxEnergy);
                this.log.push(`${this.name}释放了战技，对所有其他角色造成无视护盾的伤害`);
                break;
        }
        
        this.energy = Math.min(this.energy + 1, this.maxEnergy);
    }

    ultimate(targets, target = null) {
        let requiredEnergy = 2;
        if (this.role === "景元") requiredEnergy = 3;
        if (this.role === "知更鸟") requiredEnergy = 5;
        
        if (this.energy < requiredEnergy) {
            this.log.push(`${this.name}能量不足（需要${requiredEnergy}点），无法释放终结技`);
            return;
        }
        
        switch (this.role) {
            case "法师":
                for (const t of targets) {
                    if (t !== this) {
                        t.shield = 0;
                        t.takeDamage(4, this);
                    }
                }
                this.hp = Math.min(this.hp + 4, this.maxHp);
                Object.values(this.debuffs).forEach(debuffs => debuffs.length = 0);
                this.log.push(`${this.name}释放了终结技，对所有其他角色造成伤害，恢复了4点生命值并清除了所有减益`);
                break;
                
            case "坦克":
                if (target) {
                    target.takeDamage(8, this);
                    this.log.push(`${this.name}对${target.name}造成8点伤害`);
                } else {
                    this.log.push(`${this.name}未选择目标，无法释放终结技`);
                    return;
                }
                break;
                
            case "波提欧":
                if (target) {
                    target.takeDamage(8, this);
                    this.log.push(`${this.name}对${target.name}造成8点伤害`);
                } else {
                    this.log.push(`${this.name}未选择目标，无法释放终结技`);
                    return;
                }
                break;
                
            case "卡芙卡":
                for (const t of targets) {
                    if (t !== this) {
                        for (let i = 0; i < 3; i++) {
                            t.addDebuff(DebuffType.DIAN_CHU, 3);
                        }
                        t.takeDamage(2, this);
                        
                        const layers = t.debuffs[DebuffType.DIAN_CHU].length;
                        if (layers > 0) {
                            t.takeDamage(layers * 2, this);
                            t.debuffs[DebuffType.DIAN_CHU].length = 0;
                            this.log.push(`${this.name}引爆了${t.name}的${layers}层触电效果，造成${layers * 2}点伤害`);
                        }
                    }
                }
                this.log.push(`${this.name}释放了终结技`);
                break;
                
            case "知更鸟":
                this.addBuff(BuffType.XIE_ZOU, 999);
                for (const t of targets) {
                    if (t !== this) {
                        t.debuffs[DebuffType.YI_SHANG].length = 0;
                        t.addBuff(BuffType.LING_TING, 2);
                    }
                }
                this.log.push(`${this.name}释放了终结技，获得协奏效果，其他角色获得聆听者`);
                break;
                
            case "牧师":
                this.maxHp = 15;
                this.shield = Math.min(this.shield + 5, 5);
                this.log.push(`${this.name}释放了终结技，生命上限提升至15点，并获得5点护盾`);
                break;
                
            case "克拉拉":
                this.addBuff(BuffType.SHANG_HAI_JIAN_MIAN, 3);
                this.addBuff(BuffType.QIANG_XIAO_FAN_JI, 3);
                this.log.push(`${this.name}释放了终结技，获得伤害减免和强效反击`);
                break;
                
            case "希儿":
                const hildeUltTarget = targets[Math.floor(Math.random() * targets.length)];
                hildeUltTarget.takeDamage(5, this);
                this.log.push(`${this.name}对${hildeUltTarget.name}造成5点伤害`);
                break;
                
            case "景元":
                for (const t of targets) {
                    if (t !== this) {
                        t.takeDamage(8, this, true);
                    }
                }
                this.log.push(`${this.name}释放了终结技，对所有其他角色造成无视护盾的伤害`);
                break;
        }
        
        this.energy -= requiredEnergy;
    }

    passive(event = null) {
        switch (this.role) {
            case "坦克":
                this.shield = Math.min(this.shield + 1, 5);
                this.log.push(`${this.name}获得1点护盾，当前护盾: ${this.shield}`);
                break;
                
            case "知更鸟":
                if (event === "death") {
                    this.energy = Math.min(this.energy + 2, this.maxEnergy);
                    this.log.push(`${this.name}因角色死亡获得2点能量`);
                }
                break;
                
            case "克拉拉":
                if (event === "damaged" && event.source) {
                    if (Math.random() < 0.5) {
                        event.source.takeDamage(2, this);
                        this.log.push(`${this.name}被动反击，对${event.source.name}造成2点伤害`);
                    }
                }
                break;
        }
    }
}

class BattleSystem {
    constructor(players, gui, audioManager) {
        this.players = players;
        this.gui = gui;
        this.turnOrder = [];
        this.currentTurn = 0;
        this.round = 1;
        this.log = [];
        this.audioManager = audioManager;
        this.animationManager = gui;
    }

    initBattle() {
        const speeds = {};
        this.players.forEach(p => {
            speeds[p] = Math.random();
        });
        
        this.turnOrder = [...this.players].sort((a, b) => speeds[b] - speeds[a]);
        this.log.push(`战斗开始！行动顺序：${this.turnOrder.map(p => p.name).join(' > ')}`);
        this.audioManager.playSFX('roundStart');
        this.gui.updateAllUI();
    }

    getCurrentPlayer() {
        if (!this.turnOrder || this.currentTurn >= this.turnOrder.length) {
            return null;
        }
        return this.turnOrder[this.currentTurn];
    }

    processTurn(action, target = null) {
        const current = this.getCurrentPlayer();
        if (!current) return;
        
        const targets = this.players.filter(p => p.alive && p !== current);
        
        const currentElement = document.querySelector(`[data-character="${current.name}"]`);
        const targetElement = target ? document.querySelector(`[data-character="${target.name}"]`) : null;
        
        if (action === 1 && target) {
            this.audioManager.playSFX('attack');
            if (currentElement && targetElement) {
                this.animationManager.playAttackAnimation(currentElement, targetElement);
            }
            current.basicAttack(target);
            this.audioManager.playSFX('hit');
            if (targetElement) {
                this.animationManager.playDamageAnimation(targetElement, 1);
            }
        } else if (action === 2) {
            this.audioManager.playSFX('skill');
            if (currentElement) {
                this.animationManager.playSkillAnimation(currentElement);
            }
            current.skill(targets);
        } else if (action === 3) {
            this.audioManager.playSFX('ultimate');
            if (currentElement) {
                this.animationManager.playUltimateAnimation(currentElement);
            }
            current.ultimate(targets, target);
            this.audioManager.playSFX('hit');
            if (targetElement) {
                this.animationManager.playDamageAnimation(targetElement, 5);
            }
        } else if (action === 4) {
            current.energy = Math.min(current.energy + 1, current.maxEnergy);
            this.log.push(`${current.name}选择静默，获得1点能量`);
        }
        
        this.log.push(...current.log);
        current.log = [];
        
        this.players.forEach(p => {
            if (p.alive) {
                p.processStatus();
                this.log.push(...p.log);
                p.log = [];
            }
        });
        
        const deadPlayers = [];
        this.players.forEach(p => {
            if (!p.alive && this.turnOrder.includes(p)) {
                deadPlayers.push(p);
                this.turnOrder.splice(this.turnOrder.indexOf(p), 1);
                
                this.players.forEach(char => {
                    if (char.role === "知更鸟" && char.alive) {
                        char.passive("death");
                    }
                });
                
                this.players.forEach(char => {
                    if (char.role === "波提欧" && char.lockedTarget === p) {
                        char.lockedTarget = null;
                        p.debuffs[DebuffType.JUE_MING].length = 0;
                        this.log.push(`${char.name}的绝命对峙目标已死亡，状态解除`);
                    }
                });
                
                if (current.role === "希儿" && current.alive && target && !target.alive) {
                    current.turnOrderMod = true;
                    current.addBuff(BuffType.ZENG_FU, 999);
                    this.log.push(`${current.name}击杀目标，获得额外行动回合和增幅效果（当前层数：${current.zengfuStacks}）`);
                    
                    const idx = this.turnOrder.indexOf(current);
                    if (idx > 0) {
                        this.turnOrder.splice(idx, 1);
                        this.turnOrder.splice(idx - 1, 0, current);
                        this.currentTurn = idx - 1;
                    }
                }
            }
        });
        
        deadPlayers.forEach(p => {
            this.log.push(`${p.name}已经倒下了！`);
        });
        
        if (current.role === "坦克" && current.alive) {
            current.passive();
        }
        
        const alivePlayers = this.players.filter(p => p.alive);
        if (alivePlayers.length <= 1 || this.round >= 10) {
            this.gui.updateAllUI();
            const winner = alivePlayers.length > 0 ? alivePlayers[0] : null;
            this.showEnding(winner);
            return;
        }
        
        if (current.turnOrderMod) {
            current.turnOrderMod = false;
        } else {
            this.currentTurn = (this.currentTurn + 1) % this.turnOrder.length;
            if (this.currentTurn === 0) {
                this.round += 1;
                this.log.push(`=== 第${this.round}回合开始 ===`);
            }
        }
        
        this.gui.updateAllUI();
    }

    showEnding(winner) {
        if (winner) {
            this.audioManager.playSFX('victory');
        } else {
            this.audioManager.playSFX('defeat');
        }
        
        let message = "10回合结束，平局！";
        if (winner) {
            message = `胜利者：${winner.name}！`;
        }
        
        if (confirm(message + "\n是否重新开始游戏？")) {
            window.location.reload();
        }
    }
}

class GameManager {
    constructor() {
        this.players = [];
        this.battleSystem = null;
        this.uiManager = null;
        this.audioManager = null;
        this.currentAction = null;
        this.selectedTarget = null;
    }

    init(uiManager, audioManager) {
        this.uiManager = uiManager;
        this.audioManager = audioManager;
        console.log('GameManager 初始化完成');
    }

    startGame() {
        console.log('开始游戏被调用');
        const playerCount = parseInt(document.getElementById('player-count').value);
        if (playerCount < 2 || playerCount > 5) {
            alert('玩家数量必须在 2-5 之间');
            return;
        }

        this.initializePlayers(playerCount);
        
        this.battleSystem = new BattleSystem(this.players, this.uiManager, this.audioManager);
        this.players.forEach(p => p.battleSystem = this.battleSystem);
        this.battleSystem.initBattle();
        
        this.uiManager.switchScreen('battle-screen');
        this.uiManager.initBattleUI(this.battleSystem);
        
        this.audioManager.playBattleMusic();
    }

    initializePlayers(count) {
        this.players = [];
        const roles = ["法师", "坦克", "波提欧", "卡芙卡", "知更鸟", "牧师", "克拉拉", "希儿", "景元"];
        
        const playerNameInputs = document.querySelectorAll('.player-name');
        const playerNames = [];
        
        for (let i = 0; i < count; i++) {
            if (playerNameInputs[i] && playerNameInputs[i].value.trim() !== '') {
                playerNames.push(playerNameInputs[i].value.trim());
            } else {
                playerNames.push(`玩家${i + 1}`);
            }
        }

        for (let i = 0; i < count; i++) {
            const roleIndex = Math.floor(Math.random() * roles.length);
            const role = roles.splice(roleIndex, 1)[0];
            this.players.push(new Character(playerNames[i], role, null));
        }
    }

    performAction(action, targetName = null) {
        const target = targetName ? this.players.find(p => p.name === targetName) : null;
        this.battleSystem.processTurn(action, target);
    }

    restartGame() {
        this.uiManager.switchScreen('start-screen');
        this.audioManager.playTitleMusic();
    }

    backToStart() {
        this.uiManager.switchScreen('start-screen');
        this.audioManager.playTitleMusic();
    }
}

// 初始化游戏
window.addEventListener('DOMContentLoaded', () => {
    console.log('DOMContentLoaded 事件触发');
    
    try {
        if (typeof Howl === 'undefined') {
            console.error('Howler.js 未加载！');
        } else {
            console.log('Howler.js 已加载');
        }
        
        if (typeof gsap === 'undefined') {
            console.error('GSAP 未加载！');
        } else {
            console.log('GSAP 已加载');
        }
        
        const audioManager = new AudioManager();
        const uiManager = new UIManager(audioManager);
        const gameManager = new GameManager();
        
        audioManager.init();
        uiManager.init(gameManager);
        gameManager.init(uiManager, audioManager);
        
        window.gameManager = gameManager;
        window.uiManager = uiManager;
        window.audioManager = audioManager;
        
        console.log('游戏初始化完成');
    } catch (error) {
        console.error('游戏初始化失败:', error);
    }
});
