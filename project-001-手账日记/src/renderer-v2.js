/**
 * Canvas 渲染引擎 V2
 * 实现参考图效果：白色手绘线 + 箭头引导 + 日系可爱字体
 */

import { randomRange } from './utils.js';

/**
 * 渲染手账风格图片 V2
 * @param {HTMLCanvasElement} sourceCanvas - 原图canvas
 * @param {Array} items - 检测到的物品列表（带文案）
 * @param {string} overallCopy - 整体氛围文案
 * @returns {HTMLCanvasElement} 渲染后的canvas
 */
export function renderScrapbookV2(sourceCanvas, items, overallCopy) {
    const canvas = document.createElement('canvas');
    canvas.width = sourceCanvas.width;
    canvas.height = sourceCanvas.height;
    const ctx = canvas.getContext('2d');

    // 1. 绘制原图
    ctx.drawImage(sourceCanvas, 0, 0);

    // 2. 绘制每个物品的注解（白色手绘线 + 箭头 + 文字）
    items.forEach((item, index) => {
        drawItemAnnotationV2(ctx, item, canvas.width, canvas.height, index);
    });

    // 3. 绘制整体氛围文字
    if (overallCopy) {
        drawOverallTextV2(ctx, overallCopy, canvas.width, canvas.height);
    }

    // 4. 添加装饰元素
    drawDecorationsV2(ctx, items, canvas.width, canvas.height);

    return canvas;
}

/**
 * 绘制单个物品的注解 V2
 * 白色手绘线 + 虚线箭头引导 + 日系可爱字体
 */
function drawItemAnnotationV2(ctx, item, canvasWidth, canvasHeight, index) {
    const [x1, y1, x2, y2] = item.bbox;

    // 转换为像素坐标
    const px = x1 * canvasWidth;
    const py = y1 * canvasHeight;
    const pw = (x2 - x1) * canvasWidth;
    const ph = (y2 - y1) * canvasHeight;

    // 计算物品中心点
    const centerX = px + pw / 2;
    const centerY = py + ph / 2;

    // 确定文字位置（根据物品位置自动选择不重叠的区域）
    const textPos = calculateTextPosition(item, items, canvasWidth, canvasHeight, index);

    // 1. 绘制白色手绘描边（沿着物件外围）
    drawWhiteHandDrawnRect(ctx, px, py, pw, ph);

    // 2. 绘制虚线箭头引导（从文字指向物品）
    drawDashedArrow(ctx, textPos.x, textPos.y, centerX, centerY);

    // 3. 绘制文字（日系可爱感手写体）
    drawCuteHandwrittenText(ctx, item.copy, textPos.x, textPos.y);
}

/**
 * 计算文字位置，避免重叠
 */
function calculateTextPosition(item, allItems, canvasWidth, canvasHeight, index) {
    const [x1, y1, x2, y2] = item.bbox;
    const px = x1 * canvasWidth;
    const py = y1 * canvasHeight;
    const pw = (x2 - x1) * canvasWidth;
    const ph = (y2 - y1) * canvasHeight;

    // 预设几个位置候选（左上、右上、左下、右下）
    const candidates = [
        { x: px - 120, y: py - 30, align: 'right' },
        { x: px + pw + 20, y: py - 30, align: 'left' },
        { x: px - 120, y: py + ph + 30, align: 'right' },
        { x: px + pw + 20, y: py + ph + 30, align: 'left' },
    ];

    // 简单选择：根据索引轮流选择位置
    const pos = candidates[index % candidates.length];

    // 边界检查
    pos.x = Math.max(60, Math.min(canvasWidth - 60, pos.x));
    pos.y = Math.max(30, Math.min(canvasHeight - 30, pos.y));

    return pos;
}

/**
 * 绘制白色手绘风格矩形（一笔画、随性、不均匀）
 */
function drawWhiteHandDrawnRect(ctx, x, y, width, height) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 3;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = 1;

    // 手绘风格：分段绘制，每段有随机偏移
    const segments = 10;

    // 上边
    drawHandDrawnSegment(ctx, x, y, x + width, y, segments, 2);
    // 右边
    drawHandDrawnSegment(ctx, x + width, y, x + width, y + height, segments, 2);
    // 下边
    drawHandDrawnSegment(ctx, x + width, y + height, x, y + height, segments, 2);
    // 左边
    drawHandDrawnSegment(ctx, x, y + height, x, y, segments, 2);

    ctx.restore();
}

/**
 * 绘制手绘线段（带随机抖动）
 */
function drawHandDrawnSegment(ctx, x1, y1, x2, y2, segments, roughness) {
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
 * 绘制虚线箭头引导
 */
function drawDashedArrow(ctx, fromX, fromY, toX, toY) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    ctx.lineCap = 'round';

    // 绘制虚线
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.stroke();

    // 绘制箭头（小三角形）
    const angle = Math.atan2(toY - fromY, toX - fromX);
    const arrowLength = 8;
    const arrowAngle = Math.PI / 6;

    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.beginPath();
    ctx.moveTo(toX, toY);
    ctx.lineTo(
        toX - arrowLength * Math.cos(angle - arrowAngle),
        toY - arrowLength * Math.sin(angle - arrowAngle)
    );
    ctx.lineTo(
        toX - arrowLength * Math.cos(angle + arrowAngle),
        toY - arrowLength * Math.sin(angle + arrowAngle)
    );
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

/**
 * 绘制日系可爱感手写文字
 * 特点：白色、带轻微阴影、手写感、像自言自语的小碎念
 */
function drawCuteHandwrittenText(ctx, text, x, y) {
    ctx.save();

    // 字体设置：日系可爱感
    ctx.font = '18px "Ma Shan Zheng", "ZCOOL KuaiLe", "Comic Sans MS", cursive';
    ctx.textBaseline = 'middle';

    // 计算文字宽度用于背景
    const textWidth = ctx.measureText(text).width;
    const lineHeight = 24;

    // 如果是多行文字，分行绘制
    const lines = text.split('\n');
    const totalHeight = lines.length * lineHeight;

    // 绘制半透明背景（可选，增加可读性）
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.beginPath();
    ctx.roundRect(x - 8, y - totalHeight / 2 - 4, textWidth + 16, totalHeight + 8, 8);
    ctx.fill();

    // 绘制文字阴影
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    lines.forEach((line, i) => {
        const lineY = y + (i - (lines.length - 1) / 2) * lineHeight;
        ctx.fillText(line, x + 1, lineY + 1);
    });

    // 绘制主文字（白色）
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    lines.forEach((line, i) => {
        const lineY = y + (i - (lines.length - 1) / 2) * lineHeight;

        // 逐字绘制，添加随机旋转和偏移
        let currentX = x;
        for (let j = 0; j < line.length; j++) {
            const char = line[j];
            const charOffsetY = randomRange(-1, 1);
            const charRotation = randomRange(-0.02, 0.02);

            ctx.save();
            ctx.translate(currentX, lineY + charOffsetY);
            ctx.rotate(charRotation);
            ctx.fillText(char, 0, 0);
            ctx.restore();

            currentX += ctx.measureText(char).width + randomRange(-0.3, 0.3);
        }
    });

    ctx.restore();
}

/**
 * 绘制整体氛围文字 V2
 * 底部居中，日系可爱感
 */
function drawOverallTextV2(ctx, text, canvasWidth, canvasHeight) {
    ctx.save();

    const x = canvasWidth / 2;
    const y = canvasHeight - 50;

    ctx.font = '22px "Ma Shan Zheng", "ZCOOL KuaiLe", "Comic Sans MS", cursive';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // 阴影
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillText(text, x + 1, y + 1);

    // 主文字（白色带粉色点缀）
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.fillText(text, x, y);

    // 添加小装饰（星星或爱心）
    const decoX = x + ctx.measureText(text).width / 2 + 15;
    ctx.font = '16px serif';
    ctx.fillText('✨', decoX, y);

    ctx.restore();
}

/**
 * 绘制装饰元素 V2
 * 热气、闪光、爱心、星星小表情，适度装饰
 */
function drawDecorationsV2(ctx, items, canvasWidth, canvasHeight) {
    // 根据物品类别添加语义化装饰
    items.forEach(item => {
        const [x1, y1, x2, y2] = item.bbox;
        const centerX = (x1 + x2) / 2 * canvasWidth;
        const topY = y1 * canvasHeight - 20;

        // 热饮类：添加热气
        if (['coffee', 'tea', 'drink', 'latte', 'cup', 'mug'].includes(item.name.toLowerCase())) {
            drawSteam(ctx, centerX, topY);
        }

        // 食物类：添加闪光或爱心
        if (['pizza', 'cake', 'food', 'noodles', 'burger', 'dessert'].includes(item.name.toLowerCase())) {
            drawSparkle(ctx, centerX + 30, topY + 10);
        }
    });

    // 整体点缀：少量星星
    const starPositions = [
        { x: canvasWidth * 0.1, y: canvasHeight * 0.15 },
        { x: canvasWidth * 0.85, y: canvasHeight * 0.2 },
        { x: canvasWidth * 0.9, y: canvasHeight * 0.8 },
    ];

    starPositions.forEach(pos => {
        ctx.save();
        ctx.font = `${Math.floor(randomRange(12, 18))}px serif`;
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.translate(pos.x, pos.y);
        ctx.rotate(randomRange(-0.3, 0.3));
        ctx.fillText('✦', 0, 0);
        ctx.restore();
    });
}

/**
 * 绘制热气效果
 */
function drawSteam(ctx, x, y) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';

    for (let i = 0; i < 3; i++) {
        const offsetX = (i - 1) * 8;
        ctx.beginPath();
        ctx.moveTo(x + offsetX, y);
        ctx.quadraticCurveTo(
            x + offsetX + randomRange(-5, 5),
            y - 15,
            x + offsetX + randomRange(-3, 3),
            y - 25
        );
        ctx.stroke();
    }

    ctx.restore();
}

/**
 * 绘制闪光效果
 */
function drawSparkle(ctx, x, y) {
    ctx.save();
    ctx.font = '14px serif';
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.translate(x, y);
    ctx.rotate(randomRange(-0.5, 0.5));
    ctx.fillText('✨', 0, 0);
    ctx.restore();
}

/**
 * 绘制 Fallback 模式 V2
 */
export function renderFallbackV2(sourceCanvas, overallCopy) {
    const canvas = document.createElement('canvas');
    canvas.width = sourceCanvas.width;
    canvas.height = sourceCanvas.height;
    const ctx = canvas.getContext('2d');

    // 绘制原图
    ctx.drawImage(sourceCanvas, 0, 0);

    // 添加暗色遮罩（增加文字可读性）
    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 绘制白色装饰边框
    drawWhiteHandDrawnRect(ctx, 20, 20, canvas.width - 40, canvas.height - 40);

    // 绘制整体氛围文字
    drawOverallTextV2(ctx, overallCopy, canvas.width, canvas.height);

    // 添加少量装饰
    drawDecorationsV2(ctx, [], canvas.width, canvas.height);

    return canvas;
}
