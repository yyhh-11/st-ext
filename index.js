(function () {
    const PLUGIN_ID = 'st-mobile-ball';
    
    // 配置参数
    const CONFIG = {
        edgePadding: 5,   // 贴边距离屏幕边缘的空隙
        idleTime: 3000    // 多少毫秒无操作变透明
    };

    let idleTimer = null;

    function createMobileBall() {
        if (document.getElementById(PLUGIN_ID)) return;

        const ball = document.createElement('div');
        ball.id = PLUGIN_ID;
        // 使用一个简单的图标，比如菜单或魔法棒
        ball.innerHTML = '⚙️'; 
        
        // 初始位置设定 (屏幕右侧)
        ball.style.top = '60%'; 
        ball.style.left = (window.innerWidth - 55) + 'px';

        document.body.appendChild(ball);

        initTouchLogic(ball);
        resetIdleTimer(ball);
    }

    function initTouchLogic(element) {
        let isDragging = false;
        let startX, startY;
        let initialLeft, initialTop;
        let hasMoved = false;

        // 触摸开始
        element.addEventListener('touchstart', (e) => {
            isDragging = true;
            hasMoved = false;
            
            // 移除闲置状态，变回不透明
            element.classList.remove('idle');
            // 移除动画类，确保拖拽时是跟手的，没有延迟
            element.classList.remove('ball-snap-anim');
            
            const touch = e.touches[0];
            startX = touch.clientX;
            startY = touch.clientY;
            
            const rect = element.getBoundingClientRect();
            initialLeft = rect.left;
            initialTop = rect.top;

            // 清除闲置计时器
            if(idleTimer) clearTimeout(idleTimer);
        }, { passive: false });

        // 触摸移动
        element.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            
            // 阻止屏幕滚动！这点在手机端最重要
            e.preventDefault();

            const touch = e.touches[0];
            const deltaX = touch.clientX - startX;
            const deltaY = touch.clientY - startY;

            // 如果移动超过 5px，标记为拖拽行为，而不是点击
            if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
                hasMoved = true;
            }

            // 更新位置
            element.style.left = `${initialLeft + deltaX}px`;
            element.style.top = `${initialTop + deltaY}px`;
        }, { passive: false });

        // 触摸结束
        element.addEventListener('touchend', (e) => {
            isDragging = false;

            if (!hasMoved) {
                // 如果没移动，那就是点击事件
                onBallClick();
            } else {
                // 如果移动了，执行“自动贴边”逻辑
                snapToEdge(element);
            }

            // 重新开始计算闲置时间
            resetIdleTimer(element);
        });
    }

    // 核心算法：自动贴边
    function snapToEdge(element) {
        // 添加动画类，让贴边动作平滑
        element.classList.add('ball-snap-anim');

        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;
        const rect = element.getBoundingClientRect();
        
        // 1. 计算 X 轴贴边 (左还是右)
        // 获取球中心点 X 坐标
        const centerX = rect.left + rect.width / 2;
        
        let targetLeft;
        if (centerX < screenWidth / 2) {
            // 靠左
            targetLeft = CONFIG.edgePadding;
        } else {
            // 靠右
            targetLeft = screenWidth - rect.width - CONFIG.edgePadding;
        }

        // 2. 计算 Y 轴限制 (防止拖出屏幕顶部或底部)
        let targetTop = rect.top;
        if (targetTop < CONFIG.edgePadding) {
            targetTop = CONFIG.edgePadding;
        } else if (targetTop > screenHeight - rect.height - CONFIG.edgePadding) {
            targetTop = screenHeight - rect.height - CONFIG.edgePadding;
        }

        // 应用位置
        element.style.left = `${targetLeft}px`;
        element.style.top = `${targetTop}px`;
    }

    // 点击功能区
    function onBallClick() {
        console.log("手机悬浮球被点击");
        // 这里可以调用酒馆的功能
        // 比如打开左侧抽屉栏 (通常酒馆的左侧栏按钮是 #left-nav-toggle)
        // $('#left-nav-toggle').click(); 
        
        // 或者显示一个简单的手机端菜单
        toastr.success("功能触发！", "Mobile Plugin");
    }

    // 闲置检测
    function resetIdleTimer(element) {
        if(idleTimer) clearTimeout(idleTimer);
        idleTimer = setTimeout(() => {
            element.classList.add('idle');
        }, CONFIG.idleTime);
    }

    // 初始化
    $(document).ready(function () {
        createMobileBall();
        
        // 监听屏幕旋转，防止球体跑到屏幕外面
        window.addEventListener('resize', () => {
            const ball = document.getElementById(PLUGIN_ID);
            if(ball) snapToEdge(ball);
        });
    });

})();