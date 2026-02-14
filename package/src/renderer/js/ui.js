class UIManager {
    constructor(audioManager) {
        this.currentScreen = 'start-screen';
        this.animationSpeed = 1;
        this.audioManager = audioManager;
        this.gameManager = null;
        this.battleSystem = null;
    }

    init(gameManager) {
        this.gameManager = gameManager;
        this.setupEventListeners();
        this.updateAnimationSpeed();
        console.log('UIManager 初始化完成');
    }

    setupEventListeners() {
        const startBtn = document.getElementById('start-btn');
        if (startBtn) {
            console.log('开始按钮已找到，绑定事件');
            startBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('开始按钮被点击');
                if (this.audioManager) {
                    this.audioManager.playSFX('click');
                }
                if (this.gameManager) {
                    console.log('调用 gameManager.startGame()');
                    this.gameManager.startGame();
                } else {
                    console.error('gameManager 未初始化');
                }
            });
        } else {
            console.error('未找到开始按钮');
        }

        const settingsBtn = document.getElementById('settings-btn');
        if (settingsBtn) {
            console.log('设置按钮已找到，绑定事件');
            settingsBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('设置按钮被点击');
                if (this.audioManager) {
                    this.audioManager.playSFX('click');
                }
                this.toggleSettingsPanel();
            });
        } else {
            console.error('未找到设置按钮');
        }

        const closeSettingsBtn = document.getElementById('close-settings');
        if (closeSettingsBtn) {
            closeSettingsBtn.addEventListener('click', () => {
                if (this.audioManager) {
                    this.audioManager.playSFX('click');
                }
                this.toggleSettingsPanel();
            });
        }

        const restartBtn = document.getElementById('restart-btn');
        if (restartBtn) {
            restartBtn.addEventListener('click', () => {
                if (this.audioManager) {
                    this.audioManager.playSFX('click');
                }
                if (this.gameManager) {
                    this.gameManager.restartGame();
                }
            });
        }

        const backToStartBtn = document.getElementById('back-to-start-btn');
        if (backToStartBtn) {
            backToStartBtn.addEventListener('click', () => {
                if (this.audioManager) {
                    this.audioManager.playSFX('click');
                }
                if (this.gameManager) {
                    this.gameManager.backToStart();
                }
            });
        }

        const animationSpeedSelect = document.getElementById('animation-speed');
        if (animationSpeedSelect) {
            animationSpeedSelect.addEventListener('change', (e) => {
                this.animationSpeed = parseFloat(e.target.value);
                this.updateAnimationSpeed();
            });
        }

        const settingsPanel = document.getElementById('settings-panel');
        if (settingsPanel) {
            settingsPanel.addEventListener('click', (e) => {
                if (e.target === settingsPanel) {
                    this.toggleSettingsPanel();
                }
            });
        }
    }

    switchScreen(screenId) {
        console.log(`切换屏幕: ${this.currentScreen} -> ${screenId}`);
        
        if (this.currentScreen === screenId) {
            console.log('目标屏幕与当前屏幕相同，取消切换');
            return;
        }

        if (typeof gsap === 'undefined') {
            console.error('GSAP 未加载，无法执行动画');
            const currentScreen = document.getElementById(this.currentScreen);
            if (currentScreen) {
                currentScreen.classList.remove('active');
                currentScreen.style.display = 'none';
            }
            const newScreen = document.getElementById(screenId);
            if (newScreen) {
                newScreen.classList.add('active');
                newScreen.style.display = 'block';
            }
            this.currentScreen = screenId;
            return;
        }

        const currentScreen = document.getElementById(this.currentScreen);
        console.log('当前屏幕元素:', currentScreen);
        if (currentScreen) {
            currentScreen.classList.remove('active');
            gsap.to(currentScreen, {
                opacity: 0,
                y: 20,
                duration: 0.3 * this.animationSpeed,
                onComplete: () => {
                    currentScreen.style.display = 'none';
                    console.log('当前屏幕已隐藏');
                }
            });
        }

        const newScreen = document.getElementById(screenId);
        console.log('新屏幕元素:', newScreen);
        if (newScreen) {
            newScreen.classList.add('active');
            newScreen.style.display = 'block';
            gsap.fromTo(newScreen, {
                opacity: 0,
                y: 20
            }, {
                opacity: 1,
                y: 0,
                duration: 0.5 * this.animationSpeed,
                onComplete: () => {
                    console.log('新屏幕显示完成');
                }
            });
        } else {
            console.error('未找到新屏幕元素:', screenId);
        }

        this.currentScreen = screenId;
        console.log('屏幕切换完成，当前屏幕:', this.currentScreen);
    }

    toggleSettingsPanel() {
        console.log('切换设置面板');
        const settingsPanel = document.getElementById('settings-panel');
        if (settingsPanel) {
            console.log('设置面板当前状态:', settingsPanel.classList.contains('hidden') ? '隐藏' : '显示');
            if (settingsPanel.classList.contains('hidden')) {
                console.log('显示设置面板');
                settingsPanel.classList.remove('hidden');
                gsap.fromTo(settingsPanel.querySelector('.settings-content'), {
                    scale: 0.9,
                    opacity: 0
                }, {
                    scale: 1,
                    opacity: 1,
                    duration: 0.3 * this.animationSpeed
                });
            } else {
                console.log('隐藏设置面板');
                gsap.to(settingsPanel.querySelector('.settings-content'), {
                    scale: 0.9,
                    opacity: 0,
                    duration: 0.2 * this.animationSpeed,
                    onComplete: () => {
                        settingsPanel.classList.add('hidden');
                    }
                });
            }
        } else {
            console.error('未找到设置面板');
        }
    }

    updateAnimationSpeed() {
        if (gsap && gsap.globalTimeline) {
            gsap.globalTimeline.timeScale(this.animationSpeed);
        }
    }

    initBattleUI(battleSystem) {
        this.battleSystem = battleSystem;
        this.updateAllUI();
    }

    updateAllUI() {
        if (!this.battleSystem) return;
        this.updateRoundInfo();
        this.updateCharacterCards();
        this.updateTurnOrder();
        this.updateActionButtons();
        this.updateBattleLog();
    }

    updateRoundInfo() {
        const currentRoundElement = document.getElementById('current-round');
        const currentPlayerElement = document.getElementById('current-player');

        if (currentRoundElement) {
            gsap.fromTo(currentRoundElement, {
                scale: 1.2,
                opacity: 0.5
            }, {
                scale: 1,
                opacity: 1,
                duration: 0.3 * this.animationSpeed,
                onStart: () => {
                    currentRoundElement.textContent = this.battleSystem.round;
                }
            });
        }

        if (currentPlayerElement) {
            const currentPlayer = this.battleSystem.getCurrentPlayer();
            gsap.fromTo(currentPlayerElement, {
                scale: 1.2,
                opacity: 0.5
            }, {
                scale: 1,
                opacity: 1,
                duration: 0.3 * this.animationSpeed,
                onStart: () => {
                    currentPlayerElement.textContent = currentPlayer ? currentPlayer.name : '-';
                }
            });
        }
    }

    updateCharacterCards() {
        const characterContainer = document.getElementById('character-container');
        if (!characterContainer || !this.battleSystem) return;

        // 检查是否已经有卡片，如果有则更新而不是重建
        const existingCards = characterContainer.querySelectorAll('.character-card');
        const currentPlayer = this.battleSystem.getCurrentPlayer();
        
        if (existingCards.length === this.battleSystem.players.length) {
            // 更新现有卡片
            this.battleSystem.players.forEach((player, index) => {
                const card = existingCards[index];
                const isCurrentPlayer = currentPlayer === player;
                
                // 更新 active 状态
                if (isCurrentPlayer && player.alive) {
                    card.classList.add('active');
                } else {
                    card.classList.remove('active');
                }
                
                // 更新死亡状态
                if (!player.alive) {
                    card.classList.add('dead');
                } else {
                    card.classList.remove('dead');
                }
                
                // 更新卡片内容
                this.updateCharacterCardContent(card, player);
            });
        } else {
            // 首次创建卡片
            characterContainer.innerHTML = '';
            
            this.battleSystem.players.forEach((player, index) => {
                const card = this.createCharacterCard(player);
                characterContainer.appendChild(card);

                gsap.fromTo(card, {
                    opacity: 0,
                    y: 20
                }, {
                    opacity: 1,
                    y: 0,
                    duration: 0.5 * this.animationSpeed,
                    delay: index * 0.1
                });
            });
        }
    }
    
    updateCharacterCardContent(card, player) {
        const currentPlayer = this.battleSystem.getCurrentPlayer();
        const isCurrentPlayer = currentPlayer === player;
        
        const hpPercent = (player.hp / player.maxHp) * 100;
        const energyPercent = (player.energy / player.maxEnergy) * 100;
        
        // 更新生命值进度条
        const hpBar = card.querySelector('.progress-fill.hp');
        if (hpBar) {
            hpBar.style.width = `${hpPercent}%`;
            hpBar.className = `progress-fill hp ${hpPercent < 30 ? 'bg-red-500' : hpPercent < 60 ? 'bg-yellow-500' : 'bg-green-500'}`;
        }
        
        // 更新生命值文本
        const hpValue = card.querySelector('.stat-value');
        if (hpValue) {
            hpValue.textContent = `${player.hp}/${player.maxHp}`;
        }
        
        // 更新护盾
        const shieldValue = card.querySelectorAll('.stat-value')[1];
        if (shieldValue) {
            shieldValue.textContent = `${player.shield}/5`;
        }
        
        // 更新能量进度条
        const energyBar = card.querySelector('.progress-fill.energy');
        if (energyBar) {
            energyBar.style.width = `${energyPercent}%`;
        }
        
        // 更新能量文本
        const energyValue = card.querySelectorAll('.stat-value')[2];
        if (energyValue) {
            energyValue.textContent = `${player.energy}/${player.maxEnergy}`;
        }
        
        // 更新状态效果
        const buffIcons = this.getBuffIcons(player);
        const debuffIcons = this.getDebuffIcons(player);
        
        let buffSection = card.querySelector('.buff-section');
        if (buffIcons) {
            if (!buffSection) {
                buffSection = document.createElement('div');
                buffSection.className = 'status-section buff-section';
                card.querySelector('.character-stats').appendChild(buffSection);
            }
            buffSection.innerHTML = `<div class="status-label">增益:</div><div class="status-icons">${buffIcons}</div>`;
        } else if (buffSection) {
            buffSection.remove();
        }
        
        let debuffSection = card.querySelector('.debuff-section');
        if (debuffIcons) {
            if (!debuffSection) {
                debuffSection = document.createElement('div');
                debuffSection.className = 'status-section debuff-section';
                card.querySelector('.character-stats').appendChild(debuffSection);
            }
            debuffSection.innerHTML = `<div class="status-label">减益:</div><div class="status-icons">${debuffIcons}</div>`;
        } else if (debuffSection) {
            debuffSection.remove();
        }
        
        // 更新锁定目标
        let lockedTargetDiv = card.querySelector('.locked-target');
        if (player.lockedTarget) {
            if (!lockedTargetDiv) {
                lockedTargetDiv = document.createElement('div');
                lockedTargetDiv.className = 'locked-target';
                card.querySelector('.character-stats').appendChild(lockedTargetDiv);
            }
            lockedTargetDiv.innerHTML = `<i class="fas fa-link"></i> 锁定目标: ${player.lockedTarget.name}`;
        } else if (lockedTargetDiv) {
            lockedTargetDiv.remove();
        }
        
        // 更新角色状态文本
        const roleText = card.querySelector('.character-role');
        if (roleText) {
            roleText.innerHTML = `${player.role} ${!player.alive ? '<span class="text-danger">(已倒下)</span>' : ''}`;
        }
    }

    createCharacterCard(player) {
        const card = document.createElement('div');
        card.dataset.character = player.name;

        const isCurrentPlayer = this.battleSystem && this.battleSystem.getCurrentPlayer() === player;
        let cardClasses = ['character-card'];
        
        if (!player.alive) {
            cardClasses.push('dead');
        }
        if (isCurrentPlayer && player.alive) {
            cardClasses.push('active');
        }
        
        card.className = cardClasses.join(' ');

        const roleColor = this.getRoleColor(player.role);
        const roleIcon = this.getRoleIcon(player.role);

        const hpPercent = (player.hp / player.maxHp) * 100;
        const energyPercent = (player.energy / player.maxEnergy) * 100;

        let hpColor = 'bg-green-500';
        if (hpPercent < 30) hpColor = 'bg-red-500';
        else if (hpPercent < 60) hpColor = 'bg-yellow-500';

        const buffIcons = this.getBuffIcons(player);
        const debuffIcons = this.getDebuffIcons(player);

        card.innerHTML = `
            <div class="character-header" style="background: ${roleColor}20;">
                <h3 class="character-name">${player.name}</h3>
                <i class="fas ${roleIcon}" style="color: ${roleColor};"></i>
            </div>
            <p class="character-role">${player.role} ${!player.alive ? '<span class="text-danger">(已倒下)</span>' : ''}</p>
            
            <div class="character-stats">
                <div class="stat-row">
                    <span class="stat-label">生命值:</span>
                    <span class="stat-value">${player.hp}/${player.maxHp}</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill hp ${hpColor}" style="width: ${hpPercent}%"></div>
                </div>
                
                <div class="stat-row">
                    <span class="stat-label">护盾:</span>
                    <span class="stat-value">${player.shield}/5</span>
                </div>
                
                <div class="stat-row">
                    <span class="stat-label">能量 ${player.role === "知更鸟" ? '(需5点)' : player.role === "景元" ? '(需3点)' : ''}:</span>
                    <span class="stat-value">${player.energy}/${player.maxEnergy}</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill energy" style="width: ${energyPercent}%"></div>
                </div>
                
                ${buffIcons ? `
                <div class="status-section">
                    <div class="status-label">增益:</div>
                    <div class="status-icons">${buffIcons}</div>
                </div>
                ` : ''}
                
                ${debuffIcons ? `
                <div class="status-section">
                    <div class="status-label">减益:</div>
                    <div class="status-icons">${debuffIcons}</div>
                </div>
                ` : ''}
                
                ${player.lockedTarget ? `
                <div class="locked-target">
                    <i class="fas fa-link"></i> 锁定目标: ${player.lockedTarget.name}
                </div>
                ` : ''}
            </div>
        `;

        return card;
    }

    getRoleColor(role) {
        const colors = {
            '坦克': '#3B82F6',
            '法师': '#8B5CF6',
            '牧师': '#10B981',
            '卡芙卡': '#EC4899',
            '希儿': '#6366F1',
            '景元': '#22D3EE',
            '知更鸟': '#F97316',
            '克拉拉': '#A855F7',
            '波提欧': '#8B5CF6'
        };
        return colors[role] || '#9CA3AF';
    }

    getRoleIcon(role) {
        const icons = {
            '坦克': 'fa-shield-alt',
            '法师': 'fa-magic',
            '牧师': 'fa-heartbeat',
            '卡芙卡': 'fa-bolt',
            '希儿': 'fa-khanda',
            '景元': 'fa-star',
            '知更鸟': 'fa-music',
            '克拉拉': 'fa-reply',
            '波提欧': 'fa-balance-scale'
        };
        return icons[role] || 'fa-user';
    }

    getBuffIcons(player) {
        let icons = '';
        
        if (player.zengfuStacks > 0) {
            icons += `<span class="status-badge buff"><i class="fas fa-arrow-up"></i> 增幅(${player.zengfuStacks})</span>`;
        }
        
        const buffIcons = {
            '咏叹调': 'fa-music',
            '协奏': 'fa-headphones',
            '聆听者': 'fa-ear',
            '伤害减免': 'fa-shield-alt',
            '强效反击': 'fa-reply'
        };
        
        Object.entries(player.buffs).forEach(([type, effects]) => {
            if (effects.length > 0 && type !== '增幅') {
                const icon = buffIcons[type] || 'fa-plus';
                icons += `<span class="status-badge buff"><i class="fas ${icon}"></i> ${type}(${effects.length})</span>`;
            }
        });
        
        return icons;
    }

    getDebuffIcons(player) {
        let icons = '';
        
        const debuffIcons = {
            '触电': 'fa-bolt',
            '绝命对峙': 'fa-link',
            '易伤': 'fa-heart-crack'
        };
        
        Object.entries(player.debuffs).forEach(([type, effects]) => {
            if (effects.length > 0) {
                const icon = debuffIcons[type] || 'fa-minus';
                icons += `<span class="status-badge debuff"><i class="fas ${icon}"></i> ${type}(${effects.length})</span>`;
            }
        });
        
        return icons;
    }

    updateTurnOrder() {
        const turnOrderElement = document.getElementById('turn-order');
        if (!turnOrderElement || !this.battleSystem) return;

        turnOrderElement.innerHTML = '';

        this.battleSystem.turnOrder.forEach((player, index) => {
            if (!player.alive) return;
            
            const isCurrent = index === this.battleSystem.currentTurn;
            const item = document.createElement('div');
            item.className = `turn-order-item ${isCurrent ? 'current' : ''}`;
            
            const roleIcon = this.getRoleIcon(player.role);
            item.innerHTML = `<i class="fas ${roleIcon}"></i> ${player.name}`;
            turnOrderElement.appendChild(item);

            gsap.fromTo(item, {
                opacity: 0,
                scale: 0.8
            }, {
                opacity: 1,
                scale: 1,
                duration: 0.3 * this.animationSpeed,
                delay: index * 0.05
            });
        });
    }

    updateActionButtons() {
        const actionButtons = document.getElementById('action-buttons');
        if (!actionButtons || !this.battleSystem) return;

        actionButtons.innerHTML = '';

        const currentPlayer = this.battleSystem.getCurrentPlayer();
        if (!currentPlayer) return;

        const actions = [
            { id: 'basic-attack', name: '普攻', icon: 'fa-hand-paper', enabled: true },
            { id: 'skill', name: '战技', icon: 'fa-magic', enabled: currentPlayer.role !== '坦克' && !(currentPlayer.role === '波提欧' && currentPlayer.lockedTarget) },
            { id: 'ultimate', name: '终结技', icon: 'fa-bolt', enabled: this.canUseUltimate(currentPlayer) },
            { id: 'pass', name: '静默', icon: 'fa-pause', enabled: true }
        ];

        actions.forEach((action, index) => {
            const btn = document.createElement('button');
            btn.className = `action-btn ${!action.enabled ? 'disabled' : ''}`;
            btn.disabled = !action.enabled;
            btn.innerHTML = `
                <i class="fas ${action.icon}"></i>
                <span>${action.name}</span>
            `;

            if (action.enabled) {
                btn.addEventListener('click', () => {
                    this.audioManager.playSFX('click');
                    this.handleAction(action.id);
                });
            }

            actionButtons.appendChild(btn);

            gsap.fromTo(btn, {
                opacity: 0,
                y: 10
            }, {
                opacity: 1,
                y: 0,
                duration: 0.3 * this.animationSpeed,
                delay: index * 0.05
            });
        });
    }

    canUseUltimate(player) {
        let requiredEnergy = 2;
        if (player.role === '景元') requiredEnergy = 3;
        if (player.role === '知更鸟') requiredEnergy = 5;
        return player.energy >= requiredEnergy;
    }

    handleAction(actionId) {
        const currentPlayer = this.battleSystem.getCurrentPlayer();
        if (!currentPlayer) return;

        const targets = this.battleSystem.players.filter(p => p.alive && p !== currentPlayer);

        switch (actionId) {
            case 'basic-attack':
                if (currentPlayer.role === '波提欧' && currentPlayer.lockedTarget) {
                    this.gameManager.performAction(1, currentPlayer.lockedTarget.name);
                } else {
                    this.showTargetSelection(targets, (target) => {
                        this.gameManager.performAction(1, target.name);
                    });
                }
                break;

            case 'skill':
                if (['法师', '知更鸟', '牧师', '景元'].includes(currentPlayer.role)) {
                    this.gameManager.performAction(2);
                } else {
                    this.showTargetSelection(targets, (target) => {
                        this.gameManager.performAction(2, target.name);
                    });
                }
                break;

            case 'ultimate':
                if (['法师', '卡芙卡', '知更鸟', '牧师', '克拉拉', '景元'].includes(currentPlayer.role)) {
                    this.gameManager.performAction(3);
                } else {
                    this.showTargetSelection(targets, (target) => {
                        this.gameManager.performAction(3, target.name);
                    });
                }
                break;

            case 'pass':
                this.gameManager.performAction(4);
                break;
        }
    }

    showTargetSelection(targets, onSelect) {
        const targetSelection = document.getElementById('target-selection');
        const targetButtons = document.getElementById('target-buttons');

        if (!targetSelection || !targetButtons) return;

        targetButtons.innerHTML = '';

        targets.forEach((target, index) => {
            const button = document.createElement('button');
            button.className = 'target-btn';
            button.innerHTML = `
                <i class="fas fa-user"></i>
                <span>${target.name}</span>
            `;
            button.addEventListener('click', () => {
                if (this.audioManager) {
                    this.audioManager.playSFX('click');
                }
                this.hideTargetSelection();
                onSelect(target);
            });
            targetButtons.appendChild(button);

            gsap.fromTo(button, {
                opacity: 0,
                y: 10
            }, {
                opacity: 1,
                y: 0,
                duration: 0.3 * this.animationSpeed,
                delay: index * 0.1
            });
        });

        targetSelection.classList.remove('hidden');
    }

    hideTargetSelection() {
        const targetSelection = document.getElementById('target-selection');
        if (targetSelection) {
            gsap.to(targetSelection, {
                opacity: 0,
                y: 10,
                duration: 0.2 * this.animationSpeed,
                onComplete: () => {
                    targetSelection.classList.add('hidden');
                    targetSelection.style.opacity = '1';
                    targetSelection.style.transform = 'translateY(0)';
                }
            });
        }
    }

    updateBattleLog() {
        const battleLog = document.getElementById('battle-log');
        if (!battleLog || !this.battleSystem) return;

        this.battleSystem.log.forEach(entry => {
            const logEntry = document.createElement('div');
            logEntry.className = 'log-entry';
            logEntry.textContent = entry;
            battleLog.appendChild(logEntry);

            gsap.fromTo(logEntry, {
                opacity: 0,
                y: 10
            }, {
                opacity: 1,
                y: 0,
                duration: 0.3 * this.animationSpeed
            });
        });

        this.battleSystem.log = [];
        battleLog.scrollTop = battleLog.scrollHeight;

        while (battleLog.children.length > 50) {
            battleLog.removeChild(battleLog.firstChild);
        }
    }

    playAttackAnimation(attackerElement, targetElement) {
        return new Promise((resolve) => {
            gsap.to(attackerElement, {
                x: 20,
                duration: 0.2 * this.animationSpeed,
                onComplete: () => {
                    gsap.fromTo(targetElement, {
                        scale: 1
                    }, {
                        scale: 0.9,
                        duration: 0.1 * this.animationSpeed,
                        yoyo: true,
                        repeat: 1,
                        onComplete: () => {
                            gsap.to(attackerElement, {
                                x: 0,
                                duration: 0.2 * this.animationSpeed,
                                onComplete: resolve
                            });
                        }
                    });
                }
            });
        });
    }

    playDamageAnimation(element, damage) {
        const damageElement = document.createElement('div');
        damageElement.className = 'damage-number';
        damageElement.textContent = damage;
        damageElement.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            color: #EF4444;
            font-weight: bold;
            font-size: 20px;
            pointer-events: none;
            z-index: 100;
        `;

        element.appendChild(damageElement);

        gsap.fromTo(damageElement, {
            y: 0,
            opacity: 1,
            scale: 0
        }, {
            y: -30,
            opacity: 0,
            scale: 1.5,
            duration: 0.8 * this.animationSpeed,
            onComplete: () => {
                damageElement.remove();
            }
        });
    }

    playSkillAnimation(element) {
        gsap.fromTo(element, {
            scale: 1
        }, {
            scale: 1.05,
            duration: 0.3 * this.animationSpeed,
            yoyo: true,
            repeat: 1
        });
    }

    playUltimateAnimation(element) {
        gsap.fromTo(element, {
            scale: 1,
            boxShadow: '0 0 0 rgba(245, 158, 11, 0)'
        }, {
            scale: 1.1,
            boxShadow: '0 0 30px rgba(245, 158, 11, 0.5)',
            duration: 0.5 * this.animationSpeed,
            yoyo: true,
            repeat: 1
        });
    }

    animateAttack(attacker, defender, damage) {
        const attackerCard = document.querySelector(`[data-character="${attacker.name}"]`);
        const defenderCard = document.querySelector(`[data-character="${defender.name}"]`);

        if (attackerCard && defenderCard) {
            this.playAttackAnimation(attackerCard, defenderCard);
            this.playDamageAnimation(defenderCard, damage);
        }
    }

    animateSkill(attacker, defender, damage) {
        const attackerCard = document.querySelector(`[data-character="${attacker.name}"]`);
        const defenderCard = document.querySelector(`[data-character="${defender.name}"]`);

        if (attackerCard) {
            this.playSkillAnimation(attackerCard);
        }
        if (defenderCard) {
            this.playDamageAnimation(defenderCard, damage);
        }
    }

    animateDefend(player) {
        const playerCard = document.querySelector(`[data-character="${player.name}"]`);
        if (playerCard) {
            gsap.fromTo(playerCard, {
                scale: 1
            }, {
                scale: 1.05,
                duration: 0.3 * this.animationSpeed,
                yoyo: true,
                repeat: 1
            });
        }
    }

    animateItemUse(player) {
        const playerCard = document.querySelector(`[data-character="${player.name}"]`);
        if (playerCard) {
            gsap.fromTo(playerCard, {
                opacity: 1
            }, {
                opacity: 0.7,
                duration: 0.3 * this.animationSpeed,
                yoyo: true,
                repeat: 1
            });
        }
    }

    updateCharacterCard(player) {
        const characterContainer = document.getElementById('character-container');
        if (!characterContainer) return;

        const characterCard = characterContainer.querySelector(`[data-character="${player.name}"]`);
        if (!characterCard) return;

        const newCard = this.createCharacterCard(player);
        characterCard.replaceWith(newCard);
    }

    addToBattleLog(message) {
        const battleLog = document.getElementById('battle-log');
        if (!battleLog) return;

        const logEntry = document.createElement('div');
        logEntry.className = 'log-entry';
        logEntry.textContent = message;
        battleLog.appendChild(logEntry);

        battleLog.scrollTop = battleLog.scrollHeight;

        if (battleLog.children.length > 50) {
            battleLog.removeChild(battleLog.firstChild);
        }
    }

    updateEndScreen(title, message) {
        const endTitle = document.getElementById('end-title');
        const endMessage = document.getElementById('end-message');

        if (endTitle) {
            endTitle.textContent = title;
        }

        if (endMessage) {
            endMessage.textContent = message;
        }
    }

    showGameOver(winner) {
        this.switchScreen('end-screen');

        const endTitle = document.getElementById('end-title');
        const endMessage = document.getElementById('end-message');

        if (endTitle && endMessage) {
            if (winner) {
                endTitle.textContent = '战斗结束';
                endMessage.textContent = `胜利者: ${winner.name}`;
                if (this.audioManager) {
                    this.audioManager.playSFX('victory');
                }
            } else {
                endTitle.textContent = '战斗结束';
                endMessage.textContent = '平局！';
                if (this.audioManager) {
                    this.audioManager.playSFX('defeat');
                }
            }

            gsap.fromTo([endTitle, endMessage], {
                opacity: 0,
                y: 20
            }, {
                opacity: 1,
                y: 0,
                duration: 0.5 * this.animationSpeed,
                stagger: 0.2
            });
        }
    }
}
