/**
 * Canvas 渲染引擎
 * 手绘描边、文字叠加、装饰元素绘制
 * 使用原生 Canvas API 模拟手绘效果（不依赖 Rough.js）
 */

import { randomRange } from './utils.js';

/**
 * 渲染手账风格图片
 * @param {HTMLCanvasElement} sourceCanvas - 原图canvas
 * @param {Array} items - 检测到的物品列表（带文案）
 * @param {string} overallCopy - 整体氛围文案
 * @returns {HTMLCanvasElement} 渲染后的canvas
 */
export function renderScrapbook(sourceCanvas, items, overallCopy) {
    const canvas = document.createElement('canvas');
    canvas.width = sourceCanvas.width;
    canvas.height = sourceCanvas.height;
    const ctx = canvas.getContext('2d');

    // 1. 绘制原图
    ctx.drawImage(sourceCanvas, 0, 0);

    // 2. 绘制每个物体的手绘描边和文字
    items.forEach(item => {
        drawItemAnnotation(ctx, item, canvas.width, canvas.height);
    });

    // 3. 绘制整体氛围文字
    if (overallCopy) {
        drawOverallText(ctx, overallCopy, canvas.width, canvas.height);
    }

    // 4. 添加装饰元素
    drawDecorations(ctx, items, canvas.width, canvas.height);

    return canvas;
}

/**
 * 绘制手绘风格矩形（模拟 Rough.js 效果）
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} width
 * @param {number} height
 * @param {Object} options
 */
function drawHandDrawnRect(ctx, x, y, width, height, options = {}) {
    const {
        stroke = '#E07A5F',
        strokeWidth = 2.5,
        roughness = 2
    } = options;

    ctx.save();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = strokeWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 绘制四条边，每段添加随机偏移模拟手绘
    const segments = 8; // 每边分段数

    // 上边
    drawHandDrawnLine(ctx, x, y, x + width, y, segments, roughness);
    // 右边
    drawHandDrawnLine(ctx, x + width, y, x + width, y + height, segments, roughness);
    // 下边
    drawHandDrawnLine(ctx, x + width, y + height, x, y + height, segments, roughness);
    // 左边
    drawHandDrawnLine(ctx, x, y + height, x, y, segments, roughness);

    ctx.restore();
}

/**
 * 绘制手绘风格线段
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x1
 * @param {number} y1
 * @param {number} x2
 * @param {number} y2
 * @param {number} segments
 * @param {number} roughness
 */
function drawHandDrawnLine(ctx, x1, y1, x2, y2, segments, roughness) {
    const dx = (x2 - x1) / segments;
    const dy = (y2 - y1) / segments;

    ctx.beginPath();
    ctx.moveTo(x1 + randomRange(-roughness, roughness), y1 + randomRange(-roughness, roughness));

    for (let i = 1; i <= segments; i++) {
        const px = x1 + dx * i + randomRange(-roughness, roughness);
        const py = y1 + dy * i + randomRange(-roughness, roughness);
        ctx.lineTo(px, py);
    }

    ctx.stroke();
}

/**
 * 绘制单个物品的注解（描边 + 文字）
 * @param {CanvasRenderingContext2D} ctx
 * @param {Object} item - 物品信息
 * @param {number} canvasWidth
 * @param {number} canvasHeight
 */
function drawItemAnnotation(ctx, item, canvasWidth, canvasHeight) {
    const [x1, y1, x2, y2] = item.bbox;

    // 转换为像素坐标（添加随机偏移模拟手绘）
    const offsetX = randomRange(-3, 3);
    const offsetY = randomRange(-3, 3);
    const px = x1 * canvasWidth + offsetX;
    const py = y1 * canvasHeight + offsetY;
    const pw = (x2 - x1) * canvasWidth;
    const ph = (y2 - y1) * canvasHeight;

    // 绘制手绘描边
    drawHandDrawnRect(ctx, px, py, pw, ph, {
        stroke: '#E07A5F',
        strokeWidth: 2.5,
        roughness: 2
    });

    // 计算文字位置（检测框外侧）
    const textX = px + pw + 15;
    const textY = py + ph / 2;

    // 绘制手写文字
    drawHandwrittenText(ctx, item.copy, textX, textY, '#3D3229');
}

/**
 * 绘制手写风格文字
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} text
 * @param {number} x
 * @param {number} y
 * @param {string} color
 */
function drawHandwrittenText(ctx, text, x, y, color = '#3D3229') {
    ctx.save();

    // 设置手写字体
    ctx.font = '20px "Ma Shan Zheng", "ZCOOL KuaiLe", cursive';
    ctx.fillStyle = color;
    ctx.textBaseline = 'middle';

    // 整体轻微旋转
    const rotation = randomRange(-0.05, 0.05);
    ctx.translate(x, y);
    ctx.rotate(rotation);

    // 逐字绘制，添加随机偏移
    let currentX = 0;
    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        const charOffsetY = randomRange(-2, 2);
        const charRotation = randomRange(-0.03, 0.03);

        ctx.save();
        ctx.translate(currentX, charOffsetY);
        ctx.rotate(charRotation);
        ctx.fillText(char, 0, 0);
        ctx.restore();

        currentX += ctx.measureText(char).width + randomRange(-0.5, 0.5);
    }

    ctx.restore();
}

/**
 * 绘制整体氛围文字
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} text
 * @param {number} canvasWidth
 * @param {number} canvasHeight
 */
function drawOverallText(ctx, text, canvasWidth, canvasHeight) {
    ctx.save();

    const x = canvasWidth / 2;
    const y = canvasHeight - 40;

    ctx.font = '24px "Ma Shan Zheng", "ZCOOL KuaiLe", cursive';
    ctx.fillStyle = '#E07A5F';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // 轻微旋转
    const rotation = randomRange(-0.03, 0.03);
    ctx.translate(x, y);
    ctx.rotate(rotation);

    ctx.fillText(text, 0, 0);

    ctx.restore();
}

/**
 * 绘制装饰元素
 * @param {CanvasRenderingContext2D} ctx
 * @param {Array} items
 * @param {number} canvasWidth
 * @param {number} canvasHeight
 */
function drawDecorations(ctx, items, canvasWidth, canvasHeight) {
    // 在空白区域添加星星和爱心
    const decorations = ['✨', '💫', '🌟', '💕', '💖'];

    // 计算已占用的区域（检测框扩展20px）
    const occupiedRegions = items.map(item => {
        const [x1, y1, x2, y2] = item.bbox;
        return {
            x1: x1 * canvasWidth - 20,
            y1: y1 * canvasHeight - 20,
            x2: x2 * canvasWidth + 20,
            y2: y2 * canvasHeight + 20
        };
    });

    // 尝试在随机位置放置装饰
    let placedCount = 0;
    const maxDecorations = Math.min(5, Math.floor(canvasWidth / 100));
    let attempts = 0;

    while (placedCount < maxDecorations && attempts < 50) {
        attempts++;

        const x = randomRange(30, canvasWidth - 30);
        const y = randomRange(30, canvasHeight - 60);

        // 检查是否与占用区域重叠
        const overlaps = occupiedRegions.some(region =>
            x >= region.x1 && x <= region.x2 &&
            y >= region.y1 && y <= region.y2
        );

        if (!overlaps) {
            const deco = decorations[Math.floor(Math.random() * decorations.length)];
            ctx.save();
            ctx.font = `${Math.floor(randomRange(16, 24))}px serif`;
            ctx.globalAlpha = 0.6;
            ctx.translate(x, y);
            ctx.rotate(randomRange(-0.3, 0.3));
            ctx.fillText(deco, 0, 0);
            ctx.restore();
            placedCount++;
        }
    }
}

/**
 * 绘制 Fallback 模式（无物体时的整体氛围）
 * @param {HTMLCanvasElement} sourceCanvas
 * @param {string} overallCopy
 * @returns {HTMLCanvasElement}
 */
export function renderFallback(sourceCanvas, overallCopy) {
    const canvas = document.createElement('canvas');
    canvas.width = sourceCanvas.width;
    canvas.height = sourceCanvas.height;
    const ctx = canvas.getContext('2d');

    // 绘制原图
    ctx.drawImage(sourceCanvas, 0, 0);

    // 添加半透明遮罩
    ctx.fillStyle = 'rgba(253, 248, 240, 0.3)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 绘制角落装饰边框
    drawHandDrawnRect(ctx, 20, 20, canvas.width - 40, canvas.height - 40, {
        stroke: '#E07A5F',
        strokeWidth: 2,
        roughness: 1.5
    });

    // 绘制整体氛围文字
    drawOverallText(ctx, overallCopy, canvas.width, canvas.height);

    // 添加少量装饰
    drawDecorations(ctx, [], canvas.width, canvas.height);

    return canvas;
}
