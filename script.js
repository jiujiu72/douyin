/**
 * 抖音网页版 - JavaScript 逻辑
 * 功能：登录注册、用户信息管理、视频播放、页面导航
 */

'use strict';

// ========================================
// 全局状态管理
// ========================================
const APP_STATE = {
    currentUser: null,
    users: [],
    videos: [],
    currentVideoIndex: 0,
    isPlaying: false,
    isMuted: true,
    videoControlsTimeout: null,
    swipeHintTimeout: null,
    likedVideos: new Set(),
    collectedVideos: new Set(),
    followedUsers: new Set()
};

// ========================================
// DOM 元素缓存
// ========================================
const DOM = {
    // 页面
    authPage: document.getElementById('auth-page'),
    mainPage: document.getElementById('main-page'),
    
    // 登录注册
    loginTab: document.querySelector('[data-tab="login"]'),
    registerTab: document.querySelector('[data-tab="register"]'),
    loginForm: document.getElementById('login-form'),
    registerForm: document.getElementById('register-form'),
    loginPhone: document.getElementById('login-phone'),
    loginPassword: document.getElementById('login-password'),
    registerPhone: document.getElementById('register-phone'),
    registerNickname: document.getElementById('register-nickname'),
    registerPassword: document.getElementById('register-password'),
    registerConfirm: document.getElementById('register-confirm'),
    loginError: document.getElementById('login-error'),
    registerError: document.getElementById('register-error'),
    agreeTerms: document.getElementById('agree-terms'),
    
    // 主页面导航
    homeLink: document.getElementById('home-link'),
    navItems: document.querySelectorAll('.nav-item'),
    contentSections: document.querySelectorAll('.content-section'),
    
    // 用户相关
    userButton: document.getElementById('user-button'),
    dropdownMenu: document.getElementById('dropdown-menu'),
    headerAvatar: document.getElementById('header-avatar'),
    headerNickname: document.getElementById('header-nickname'),
    profileLink: document.getElementById('profile-link'),
    logoutLink: document.getElementById('logout-link'),
    
    // 视频相关
    mainVideo: document.getElementById('main-video'),
    videoLoading: document.getElementById('video-loading'),
    videoPlayOverlay: document.getElementById('video-play-overlay'),
    videoControls: document.getElementById('video-controls'),
    playPauseBtn: document.getElementById('play-pause-btn'),
    playPauseIcon: document.getElementById('play-pause-icon'),
    volumeBtn: document.getElementById('volume-btn'),
    volumeIcon: document.getElementById('volume-icon'),
    fullscreenBtn: document.getElementById('fullscreen-btn'),
    progressBar: document.getElementById('progress-bar'),
    progressFill: document.getElementById('progress-fill'),
    progressThumb: document.getElementById('progress-thumb'),
    currentTime: document.getElementById('current-time'),
    totalTime: document.getElementById('total-time'),
    
    // 视频信息
    videoAuthorAvatar: document.getElementById('video-author-avatar'),
    videoAuthorName: document.getElementById('video-author-name'),
    videoDescription: document.getElementById('video-description'),
    musicName: document.getElementById('music-name'),
    followButton: document.getElementById('follow-button'),
    
    // 互动按钮
    likeButton: document.getElementById('like-button'),
    likeCount: document.getElementById('like-count'),
    commentButton: document.getElementById('comment-button'),
    commentCount: document.getElementById('comment-count'),
    shareButton: document.getElementById('share-button'),
    shareCount: document.getElementById('share-count'),
    collectionButton: document.getElementById('collection-button'),
    
    // 视频导航
    navUp: document.getElementById('nav-up'),
    navDown: document.getElementById('nav-down'),
    videoIndicators: document.getElementById('video-indicators'),
    swipeHint: document.getElementById('swipe-hint'),
    
    // 个人主页
    profilePage: document.getElementById('profile-page'),
    profileAvatar: document.getElementById('profile-avatar'),
    profileNickname: document.getElementById('profile-nickname'),
    profileGender: document.getElementById('profile-gender'),
    profileBirthday: document.getElementById('profile-birthday'),
    profileBio: document.getElementById('profile-bio'),
    statFollowing: document.getElementById('stat-following'),
    statFollowers: document.getElementById('stat-followers'),
    statLikes: document.getElementById('stat-likes'),
    editProfileButton: document.getElementById('edit-profile-button'),
    profileTabs: document.querySelectorAll('.profile-tabs .tab-item'),
    videoGrids: document.querySelectorAll('.video-grid'),
    
    // 编辑资料弹窗
    editModal: document.getElementById('edit-modal'),
    modalClose: document.getElementById('modal-close'),
    modalCancel: document.getElementById('modal-cancel'),
    modalSave: document.getElementById('modal-save'),
    editAvatarPreview: document.getElementById('edit-avatar-preview'),
    editAvatarUpload: document.getElementById('edit-avatar-upload'),
    editNickname: document.getElementById('edit-nickname'),
    editPhone: document.getElementById('edit-phone'),
    editGender: document.getElementById('edit-gender'),
    editBirthday: document.getElementById('edit-birthday'),
    editBio: document.getElementById('edit-bio'),
    
    // 其他弹窗
    commentModal: document.getElementById('comment-modal'),
    shareModal: document.getElementById('share-modal'),
    
    // Toast
    toastContainer: document.getElementById('toast-container'),
    loadingOverlay: document.getElementById('loading-overlay')
};

// ========================================
// 工具函数
// ========================================
const Utils = {
    // 格式化数字
    formatNumber(num) {
        if (num >= 100000000) {
            return (num / 100000000).toFixed(1) + '亿';
        } else if (num >= 10000) {
            return (num / 10000).toFixed(1) + 'w';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'k';
        }
        return num.toString();
    },
    
    // 格式化时间
    formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    },
    
    // 验证手机号
    validatePhone(phone) {
        const regex = /^1[3-9]\d{9}$/;
        return regex.test(phone);
    },
    
    // 验证密码
    validatePassword(password) {
        return password.length >= 6 && password.length <= 20;
    },
    
    // 验证昵称
    validateNickname(nickname) {
        return nickname.trim().length > 0 && nickname.length <= 20;
    },
    
    // 防抖
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    // 节流
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },
    
    // 生成唯一ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },
    
    // 深拷贝
    deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }
};

// ========================================
// 本地存储管理
// ========================================
const Storage = {
    keys: {
        USERS: 'douyin_users',
        CURRENT_USER: 'douyin_current_user',
        LIKED_VIDEOS: 'douyin_liked_videos',
        COLLECTED_VIDEOS: 'douyin_collected_videos',
        FOLLOWED_USERS: 'douyin_followed_users'
    },
    
    // 获取数据
    get(key, defaultValue = null) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultValue;
        } catch (e) {
            console.error('Storage get error:', e);
            return defaultValue;
        }
    },
    
    // 保存数据
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('Storage set error:', e);
            return false;
        }
    },
    
    // 移除数据
    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (e) {
            console.error('Storage remove error:', e);
            return false;
        }
    },
    
    // 加载所有数据
    loadAll() {
        APP_STATE.users = this.get(this.keys.USERS, []);
        APP_STATE.currentUser = this.get(this.keys.CURRENT_USER, null);
        APP_STATE.likedVideos = new Set(this.get(this.keys.LIKED_VIDEOS, []));
        APP_STATE.collectedVideos = new Set(this.get(this.keys.COLLECTED_VIDEOS, []));
        APP_STATE.followedUsers = new Set(this.get(this.keys.FOLLOWED_USERS, []));
    },
    
    // 保存用户数据
    saveUser(user) {
        const index = APP_STATE.users.findIndex(u => u.id === user.id);
        if (index !== -1) {
            APP_STATE.users[index] = { ...user };
        } else {
            APP_STATE.users.push({ ...user });
        }
        this.set(this.keys.USERS, APP_STATE.users);
        
        APP_STATE.currentUser = { ...user };
        this.set(this.keys.CURRENT_USER, APP_STATE.currentUser);
    },
    
    // 保存当前用户
    saveCurrentUser() {
        if (APP_STATE.currentUser) {
            this.set(this.keys.CURRENT_USER, APP_STATE.currentUser);
        }
    },
    
    // 保存喜欢视频
    saveLikedVideos() {
        this.set(this.keys.LIKED_VIDEOS, Array.from(APP_STATE.likedVideos));
    },
    
    // 保存收藏视频
    saveCollectedVideos() {
        this.set(this.keys.COLLECTED_VIDEOS, Array.from(APP_STATE.collectedVideos));
    },
    
    // 保存关注用户
    saveFollowedUsers() {
        this.set(this.keys.FOLLOWED_USERS, Array.from(APP_STATE.followedUsers));
    }
};

// ========================================
// Toast 提示
// ========================================
const Toast = {
    show(message, type = 'info', duration = 2000) {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        
        DOM.toastContainer.appendChild(toast);
        
        // 触发动画
        requestAnimationFrame(() => {
            toast.classList.add('show');
        });
        
        // 自动移除
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, duration);
    },
    
    success(message, duration) {
        this.show(message, 'success', duration);
    },
    
    error(message, duration) {
        this.show(message, 'error', duration);
    },
    
    info(message, duration) {
        this.show(message, 'info', duration);
    }
};

// ========================================
// 加载状态管理
// ========================================
const Loading = {
    show() {
        DOM.loadingOverlay.classList.remove('hidden');
    },
    
    hide() {
        DOM.loadingOverlay.classList.add('hidden');
    }
};

// ========================================
// 视频数据初始化
// ========================================
function initVideoData() {
    APP_STATE.videos = [
        {
            id: 'video_001',
            author: '美食达人小A',
            authorId: 'user_001',
            avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=beautiful%20young%20asian%20woman%20portrait%20professional&image_size=square',
            description: '今天教大家做一道超简单的家常菜，学会了记得点赞哦！#美食教程 #家常菜',
            music: '热门背景音乐 - 欢快版',
            likes: 123400,
            comments: 3200,
            shares: 12500,
            videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
            thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=delicious%20chinese%20food%20dish%20restaurant&image_size=square'
        },
        {
            id: 'video_002',
            author: '旅行博主小明',
            authorId: 'user_002',
            avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=handsome%20young%20asian%20man%20portrait%20casual&image_size=square',
            description: '这里的风景真的太美了！大家猜猜这是哪里？#旅行 #风景',
            music: '轻音乐 - 自然之声',
            likes: 85600,
            comments: 1500,
            shares: 8900,
            videoUrl: 'https://www.w3schools.com/html/movie.mp4',
            thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=beautiful%20sunset%20mountain%20landscape%20nature&image_size=square'
        },
        {
            id: 'video_003',
            author: '健身教练Lisa',
            authorId: 'user_003',
            avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fit%20athletic%20asian%20woman%20sportswear&image_size=square',
            description: '每天10分钟，轻松拥有马甲线！跟着我一起练起来～#健身 #减肥',
            music: '动感健身音乐',
            likes: 256800,
            comments: 5600,
            shares: 18700,
            videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
            thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=woman%20exercising%20gym%20workout%20fitness&image_size=square'
        },
        {
            id: 'video_004',
            author: '猫咪铲屎官',
            authorId: 'user_004',
            avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cute%20young%20asian%20woman%20smiling%20happy&image_size=square',
            description: '我家猫咪今天又卖萌了～大家看看它可爱吗？#萌宠 #猫咪',
            music: '可爱萌宠音乐',
            likes: 198700,
            comments: 8900,
            shares: 15600,
            videoUrl: 'https://www.w3schools.com/html/movie.mp4',
            thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cute%20orange%20cat%20playing%20toys%20funny&image_size=square'
        },
        {
            id: 'video_005',
            author: '搞笑段子手',
            authorId: 'user_005',
            avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=funny%20young%20asian%20man%20laughing%20humorous&image_size=square',
            description: '今天给大家讲个笑话，保证你笑到肚子疼！#搞笑 #段子',
            music: '欢快搞笑音乐',
            likes: 345600,
            comments: 12300,
            shares: 28900,
            videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
            thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=comedy%20show%20stage%20lights%20performance&image_size=square'
        }
    ];
}

// ========================================
// 页面导航管理
// ========================================
const Navigation = {
    // 显示登录页面
    showAuthPage() {
        DOM.authPage.classList.remove('hidden');
        DOM.mainPage.classList.add('hidden');
        
        // 重置表单
        DOM.loginForm.reset();
        DOM.registerForm.reset();
        DOM.loginError.classList.remove('show');
        DOM.registerError.classList.remove('show');
        
        // 默认显示登录标签
        this.switchAuthTab('login');
    },
    
    // 显示主页面
    showMainPage() {
        DOM.authPage.classList.add('hidden');
        DOM.mainPage.classList.remove('hidden');
        
        // 更新用户信息显示
        this.updateUserDisplay();
        
        // 初始化视频
        this.initVideoPlayer();
        
        // 显示视频指示器
        this.renderVideoIndicators();
    },
    
    // 切换登录注册标签
    switchAuthTab(tab) {
        const isLogin = tab === 'login';
        
        // 更新标签按钮状态
        DOM.loginTab.classList.toggle('active', isLogin);
        DOM.registerTab.classList.toggle('active', !isLogin);
        
        // 切换表单显示
        DOM.loginForm.classList.toggle('active', isLogin);
        DOM.registerForm.classList.toggle('active', !isLogin);
        
        // 清除错误信息
        DOM.loginError.classList.remove('show');
        DOM.registerError.classList.remove('show');
    },
    
    // 切换内容页面
    switchContentPage(pageId) {
        const targetPage = document.getElementById(`${pageId}-page`);
        
        if (!targetPage) return;
        
        // 更新导航按钮状态
        DOM.navItems.forEach(item => {
            const isActive = item.dataset.page === pageId;
            item.classList.toggle('active', isActive);
        });
        
        // 切换页面显示
        DOM.contentSections.forEach(section => {
            section.classList.toggle('active', section.id === `${pageId}-page`);
        });
        
        // 如果是推荐页面，确保视频播放
        if (pageId === 'recommend') {
            this.playCurrentVideo();
        }
    },
    
    // 切换个人主页标签
    switchProfileTab(tab) {
        const tabs = document.querySelectorAll('.profile-tabs .tab-item');
        const grids = {
            works: document.getElementById('works-grid'),
            likes: document.getElementById('likes-grid'),
            collections: document.getElementById('collections-grid')
        };
        
        // 更新标签状态
        tabs.forEach(t => {
            const isActive = t.dataset.tab === tab;
            t.classList.toggle('active', isActive);
        });
        
        // 切换网格显示
        Object.keys(grids).forEach(key => {
            grids[key].classList.toggle('hidden', key !== tab);
        });
    },
    
    // 更新用户信息显示
    updateUserDisplay() {
        const user = APP_STATE.currentUser;
        if (!user) return;
        
        // 导航栏
        if (user.avatar) {
            DOM.headerAvatar.src = user.avatar;
        }
        DOM.headerNickname.textContent = user.nickname || '用户';
        
        // 个人主页
        if (DOM.profileAvatar && user.avatar) {
            DOM.profileAvatar.src = user.avatar;
        }
        if (DOM.profileNickname) {
            DOM.profileNickname.textContent = user.nickname || '用户';
        }
        if (DOM.profileGender) {
            const genderMap = { 0: '保密', 1: '男', 2: '女' };
            DOM.profileGender.textContent = genderMap[user.gender] || '未设置';
        }
        if (DOM.profileBirthday) {
            DOM.profileBirthday.textContent = user.birthday || '未设置';
        }
        if (DOM.profileBio) {
            DOM.profileBio.textContent = user.bio || '这个人很懒，什么都没有留下...';
        }
        
        // 统计数据
        if (DOM.statFollowing) {
            DOM.statFollowing.textContent = user.following || 0;
        }
        if (DOM.statFollowers) {
            DOM.statFollowers.textContent = user.followers || 0;
        }
        if (DOM.statLikes) {
            DOM.statLikes.textContent = user.likes || 0;
        }
        
        // 编辑表单
        if (DOM.editAvatarPreview && user.avatar) {
            DOM.editAvatarPreview.src = user.avatar;
        }
        if (DOM.editNickname) {
            DOM.editNickname.value = user.nickname || '';
        }
        if (DOM.editPhone) {
            DOM.editPhone.value = user.phone || '';
        }
        if (DOM.editGender) {
            DOM.editGender.value = user.gender || 0;
        }
        if (DOM.editBirthday) {
            DOM.editBirthday.value = user.birthday || '';
        }
        if (DOM.editBio) {
            DOM.editBio.value = user.bio || '';
        }
    },
    
    // 初始化视频播放器
    initVideoPlayer() {
        const video = APP_STATE.videos[APP_STATE.currentVideoIndex];
        if (!video) return;
        
        // 设置视频源
        DOM.mainVideo.src = video.videoUrl;
        
        // 更新视频信息
        this.updateVideoInfo(video);
        
        // 更新互动按钮状态
        this.updateInteractionState(video.id, video.authorId);
        
        // 自动播放
        this.playCurrentVideo();
    },
    
    // 更新视频信息
    updateVideoInfo(video) {
        if (video.avatar) {
            DOM.videoAuthorAvatar.src = video.avatar;
        }
        DOM.videoAuthorName.textContent = video.author;
        DOM.videoDescription.textContent = video.description;
        DOM.musicName.textContent = video.music;
        DOM.likeCount.textContent = Utils.formatNumber(video.likes);
        DOM.commentCount.textContent = Utils.formatNumber(video.comments);
        DOM.shareCount.textContent = Utils.formatNumber(video.shares);
        
        // 更新指示器
        this.updateVideoIndicator();
    },
    
    // 更新互动按钮状态
    updateInteractionState(videoId, authorId) {
        // 点赞状态
        const isLiked = APP_STATE.likedVideos.has(videoId);
        DOM.likeButton.classList.toggle('liked', isLiked);
        
        // 收藏状态
        const isCollected = APP_STATE.collectedVideos.has(videoId);
        DOM.collectionButton.classList.toggle('collected', isCollected);
        
        // 关注状态
        const isFollowed = APP_STATE.followedUsers.has(authorId);
        DOM.followButton.classList.toggle('followed', isFollowed);
        if (isFollowed) {
            DOM.followButton.innerHTML = '<i class="fa fa-check"></i><span>已关注</span>';
        } else {
            DOM.followButton.innerHTML = '<i class="fa fa-plus"></i><span>关注</span>';
        }
    },
    
    // 更新视频指示器
    updateVideoIndicator() {
        const indicators = document.querySelectorAll('.video-indicators .indicator');
        indicators.forEach((indicator, index) => {
            indicator.classList.toggle('active', index === APP_STATE.currentVideoIndex);
        });
    },
    
    // 渲染视频指示器
    renderVideoIndicators() {
        DOM.videoIndicators.innerHTML = '';
        APP_STATE.videos.forEach((_, index) => {
            const indicator = document.createElement('div');
            indicator.className = `indicator ${index === APP_STATE.currentVideoIndex ? 'active' : ''}`;
            indicator.addEventListener('click', () => {
                this.switchToVideo(index);
            });
            DOM.videoIndicators.appendChild(indicator);
        });
    },
    
    // 切换视频
    switchToVideo(index) {
        if (index < 0 || index >= APP_STATE.videos.length) return;
        
        APP_STATE.currentVideoIndex = index;
        this.initVideoPlayer();
    },
    
    // 切换到下一个视频
    nextVideo() {
        const nextIndex = (APP_STATE.currentVideoIndex + 1) % APP_STATE.videos.length;
        this.switchToVideo(nextIndex);
    },
    
    // 切换到上一个视频
    prevVideo() {
        const prevIndex = (APP_STATE.currentVideoIndex - 1 + APP_STATE.videos.length) % APP_STATE.videos.length;
        this.switchToVideo(prevIndex);
    },
    
    // 播放当前视频
    playCurrentVideo() {
        try {
            const playPromise = DOM.mainVideo.play();
            if (playPromise !== undefined) {
                playPromise.then(() => {
                    APP_STATE.isPlaying = true;
                    this.updatePlayPauseButton();
                    DOM.videoPlayOverlay.classList.remove('show');
                }).catch(e => {
                    console.log('Video autoplay prevented:', e);
                    APP_STATE.isPlaying = false;
                    this.updatePlayPauseButton();
                    DOM.videoPlayOverlay.classList.add('show');
                });
            }
        } catch (e) {
            console.log('Video play error:', e);
        }
    },
    
    // 暂停当前视频
    pauseCurrentVideo() {
        DOM.mainVideo.pause();
        APP_STATE.isPlaying = false;
        this.updatePlayPauseButton();
        DOM.videoPlayOverlay.classList.add('show');
    },
    
    // 切换播放/暂停
    togglePlayPause() {
        if (APP_STATE.isPlaying) {
            this.pauseCurrentVideo();
        } else {
            this.playCurrentVideo();
        }
    },
    
    // 更新播放/暂停按钮
    updatePlayPauseButton() {
        if (APP_STATE.isPlaying) {
            DOM.playPauseIcon.className = 'fa fa-pause';
        } else {
            DOM.playPauseIcon.className = 'fa fa-play';
        }
    },
    
    // 切换静音
    toggleMute() {
        APP_STATE.isMuted = !APP_STATE.isMuted;
        DOM.mainVideo.muted = APP_STATE.isMuted;
        
        if (APP_STATE.isMuted) {
            DOM.volumeIcon.className = 'fa fa-volume-off';
        } else {
            DOM.volumeIcon.className = 'fa fa-volume-up';
        }
    },
    
    // 全屏切换
    toggleFullscreen() {
        const videoContainer = DOM.mainVideo.parentElement;
        
        if (!document.fullscreenElement) {
            if (videoContainer.requestFullscreen) {
                videoContainer.requestFullscreen();
            } else if (videoContainer.webkitRequestFullscreen) {
                videoContainer.webkitRequestFullscreen();
            } else if (videoContainer.msRequestFullscreen) {
                videoContainer.msRequestFullscreen();
            }
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            } else if (document.msExitFullscreen) {
                document.msExitFullscreen();
            }
        }
    },
    
    // 显示视频控制栏
    showVideoControls() {
        DOM.videoControls.classList.add('show');
        
        // 清除之前的超时
        if (APP_STATE.videoControlsTimeout) {
            clearTimeout(APP_STATE.videoControlsTimeout);
        }
        
        // 3秒后隐藏
        APP_STATE.videoControlsTimeout = setTimeout(() => {
            if (APP_STATE.isPlaying) {
                DOM.videoControls.classList.remove('show');
            }
        }, 3000);
    }
};

// ========================================
// 用户认证管理
// ========================================
const Auth = {
    // 登录
    login(phone, password) {
        // 验证手机号
        if (!Utils.validatePhone(phone)) {
            DOM.loginError.textContent = '请输入正确的手机号';
            DOM.loginError.classList.add('show');
            return false;
        }
        
        // 验证密码
        if (!password) {
            DOM.loginError.textContent = '请输入密码';
            DOM.loginError.classList.add('show');
            return false;
        }
        
        // 查找用户
        const user = APP_STATE.users.find(u => u.phone === phone && u.password === password);
        
        if (!user) {
            DOM.loginError.textContent = '手机号或密码错误';
            DOM.loginError.classList.add('show');
            return false;
        }
        
        // 保存用户信息
        Storage.saveUser(user);
        
        // 显示主页面
        Navigation.showMainPage();
        
        Toast.success('登录成功！');
        return true;
    },
    
    // 注册
    register(phone, nickname, password, confirmPassword) {
        // 验证手机号
        if (!Utils.validatePhone(phone)) {
            DOM.registerError.textContent = '请输入正确的手机号';
            DOM.registerError.classList.add('show');
            return false;
        }
        
        // 验证昵称
        if (!Utils.validateNickname(nickname)) {
            DOM.registerError.textContent = '请输入有效的昵称（1-20个字符）';
            DOM.registerError.classList.add('show');
            return false;
        }
        
        // 验证密码
        if (!Utils.validatePassword(password)) {
            DOM.registerError.textContent = '密码长度应为6-20位';
            DOM.registerError.classList.add('show');
            return false;
        }
        
        // 验证确认密码
        if (password !== confirmPassword) {
            DOM.registerError.textContent = '两次输入的密码不一致';
            DOM.registerError.classList.add('show');
            return false;
        }
        
        // 验证协议勾选
        if (!DOM.agreeTerms.checked) {
            DOM.registerError.textContent = '请阅读并同意用户协议和隐私政策';
            DOM.registerError.classList.add('show');
            return false;
        }
        
        // 检查手机号是否已注册
        if (APP_STATE.users.some(u => u.phone === phone)) {
            DOM.registerError.textContent = '该手机号已被注册';
            DOM.registerError.classList.add('show');
            return false;
        }
        
        // 创建新用户
        const newUser = {
            id: Utils.generateId(),
            phone: phone,
            password: password,
            nickname: nickname.trim(),
            avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20minimalist%20user%20avatar%20icon%20blue&image_size=square',
            bio: '',
            gender: 0,
            birthday: '',
            following: 0,
            followers: 0,
            likes: 0,
            createdAt: new Date().toISOString()
        };
        
        // 保存用户
        Storage.saveUser(newUser);
        
        // 显示主页面
        Navigation.showMainPage();
        
        Toast.success('注册成功！');
        return true;
    },
    
    // 退出登录
    logout() {
        // 清除当前用户
        APP_STATE.currentUser = null;
        Storage.remove(Storage.keys.CURRENT_USER);
        
        // 显示登录页面
        Navigation.showAuthPage();
        
        Toast.info('已退出登录');
    },
    
    // 更新用户信息
    updateUserInfo(data) {
        const user = APP_STATE.currentUser;
        if (!user) return false;
        
        // 验证手机号
        if (data.phone && !Utils.validatePhone(data.phone)) {
            Toast.error('请输入正确的手机号');
            return false;
        }
        
        // 检查手机号是否被其他用户使用
        if (data.phone && data.phone !== user.phone) {
            const phoneExists = APP_STATE.users.some(u => 
                u.id !== user.id && u.phone === data.phone
            );
            if (phoneExists) {
                Toast.error('该手机号已被使用');
                return false;
            }
        }
        
        // 更新用户信息
        if (data.nickname !== undefined) user.nickname = data.nickname.trim();
        if (data.phone !== undefined) user.phone = data.phone;
        if (data.bio !== undefined) user.bio = data.bio;
        if (data.gender !== undefined) user.gender = parseInt(data.gender);
        if (data.birthday !== undefined) user.birthday = data.birthday;
        if (data.avatar !== undefined) user.avatar = data.avatar;
        
        // 保存用户
        Storage.saveUser(user);
        
        // 更新显示
        Navigation.updateUserDisplay();
        
        return true;
    }
};

// ========================================
// 互动管理
// ========================================
const Interaction = {
    // 点赞/取消点赞
    toggleLike() {
        const video = APP_STATE.videos[APP_STATE.currentVideoIndex];
        if (!video) return;
        
        const videoId = video.id;
        const isLiked = APP_STATE.likedVideos.has(videoId);
        
        if (isLiked) {
            // 取消点赞
            APP_STATE.likedVideos.delete(videoId);
            video.likes = Math.max(0, video.likes - 1);
            DOM.likeButton.classList.remove('liked');
        } else {
            // 点赞
            APP_STATE.likedVideos.add(videoId);
            video.likes += 1;
            DOM.likeButton.classList.add('liked');
            
            // 添加点赞动画效果
            this.addLikeAnimation();
        }
        
        // 更新显示
        DOM.likeCount.textContent = Utils.formatNumber(video.likes);
        
        // 保存到本地存储
        Storage.saveLikedVideos();
    },
    
    // 收藏/取消收藏
    toggleCollection() {
        const video = APP_STATE.videos[APP_STATE.currentVideoIndex];
        if (!video) return;
        
        const videoId = video.id;
        const isCollected = APP_STATE.collectedVideos.has(videoId);
        
        if (isCollected) {
            // 取消收藏
            APP_STATE.collectedVideos.delete(videoId);
            DOM.collectionButton.classList.remove('collected');
            Toast.info('已取消收藏');
        } else {
            // 收藏
            APP_STATE.collectedVideos.add(videoId);
            DOM.collectionButton.classList.add('collected');
            Toast.success('收藏成功');
        }
        
        // 保存到本地存储
        Storage.saveCollectedVideos();
    },
    
    // 关注/取消关注
    toggleFollow() {
        const video = APP_STATE.videos[APP_STATE.currentVideoIndex];
        if (!video) return;
        
        const authorId = video.authorId;
        const isFollowed = APP_STATE.followedUsers.has(authorId);
        
        if (isFollowed) {
            // 取消关注
            APP_STATE.followedUsers.delete(authorId);
            DOM.followButton.classList.remove('followed');
            DOM.followButton.innerHTML = '<i class="fa fa-plus"></i><span>关注</span>';
            Toast.info('已取消关注');
        } else {
            // 关注
            APP_STATE.followedUsers.add(authorId);
            DOM.followButton.classList.add('followed');
            DOM.followButton.innerHTML = '<i class="fa fa-check"></i><span>已关注</span>';
            Toast.success('关注成功');
        }
        
        // 保存到本地存储
        Storage.saveFollowedUsers();
    },
    
    // 点赞动画效果
    addLikeAnimation() {
        const likeBtn = DOM.likeButton;
        
        // 创建点赞效果元素
        const effect = document.createElement('div');
        effect.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 40px;
            color: var(--primary-color);
            opacity: 0;
            pointer-events: none;
            animation: likePopup 0.6s ease-out;
        `;
        effect.textContent = '❤';
        
        // 添加动画样式
        if (!document.getElementById('like-animation-style')) {
            const style = document.createElement('style');
            style.id = 'like-animation-style';
            style.textContent = `
                @keyframes likePopup {
                    0% { transform: translate(-50%, -50%) scale(0.5); opacity: 0; }
                    50% { transform: translate(-50%, -100%) scale(1.2); opacity: 1; }
                    100% { transform: translate(-50%, -150%) scale(1); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
        
        likeBtn.appendChild(effect);
        
        // 动画结束后移除
        setTimeout(() => {
            effect.remove();
        }, 600);
    },
    
    // 打开评论弹窗
    openCommentModal() {
        DOM.commentModal.classList.add('show');
    },
    
    // 关闭评论弹窗
    closeCommentModal() {
        DOM.commentModal.classList.remove('show');
    },
    
    // 打开分享弹窗
    openShareModal() {
        DOM.shareModal.classList.add('show');
    },
    
    // 关闭分享弹窗
    closeShareModal() {
        DOM.shareModal.classList.remove('show');
    }
};

// ========================================
// 弹窗管理
// ========================================
const Modal = {
    // 打开编辑资料弹窗
    openEditModal() {
        // 确保表单数据是最新的
        Navigation.updateUserDisplay();
        DOM.editModal.classList.add('show');
    },
    
    // 关闭编辑资料弹窗
    closeEditModal() {
        DOM.editModal.classList.remove('show');
    },
    
    // 保存编辑资料
    saveProfile() {
        const data = {
            nickname: DOM.editNickname.value,
            phone: DOM.editPhone.value,
            gender: DOM.editGender.value,
            birthday: DOM.editBirthday.value,
            bio: DOM.editBio.value
        };
        
        const success = Auth.updateUserInfo(data);
        
        if (success) {
            this.closeEditModal();
            Toast.success('资料修改成功');
        }
    },
    
    // 处理头像上传
    handleAvatarUpload(file) {
        if (!file) return;
        
        // 验证文件类型
        if (!file.type.startsWith('image/')) {
            Toast.error('请选择图片文件');
            return;
        }
        
        // 验证文件大小（最大 5MB）
        if (file.size > 5 * 1024 * 1024) {
            Toast.error('图片大小不能超过5MB');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            const imgData = e.target.result;
            
            // 更新预览
            DOM.editAvatarPreview.src = imgData;
            
            // 立即更新用户头像
            Auth.updateUserInfo({ avatar: imgData });
            
            Toast.success('头像更新成功');
        };
        reader.readAsDataURL(file);
    }
};

// ========================================
// 事件绑定
// ========================================
function bindEvents() {
    // 登录注册标签切换
    DOM.loginTab.addEventListener('click', () => Navigation.switchAuthTab('login'));
    DOM.registerTab.addEventListener('click', () => Navigation.switchAuthTab('register'));
    
    // 密码显示切换
    document.querySelectorAll('.toggle-password').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.dataset.target;
            const input = document.getElementById(targetId);
            const icon = btn.querySelector('i');
            
            if (input.type === 'password') {
                input.type = 'text';
                icon.className = 'fa fa-eye-slash';
            } else {
                input.type = 'password';
                icon.className = 'fa fa-eye';
            }
        });
    });
    
    // 登录表单提交
    DOM.loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        Auth.login(DOM.loginPhone.value, DOM.loginPassword.value);
    });
    
    // 注册表单提交
    DOM.registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        Auth.register(
            DOM.registerPhone.value,
            DOM.registerNickname.value,
            DOM.registerPassword.value,
            DOM.registerConfirm.value
        );
    });
    
    // 导航按钮点击
    DOM.navItems.forEach(item => {
        item.addEventListener('click', () => {
            Navigation.switchContentPage(item.dataset.page);
        });
    });
    
    // 主页Logo点击
    DOM.homeLink.addEventListener('click', () => {
        Navigation.switchContentPage('recommend');
    });
    
    // 用户下拉菜单
    DOM.userButton.addEventListener('click', (e) => {
        e.stopPropagation();
        DOM.userButton.classList.toggle('open');
        DOM.dropdownMenu.classList.toggle('show');
    });
    
    // 点击外部关闭下拉菜单
    document.addEventListener('click', () => {
        DOM.userButton.classList.remove('open');
        DOM.dropdownMenu.classList.remove('show');
    });
    
    // 个人主页链接
    DOM.profileLink.addEventListener('click', () => {
        Navigation.switchContentPage('profile');
        DOM.dropdownMenu.classList.remove('show');
        DOM.userButton.classList.remove('open');
    });
    
    // 退出登录
    DOM.logoutLink.addEventListener('click', () => {
        Auth.logout();
    });
    
    // 视频播放控制
    DOM.mainVideo.addEventListener('click', () => {
        Navigation.togglePlayPause();
    });
    
    DOM.mainVideo.addEventListener('play', () => {
        APP_STATE.isPlaying = true;
        Navigation.updatePlayPauseButton();
        DOM.videoPlayOverlay.classList.remove('show');
    });
    
    DOM.mainVideo.addEventListener('pause', () => {
        APP_STATE.isPlaying = false;
        Navigation.updatePlayPauseButton();
        DOM.videoPlayOverlay.classList.add('show');
    });
    
    DOM.mainVideo.addEventListener('timeupdate', () => {
        const video = DOM.mainVideo;
        const progress = (video.currentTime / video.duration) * 100;
        DOM.progressFill.style.width = `${progress}%`;
        DOM.progressThumb.style.left = `${progress}%`;
        DOM.currentTime.textContent = Utils.formatTime(video.currentTime);
    });
    
    DOM.mainVideo.addEventListener('loadedmetadata', () => {
        DOM.totalTime.textContent = Utils.formatTime(DOM.mainVideo.duration);
    });
    
    DOM.mainVideo.addEventListener('waiting', () => {
        DOM.videoLoading.classList.add('show');
    });
    
    DOM.mainVideo.addEventListener('playing', () => {
        DOM.videoLoading.classList.remove('show');
    });
    
    // 播放/暂停按钮
    DOM.playPauseBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        Navigation.togglePlayPause();
    });
    
    // 音量按钮
    DOM.volumeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        Navigation.toggleMute();
    });
    
    // 全屏按钮
    DOM.fullscreenBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        Navigation.toggleFullscreen();
    });
    
    // 进度条点击
    DOM.progressBar.addEventListener('click', (e) => {
        e.stopPropagation();
        const rect = DOM.progressBar.getBoundingClientRect();
        const pos = (e.clientX - rect.left) / rect.width;
        DOM.mainVideo.currentTime = pos * DOM.mainVideo.duration;
    });
    
    // 视频区域鼠标移动显示控制栏
    const videoContainer = DOM.mainVideo.parentElement;
    videoContainer.addEventListener('mousemove', Utils.throttle(() => {
        Navigation.showVideoControls();
    }, 100));
    
    videoContainer.addEventListener('mouseleave', () => {
        if (APP_STATE.isPlaying) {
            DOM.videoControls.classList.remove('show');
        }
    });
    
    // 视频导航按钮
    DOM.navUp.addEventListener('click', () => Navigation.prevVideo());
    DOM.navDown.addEventListener('click', () => Navigation.nextVideo());
    
    // 互动按钮
    DOM.likeButton.addEventListener('click', () => Interaction.toggleLike());
    DOM.collectionButton.addEventListener('click', () => Interaction.toggleCollection());
    DOM.followButton.addEventListener('click', () => Interaction.toggleFollow());
    DOM.commentButton.addEventListener('click', () => Interaction.openCommentModal());
    DOM.shareButton.addEventListener('click', () => Interaction.openShareModal());
    
    // 个人主页标签切换
    DOM.profileTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            Navigation.switchProfileTab(tab.dataset.tab);
        });
    });
    
    // 编辑资料按钮
    DOM.editProfileButton.addEventListener('click', () => Modal.openEditModal());
    
    // 编辑资料弹窗
    DOM.modalClose.addEventListener('click', () => Modal.closeEditModal());
    DOM.modalCancel.addEventListener('click', () => Modal.closeEditModal());
    DOM.modalSave.addEventListener('click', () => Modal.saveProfile());
    
    // 点击遮罩关闭弹窗
    DOM.editModal.addEventListener('click', (e) => {
        if (e.target === DOM.editModal) {
            Modal.closeEditModal();
        }
    });
    
    // 头像上传
    DOM.editAvatarUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        Modal.handleAvatarUpload(file);
        // 重置input以便可以再次选择同一文件
        e.target.value = '';
    });
    
    // 键盘事件
    document.addEventListener('keydown', (e) => {
        // 只在推荐页面处理
        const recommendPage = document.getElementById('recommend-page');
        if (!recommendPage.classList.contains('active')) return;
        
        switch (e.key) {
            case ' ':
                e.preventDefault();
                Navigation.togglePlayPause();
                break;
            case 'ArrowUp':
                e.preventDefault();
                Navigation.prevVideo();
                break;
            case 'ArrowDown':
                e.preventDefault();
                Navigation.nextVideo();
                break;
            case 'ArrowLeft':
                e.preventDefault();
                DOM.mainVideo.currentTime = Math.max(0, DOM.mainVideo.currentTime - 5);
                break;
            case 'ArrowRight':
                e.preventDefault();
                DOM.mainVideo.currentTime = Math.min(DOM.mainVideo.duration, DOM.mainVideo.currentTime + 5);
                break;
            case 'f':
                e.preventDefault();
                Navigation.toggleFullscreen();
                break;
            case 'm':
                e.preventDefault();
                Navigation.toggleMute();
                break;
        }
    });
    
    // 触摸滑动事件
    let touchStartY = 0;
    let touchStartX = 0;
    let touchStartTime = 0;
    
    videoContainer.addEventListener('touchstart', (e) => {
        touchStartY = e.touches[0].clientY;
        touchStartX = e.touches[0].clientX;
        touchStartTime = Date.now();
    });
    
    videoContainer.addEventListener('touchend', (e) => {
        const touchEndY = e.changedTouches[0].clientY;
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndTime = Date.now();
        
        const deltaY = touchEndY - touchStartY;
        const deltaX = touchEndX - touchStartX;
        const deltaTime = touchEndTime - touchStartTime;
        
        // 点击检测
        if (Math.abs(deltaY) < 10 && Math.abs(deltaX) < 10 && deltaTime < 300) {
            Navigation.togglePlayPause();
            return;
        }
        
        // 垂直滑动检测
        if (Math.abs(deltaY) > Math.abs(deltaX) && Math.abs(deltaY) > 50) {
            if (deltaY > 0) {
                // 向下滑动 -> 上一个视频
                Navigation.prevVideo();
            } else {
                // 向上滑动 -> 下一个视频
                Navigation.nextVideo();
            }
        }
    });
    
    // 移动端导航按钮
    document.querySelectorAll('.mobile-nav-item').forEach(item => {
        item.addEventListener('click', () => {
            const page = item.dataset.page;
            if (page === 'recommend' || page === 'follow' || page === 'profile') {
                Navigation.switchContentPage(page);
                
                // 更新移动端导航状态
                document.querySelectorAll('.mobile-nav-item').forEach(i => {
                    i.classList.toggle('active', i === item);
                });
            }
        });
    });
    
    // 关闭弹窗按钮
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', () => {
            const modal = btn.closest('.modal');
            if (modal) {
                modal.classList.remove('show');
            }
        });
    });
    
    // 点击分享选项
    document.querySelectorAll('.share-option').forEach(option => {
        option.addEventListener('click', () => {
            Toast.info('分享功能开发中...');
            Interaction.closeShareModal();
        });
    });
}

// ========================================
// 应用初始化
// ========================================
function initApp() {
    console.log('抖音网页版初始化...');
    
    // 加载本地存储数据
    Storage.loadAll();
    
    // 初始化视频数据
    initVideoData();
    
    // 绑定事件
    bindEvents();
    
    // 检查登录状态
    if (APP_STATE.currentUser) {
        console.log('已登录用户:', APP_STATE.currentUser.nickname);
        Navigation.showMainPage();
    } else {
        console.log('未登录，显示登录页面');
        Navigation.showAuthPage();
    }
    
    // 隐藏滑动提示
    setTimeout(() => {
        if (DOM.swipeHint) {
            DOM.swipeHint.style.display = 'none';
        }
    }, 5000);
    
    console.log('初始化完成！');
}

// 页面加载完成后初始化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}
