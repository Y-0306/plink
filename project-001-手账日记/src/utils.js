/**
 * 工具函数模块
 * 图片处理、EXIF读取、Canvas操作等
 */

/**
 * 读取图片文件并返回 Image 对象
 * @param {File} file - 图片文件
 * @returns {Promise<HTMLImageElement>}
 */
export function loadImage(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = e.target.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

/**
 * 压缩图片至指定最大边长
 * @param {HTMLImageElement} img - 原图
 * @param {number} maxSize - 最大边长（默认1920）
 * @returns {HTMLCanvasElement} 压缩后的canvas
 */
export function compressImage(img, maxSize = 1920) {
    const canvas = document.createElement('canvas');
    let { width, height } = img;

    // 等比例缩放
    if (width > maxSize || height > maxSize) {
        if (width > height) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
        } else {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
        }
    }

    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);

    return canvas;
}

/**
 * 检查图片分辨率是否满足最低要求
 * @param {HTMLImageElement} img
 * @param {number} minSize - 最小边长（默认640）
 * @returns {boolean}
 */
export function checkResolution(img, minSize = 640) {
    return img.width >= minSize && img.height >= minSize;
}

/**
 * 将图片转换为 base64 字符串（用于 API 上传）
 * @param {HTMLCanvasElement} canvas
 * @param {string} type - MIME类型
 * @param {number} quality - 质量 0-1
 * @returns {string} base64 data URL
 */
export function canvasToBase64(canvas, type = 'image/jpeg', quality = 0.9) {
    return canvas.toDataURL(type, quality);
}

/**
 * 显示状态消息
 * @param {string} message - 消息内容
 * @param {string} type - 类型: info | error | success
 */
export function showStatus(message, type = 'info') {
    const statusEl = document.getElementById('status');
    statusEl.textContent = message;
    statusEl.className = `status active ${type}`;
}

/**
 * 隐藏状态消息
 */
export function hideStatus() {
    const statusEl = document.getElementById('status');
    statusEl.className = 'status';
}

/**
 * 更新进度条
 * @param {number} percent - 进度百分比 0-100
 * @param {string} text - 进度文字
 */
export function updateProgress(percent, text) {
    const container = document.getElementById('progressContainer');
    const fill = document.getElementById('progressFill');
    const textEl = document.getElementById('progressText');

    container.classList.add('active');
    fill.style.width = `${percent}%`;
    textEl.textContent = text;
}

/**
 * 隐藏进度条
 */
export function hideProgress() {
    const container = document.getElementById('progressContainer');
    container.classList.remove('active');
}

/**
 * 生成随机数（用于模拟手绘偏移）
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function randomRange(min, max) {
    return Math.random() * (max - min) + min;
}

/**
 * 简单的防抖函数
 * @param {Function} fn
 * @param {number} delay
 * @returns {Function}
 */
export function debounce(fn, delay = 300) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), delay);
    };
}
