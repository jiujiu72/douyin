// 抖音网页版 JavaScript 逻辑

// 模拟用户数据存储
let currentUser = null;
let users = JSON.parse(localStorage.getItem('douyin_users')) || [];

// 模拟视频数据
const videos = [
    {
        id: 1,
        author: '美食达人小A',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=beautiful%20young%20woman%20portrait&image_size=square',
        description: '今天教大家做一道超简单的家常菜，学会了记得点赞哦！#美食教程 #家常菜',
        music: '热门背景音乐 - 欢快版',
        likes: 123400,
        comments: 3200,
        shares: 12500,
        videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4'
    },
    {
        id: 2,
        author: '旅行博主小明',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=handsome%20young%20man%20portrait&image_size=square',
        description: '这里的风景真的太美了！大家猜猜这是哪里？#旅行 #风景',
        music: '轻音乐 - 自然之声',
        likes: 85600,
        comments: 1500,
        shares: 8900,
        videoUrl: 'https://www.w3schools.com/html/movie.mp4'
    },
    {
        id: 3,
        author: '健身教练Lisa',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fit%20woman%20portrait&image_size=square',
        description: '每天10分钟，轻松拥有马甲线！跟着我一起练起来～#健身 #减肥',
        music: '动感健身音乐',
        likes: 256800,
        comments: 5600,
        shares: 18700,
        videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4'
    },
    {
        id: 4,
        author: '猫咪铲屎官',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cute%20woman%20portrait&image_size=square',
        description: '我家猫咪今天又卖萌了～大家看看它可爱吗？#萌宠 #猫咪',
        music: '可爱萌宠音乐',
        likes: 198700,
        comments: 8900,
        shares: 15600,
        videoUrl: 'https://www.w3schools.com/html/movie.mp4'
    },
    {
        id: 5,
        author: '搞笑段子手',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=funny%20man%20portrait&image_size=square',
        description: '今天给大家讲个笑话，保证你笑到肚子疼！#搞笑 #段子',
        music: '欢快搞笑音乐',
        likes: 345600,
        comments: 12300,
        shares: 28900,
        videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4'
    }
];

let currentVideoIndex = 0;

// DOM 元素
const loginPage = document.getElementById('login-page');
const mainPage = document.getElementById('main-page');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const loginError = document.getElementById('login-error');
const registerError = document.getElementById('register-error');
const tabBtns = document.querySelectorAll('.tab-btn');

// 主页面元素
const recommendPage = document.getElementById('recommend-page');
const profilePage = document.getElementById('profile-page');
const profileLink = document.getElementById('profile-link');
const logoutLink = document.getElementById('logout-link');
const logoSmall = document.querySelector('.logo-small');
const editProfileBtn = document.getElementById('edit-profile-btn');
const editProfileModal = document.getElementById('edit-profile-modal');
const modalClose = document.getElementById('modal-close');
const cancelEdit = document.getElementById('cancel-edit');
const editProfileForm = document.getElementById('edit-profile-form');

// 视频元素
const currentVideo = document.getElementById('current-video');
const likeBtn = document.querySelector('.like-btn');
const likeCount = document.getElementById('like-count');
const downArrow = document.querySelector('.down-arrow');
const upArrow = document.querySelector('.up-arrow');
const indicators = document.querySelectorAll('.indicator');

// 格式化数字
function formatNumber(num) {
    if (num >= 10000) {
        return (num / 10000).toFixed(1) + 'w';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
}

// 更新视频显示
function updateVideoDisplay() {
    const video = videos[currentVideoIndex];
    
    // 更新视频源
    currentVideo.src = video.videoUrl;
    
    // 更新视频信息
    document.getElementById('video-author-avatar').src = video.avatar;
    document.getElementById('video-author-name').textContent = video.author;
    document.getElementById('video-description').textContent = video.description;
    document.getElementById('music-name').textContent = video.music;
    likeCount.textContent = formatNumber(video.likes);
    document.getElementById('comment-count').textContent = formatNumber(video.comments);
    document.getElementById('share-count').textContent = formatNumber(video.shares);
    
    // 更新指示器
    indicators.forEach((indicator, index) => {
        if (index === currentVideoIndex) {
            indicator.classList.add('active');
        } else {
            indicator.classList.remove('active');
        }
    });
    
    // 重置点赞状态
    likeBtn.classList.remove('liked');
}

// 切换视频
function switchVideo(direction) {
    if (direction === 'down') {
        currentVideoIndex = (currentVideoIndex + 1) % videos.length;
    } else {
        currentVideoIndex = (currentVideoIndex - 1 + videos.length) % videos.length;
    }
    updateVideoDisplay();
}

// 切换登录注册标签
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // 移除所有活动状态
        tabBtns.forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.auth-form').forEach(f => f.classList.add('hidden'));
        
        // 设置当前活动状态
        btn.classList.add('active');
        const tab = btn.dataset.tab;
        document.getElementById(`${tab}-form`).classList.remove('hidden');
        
        // 清除错误信息
        loginError.textContent = '';
        registerError.textContent = '';
    });
});

// 登录表单提交
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const phone = document.getElementById('login-phone').value;
    const password = document.getElementById('login-password').value;
    
    // 验证手机号格式
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
        loginError.textContent = '请输入正确的手机号';
        return;
    }
    
    // 查找用户
    const user = users.find(u => u.phone === phone && u.password === password);
    
    if (user) {
        // 登录成功
        currentUser = user;
        localStorage.setItem('douyin_current_user', JSON.stringify(user));
        showMainPage();
    } else {
        // 登录失败
        loginError.textContent = '手机号或密码错误';
    }
});

// 注册表单提交
registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const phone = document.getElementById('register-phone').value;
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;
    const nickname = document.getElementById('register-nickname').value;
    
    // 验证手机号格式
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
        registerError.textContent = '请输入正确的手机号';
        return;
    }
    
    // 验证密码
    if (password.length < 6) {
        registerError.textContent = '密码长度至少6位';
        return;
    }
    
    if (password !== confirmPassword) {
        registerError.textContent = '两次输入的密码不一致';
        return;
    }
    
    // 检查手机号是否已注册
    if (users.some(u => u.phone === phone)) {
        registerError.textContent = '该手机号已被注册';
        return;
    }
    
    // 创建新用户
    const newUser = {
        id: Date.now(),
        phone: phone,
        password: password,
        nickname: nickname,
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar&image_size=square',
        bio: '这个人很懒，什么都没写...',
        gender: 0,
        birthday: '',
        following: 123,
        followers: 456,
        likes: 789
    };
    
    // 保存用户
    users.push(newUser);
    localStorage.setItem('douyin_users', JSON.stringify(users));
    
    // 自动登录
    currentUser = newUser;
    localStorage.setItem('douyin_current_user', JSON.stringify(currentUser));
    
    showMainPage();
});

// 显示主页面
function showMainPage() {
    loginPage.classList.add('hidden');
    mainPage.classList.remove('hidden');
    mainPage.classList.add('active');
    
    // 更新用户信息显示
    updateUserDisplay();
    
    // 初始化视频
    updateVideoDisplay();
}

// 显示登录页面
function showLoginPage() {
    mainPage.classList.add('hidden');
    mainPage.classList.remove('active');
    loginPage.classList.remove('hidden');
    loginPage.classList.add('active');
    
    // 清除表单数据
    loginForm.reset();
    registerForm.reset();
    loginError.textContent = '';
    registerError.textContent = '';
}

// 更新用户信息显示
function updateUserDisplay() {
    if (!currentUser) return;
    
    // 导航栏
    document.getElementById('header-img').src = currentUser.avatar;
    document.getElementById('nickname-display').textContent = currentUser.nickname;
    
    // 个人资料页面
    document.getElementById('profile-avatar-img').src = currentUser.avatar;
    document.getElementById('profile-nickname').textContent = currentUser.nickname;
    document.getElementById('profile-bio').textContent = currentUser.bio;
    
    // 编辑资料表单
    document.getElementById('edit-avatar-preview').src = currentUser.avatar;
    document.getElementById('edit-nickname').value = currentUser.nickname;
    document.getElementById('edit-phone').value = currentUser.phone;
    document.getElementById('edit-bio').value = currentUser.bio;
    document.getElementById('edit-gender').value = currentUser.gender;
    document.getElementById('edit-birthday').value = currentUser.birthday;
}

// 页面切换
logoSmall.addEventListener('click', () => {
    recommendPage.classList.remove('hidden');
    recommendPage.classList.add('active');
    profilePage.classList.add('hidden');
    profilePage.classList.remove('active');
});

profileLink.addEventListener('click', () => {
    recommendPage.classList.add('hidden');
    recommendPage.classList.remove('active');
    profilePage.classList.remove('hidden');
    profilePage.classList.add('active');
});

// 退出登录
logoutLink.addEventListener('click', () => {
    currentUser = null;
    localStorage.removeItem('douyin_current_user');
    showLoginPage();
});

// 编辑资料弹窗
editProfileBtn.addEventListener('click', () => {
    editProfileModal.classList.remove('hidden');
    editProfileModal.classList.add('active');
});

modalClose.addEventListener('click', () => {
    editProfileModal.classList.add('hidden');
    editProfileModal.classList.remove('active');
});

cancelEdit.addEventListener('click', () => {
    editProfileModal.classList.add('hidden');
    editProfileModal.classList.remove('active');
});

// 点击遮罩层关闭弹窗
editProfileModal.addEventListener('click', (e) => {
    if (e.target === editProfileModal) {
        editProfileModal.classList.add('hidden');
        editProfileModal.classList.remove('active');
    }
});

// 头像预览处理
const avatarInput = document.getElementById('avatar-input');
const editAvatarInput = document.getElementById('edit-avatar-input');

avatarInput.addEventListener('change', handleAvatarChange);
editAvatarInput.addEventListener('change', handleEditAvatarChange);

function handleAvatarChange(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const imgData = e.target.result;
            currentUser.avatar = imgData;
            updateUserDisplay();
            saveUserData();
        };
        reader.readAsDataURL(file);
    }
}

function handleEditAvatarChange(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const imgData = e.target.result;
            document.getElementById('edit-avatar-preview').src = imgData;
        };
        reader.readAsDataURL(file);
    }
}

// 保存用户数据
function saveUserData() {
    // 更新用户列表
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex] = currentUser;
        localStorage.setItem('douyin_users', JSON.stringify(users));
    }
    localStorage.setItem('douyin_current_user', JSON.stringify(currentUser));
}

// 编辑资料表单提交
editProfileForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const nickname = document.getElementById('edit-nickname').value;
    const phone = document.getElementById('edit-phone').value;
    const bio = document.getElementById('edit-bio').value;
    const gender = parseInt(document.getElementById('edit-gender').value);
    const birthday = document.getElementById('edit-birthday').value;
    
    // 验证手机号格式
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
        alert('请输入正确的手机号');
        return;
    }
    
    // 检查手机号是否被其他用户使用
    if (users.some(u => u.phone === phone && u.id !== currentUser.id)) {
        alert('该手机号已被使用');
        return;
    }
    
    // 更新用户信息
    currentUser.nickname = nickname;
    currentUser.phone = phone;
    currentUser.bio = bio;
    currentUser.gender = gender;
    currentUser.birthday = birthday;
    
    // 更新头像（如果有更改）
    const editAvatarPreview = document.getElementById('edit-avatar-preview');
    if (editAvatarPreview.src !== currentUser.avatar) {
        currentUser.avatar = editAvatarPreview.src;
    }
    
    // 保存数据
    saveUserData();
    
    // 更新显示
    updateUserDisplay();
    
    // 关闭弹窗
    editProfileModal.classList.add('hidden');
    editProfileModal.classList.remove('active');
    
    alert('资料修改成功！');
});

// 视频交互
likeBtn.addEventListener('click', () => {
    if (likeBtn.classList.contains('liked')) {
        likeBtn.classList.remove('liked');
        videos[currentVideoIndex].likes--;
    } else {
        likeBtn.classList.add('liked');
        videos[currentVideoIndex].likes++;
    }
    likeCount.textContent = formatNumber(videos[currentVideoIndex].likes);
});

// 视频导航
downArrow.addEventListener('click', () => switchVideo('down'));
upArrow.addEventListener('click', () => switchVideo('up'));

// 点击指示器切换视频
indicators.forEach((indicator, index) => {
    indicator.addEventListener('click', () => {
        currentVideoIndex = index;
        updateVideoDisplay();
    });
});

// 键盘导航
document.addEventListener('keydown', (e) => {
    if (mainPage.classList.contains('active') && recommendPage.classList.contains('active')) {
        if (e.key === 'ArrowDown') {
            switchVideo('down');
        } else if (e.key === 'ArrowUp') {
            switchVideo('up');
        } else if (e.key === ' ') {
            e.preventDefault();
            if (currentVideo.paused) {
                currentVideo.play();
            } else {
                currentVideo.pause();
            }
        }
    }
});

// 触摸滑动支持
let touchStartY = 0;
let touchEndY = 0;

document.addEventListener('touchstart', (e) => {
    if (mainPage.classList.contains('active') && recommendPage.classList.contains('active')) {
        touchStartY = e.changedTouches[0].screenY;
    }
});

document.addEventListener('touchend', (e) => {
    if (mainPage.classList.contains('active') && recommendPage.classList.contains('active')) {
        touchEndY = e.changedTouches[0].screenY;
        const swipeThreshold = 50;
        const swipeDistance = touchEndY - touchStartY;
        
        if (Math.abs(swipeDistance) > swipeThreshold) {
            if (swipeDistance > 0) {
                // 向下滑动
                switchVideo('up');
            } else {
                // 向上滑动
                switchVideo('down');
            }
        }
    }
});

// 页面加载时检查登录状态
document.addEventListener('DOMContentLoaded', () => {
    // 检查是否有已登录的用户
    const savedUser = localStorage.getItem('douyin_current_user');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showMainPage();
    } else {
        showLoginPage();
    }
});
