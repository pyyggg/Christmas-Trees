/*
 * 09-orientation-adapter.js
 * 横竖屏自适应 / 微信·抖音内置浏览器兼容
 *
 * 背景：主程序 02-app.js 只监听 window.resize（函数 kv）来重算相机比例与渲染尺寸，
 * 而微信 / 抖音 / 部分安卓 X5 内核在旋转屏幕时存在以下行为：
 *   1) 只触发 orientationchange，延迟或不触发 resize；
 *   2) innerWidth / innerHeight 更新有 100~600ms 延迟；
 *   3) 原生容器锁定竖屏时，物理屏幕已横置但视口仍是竖屏尺寸。
 * 本脚本在不改动压缩后的主程序前提下，补齐事件、二次校正与提示。
 */
(function () {
    'use strict';

    var body = document.body;
    var root = document.documentElement;
    if (!body || !root) return;

    var hint = document.getElementById('rotate-hint');
    var hintClose = document.getElementById('rotate-hint-close');
    var visualViewport = window.visualViewport;

    var layoutTimer = null;
    var dispatching = false;
    var hintDismissed = false;
    var lastPhysLandscape = false;
    var lastSignature = '';

    /* ---------- 基础探测 ---------- */
    function viewportSize() {
        var w = window.innerWidth || root.clientWidth || screen.width || 1;
        var h = window.innerHeight || root.clientHeight || screen.height || 1;
        return { w: Math.max(1, w), h: Math.max(1, h) };
    }

    // 物理屏幕角度：优先标准 API，回退旧版 window.orientation
    function physicalAngle() {
        var angle = null;
        try {
            if (screen.orientation && typeof screen.orientation.angle === 'number') {
                angle = screen.orientation.angle;
            }
        } catch (e) { /* 某些 WebView 抛异常 */ }
        if (angle === null && typeof window.orientation === 'number') {
            angle = window.orientation;
        }
        return angle;
    }

    function isPhysicalLandscape(angle) {
        return angle === 90 || angle === -90 || angle === 270;
    }

    /* ---------- 镜头补偿 ----------
     * 主程序 fov = 42 / clamp(t, 0.5, 2)，t 来自「实时镜头大小」滑块。
     * 这里只按滑块当前值推导，不叠加历史修正，避免反复旋转导致越变越大/越小。
     */
    function adjustCamera(isLandscape, size) {
        var actions = window.__TREE_ACTIONS__;
        if (!actions || typeof actions.setCameraSize !== 'function') return;

        var slider = document.getElementById('s-realtimeSize');
        var base = slider ? (parseFloat(slider.value) || 133) : 133;
        var t = base / 100;
        var aspect = size.w / size.h;

        if (isLandscape && size.h <= 480) {
            // 矮横屏：轻微拉远，避免树顶/树底被压缩后的 UI 遮挡
            t *= 0.88;
        } else if (!isLandscape && aspect < 0.5) {
            // 极窄长屏（19.5:9 等）：轻微拉近，减少两侧留白
            t *= 1.04;
        }
        t = Math.max(0.5, Math.min(2, t));
        actions.setCameraSize(t);
    }

    /* ---------- 旋转提示 ---------- */
    function toggleHint(show) {
        if (!hint) return;
        if (!show || hintDismissed) {
            hint.hidden = true;
            body.classList.remove('rotate-hint-visible');
            return;
        }
        hint.hidden = false;
        body.classList.add('rotate-hint-visible');
    }

    /* ---------- 核心：重排 ---------- */
    function apply() {
        var size = viewportSize();
        var isLandscape = size.w > size.h;
        var shortSide = Math.min(size.w, size.h);
        var angle = physicalAngle();
        var physLandscape = isPhysicalLandscape(angle);

        // 方向状态（CSS 用 @media 做首帧兜底，这里提供 JS 状态供脚本/自定义样式使用）
        body.classList.toggle('is-landscape', isLandscape);
        body.classList.toggle('is-portrait', !isLandscape);
        body.classList.toggle('is-short', shortSide <= 500);
        root.setAttribute('data-orientation', isLandscape ? 'landscape' : 'portrait');
        root.style.setProperty('--vvh', size.h + 'px');

        // 回到竖屏后，允许下次横置再次提示
        if (lastPhysLandscape && !physLandscape) hintDismissed = false;
        lastPhysLandscape = physLandscape;

        // 物理横屏但视口仍竖屏 => 原生容器锁方向，网页无法强制旋转，给提示
        toggleHint(physLandscape && !isLandscape);

        // 触发主程序 kv()：更新 camera.aspect / renderer.setSize / composer.setSize
        dispatching = true;
        try {
            window.dispatchEvent(new Event('resize'));
        } catch (e) {
            var ev = document.createEvent('Event');
            ev.initEvent('resize', false, false);
            window.dispatchEvent(ev);
        }
        dispatching = false;

        // 镜头补偿：按滑块现值推导，不叠加历史修正
        adjustCamera(isLandscape, size);

        lastSignature = size.w + 'x' + size.h + '|' + angle;
    }

    function schedule() {
        if (layoutTimer) clearTimeout(layoutTimer);
        layoutTimer = setTimeout(apply, 80);
        // 微信/抖音 iOS WebView 旋转后尺寸更新滞后，二次校正
        setTimeout(apply, 360);
    }

    function onResize() {
        if (dispatching) return; // 避免自行派发的 resize 造成循环
        schedule();
    }

    /* ---------- 事件注册 ---------- */
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', function () {
        schedule();
        setTimeout(apply, 600); // 部分安卓 X5 在 600ms 后才给出正确 innerHeight
    }, { passive: true });

    if (visualViewport) {
        visualViewport.addEventListener('resize', onResize, { passive: true });
    }

    window.addEventListener('load', apply, { passive: true });
    window.addEventListener('pageshow', apply, { passive: true });
    document.addEventListener('visibilitychange', function () {
        if (!document.hidden) schedule();
    });

    if (hintClose) {
        hintClose.addEventListener('click', function () {
            hintDismissed = true;
            hint.hidden = true;
            body.classList.remove('rotate-hint-visible');
        });
    }

    // 兜底轮询：覆盖「旋转前后事件都不触发」的 WebView。
    // 前 8 秒 250ms 一次（覆盖冷启动与首次旋转），之后降为 2s 且仅在尺寸变化时动作。
    var quickPolls = 0;
    var quickTimer = setInterval(function () {
        var s = viewportSize();
        var sig = s.w + 'x' + s.h + '|' + physicalAngle();
        if (sig !== lastSignature) {
            apply();
        }
        if (++quickPolls >= 32) clearInterval(quickTimer);
    }, 250);

    setInterval(function () {
        var s = viewportSize();
        var sig = s.w + 'x' + s.h + '|' + physicalAngle();
        if (sig !== lastSignature) apply();
    }, 2000);

    // 立即执行一次，保证首帧即按真实视口布局
    apply();
})();
