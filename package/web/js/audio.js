class AudioManager {
    constructor() {
        this.bgm = null;
        this.sfx = {};
        this.bgmVolume = 0.7;
        this.sfxVolume = 0.8;
        this.isMuted = false;
        this.bgmFolder = './background_music/';
        this.bgmFiles = [];
        this.currentBgmIndex = 0;
    }

    // 初始化音频系统
    init() {
        console.log('AudioManager 初始化开始');
        this.loadSFX();
        this.scanBackgroundMusic();
        this.playRandomBGM();
        this.setupEventListeners();
        console.log('AudioManager 初始化完成');
    }

    // 扫描背景音乐文件夹
    scanBackgroundMusic() {
        // 使用相对路径指向 background_music 文件夹
        // 注意：在 Electron 中，相对路径是相对于 renderer 进程的 HTML 文件位置
        // 使用相对于 index.html 的路径（index.html 在 src/renderer/ 目录下）
        this.bgmFiles = [
            '../../background_music/NAME == 隐德来希.mp3',
            '../../background_music/另一方玩家.mp3',
            '../../background_music/昔在、今在、永在的剧目.mp3',
            '../../background_music/永不复焉.mp3'
        ];
        
        // 过滤出MP3格式的文件
        this.bgmFiles = this.bgmFiles.filter(file => file.endsWith('.mp3'));
        console.log('扫描到的背景音乐文件:', this.bgmFiles);
        
        // 如果没有本地文件，使用备用在线音频源
        if (this.bgmFiles.length === 0) {
            console.log('使用备用在线音频源');
            this.bgmFiles = [
                'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
                'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
                'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
            ];
        }
    }

    // 加载音效
    loadSFX() {
        this.sfx = {
            click: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3'], volume: this.sfxVolume }),
            attack: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2400/2400-preview.mp3'], volume: this.sfxVolume }),
            skill: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2401/2401-preview.mp3'], volume: this.sfxVolume }),
            ultimate: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2402/2402-preview.mp3'], volume: this.sfxVolume }),
            hit: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2403/2403-preview.mp3'], volume: this.sfxVolume }),
            victory: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2404/2404-preview.mp3'], volume: this.sfxVolume }),
            defeat: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2405/2405-preview.mp3'], volume: this.sfxVolume }),
            roundStart: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2406/2406-preview.mp3'], volume: this.sfxVolume })
        };
    }

    // 播放随机背景音乐
    playRandomBGM() {
        console.log('尝试播放随机背景音乐');
        
        // 停止当前背景音乐
        if (this.bgm) {
            this.bgm.stop();
        }

        // 检查是否有可用的背景音乐文件
        if (this.bgmFiles.length === 0) {
            console.warn('没有找到背景音乐文件，请在background_music文件夹中添加MP3格式的音频文件');
            return;
        }

        // 随机选择一首背景音乐
        this.currentBgmIndex = Math.floor(Math.random() * this.bgmFiles.length);
        const bgmFile = this.bgmFiles[this.currentBgmIndex];
        console.log('选择的背景音乐:', bgmFile);

        // 创建并播放新的背景音乐
        this.bgm = new Howl({
            src: [bgmFile],
            volume: this.bgmVolume,
            loop: true,
            onload: () => {
                console.log('背景音乐加载成功:', bgmFile);
            },
            onloaderror: (id, error) => {
                console.error('BGM加载失败:', error, '文件:', bgmFile);
                // 尝试播放下一首
                this.currentBgmIndex = (this.currentBgmIndex + 1) % this.bgmFiles.length;
                this.playRandomBGM();
            },
            onplayerror: (id, error) => {
                console.error('BGM播放失败:', error, '文件:', bgmFile);
            }
        });

        if (!this.isMuted) {
            this.bgm.play();
            console.log('开始播放背景音乐');
        }
    }

    // 播放音效
    playSFX(name) {
        if (this.sfx[name] && !this.isMuted) {
            this.sfx[name].play();
        }
    }

    // 播放战斗音乐
    playBattleMusic() {
        this.playRandomBGM();
    }

    // 播放胜利音乐
    playVictoryMusic() {
        this.playRandomBGM();
    }

    // 播放标题音乐
    playTitleMusic() {
        this.playRandomBGM();
    }

    // 播放攻击音效
    playAttackSound() {
        this.playSFX('attack');
    }

    // 播放技能音效
    playSkillSound() {
        this.playSFX('skill');
    }

    // 播放防御音效
    playDefendSound() {
        this.playSFX('click');
    }

    // 播放物品音效
    playItemSound() {
        this.playSFX('click');
    }

    // 设置背景音乐音量
    setBGMVolume(volume) {
        this.bgmVolume = volume;
        if (this.bgm) {
            this.bgm.volume(volume);
        }
    }

    // 设置音效音量
    setSFXVolume(volume) {
        this.sfxVolume = volume;
        Object.values(this.sfx).forEach(sound => {
            sound.volume(volume);
        });
    }

    // 静音/取消静音
    toggleMute() {
        this.isMuted = !this.isMuted;
        
        if (this.bgm) {
            if (this.isMuted) {
                this.bgm.pause();
            } else {
                this.bgm.play();
            }
        }

        // 更新音量按钮图标
        const soundBtn = document.getElementById('sound-btn');
        if (soundBtn) {
            const icon = soundBtn.querySelector('i');
            if (this.isMuted) {
                icon.className = 'fas fa-volume-mute';
            } else {
                icon.className = 'fas fa-volume-up';
            }
        }
    }

    // 设置事件监听器
    setupEventListeners() {
        const soundBtn = document.getElementById('sound-btn');
        if (soundBtn) {
            soundBtn.addEventListener('click', () => {
                this.toggleMute();
                this.playSFX('click');
            });
        }

        // 设置音量滑块事件
        const bgmVolumeSlider = document.getElementById('bgm-volume');
        const sfxVolumeSlider = document.getElementById('sfx-volume');
        const bgmVolumeValue = document.getElementById('bgm-volume-value');
        const sfxVolumeValue = document.getElementById('sfx-volume-value');

        if (bgmVolumeSlider) {
            bgmVolumeSlider.addEventListener('input', (e) => {
                const volume = parseInt(e.target.value) / 100;
                this.setBGMVolume(volume);
                if (bgmVolumeValue) {
                    bgmVolumeValue.textContent = `${e.target.value}%`;
                }
            });
        }

        if (sfxVolumeSlider) {
            sfxVolumeSlider.addEventListener('input', (e) => {
                const volume = parseInt(e.target.value) / 100;
                this.setSFXVolume(volume);
                if (sfxVolumeValue) {
                    sfxVolumeValue.textContent = `${e.target.value}%`;
                }
            });
        }
    }

    // 停止所有音频
    stopAll() {
        if (this.bgm) {
            this.bgm.stop();
        }
        Object.values(this.sfx).forEach(sound => {
            sound.stop();
        });
    }
}

// 导出音频管理器实例
// 注意：实际初始化将在game.js中进行
// const audioManager = new AudioManager();
// window.audioManager = audioManager;
