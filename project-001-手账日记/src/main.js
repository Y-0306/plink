/**
 * 主入口模块
 * 协调各模块完成手账生成流程
 */

import {
    loadImage,
    compressImage,
    checkResolution,
    showStatus,
    hideStatus,
    updateProgress,
    hideProgress
} from './utils.js';

import { detectObjects, mockDetectObjects } from './api.js';
import { generateCopiesForItems, getOverallCopy } from './copy-pool.js';
import { renderScrapbook, renderFallback } from './renderer.js';

// ==================== 状态管理 ====================

const state = {
    originalImage: null,
    compressedCanvas: null,
    detectedItems: null,
    resultCanvas: null,
    apiKey: localStorage.getItem('scrapbook_api_key') || ''
};

// ==================== DOM 元素 ====================

const elements = {
    uploadArea: document.getElementById('uploadArea'),
    fileInput: document.getElementById('fileInput'),
    previewArea: document.getElementById('previewArea'),
    resultCanvas: document.getElementById('resultCanvas'),
    controls: document.getElementById('controls'),
    generateBtn: document.getElementById('generateBtn'),
    downloadBtn: document.getElementById('downloadBtn'),
    resetBtn: document.getElementById('resetBtn'),
    apiKeyInput: document.getElementById('apiKeyInput')
};

// ==================== 初始化 ====================

function init() {
    // 恢复保存的 API Key
    if (state.apiKey) {
        elements.apiKeyInput.value = state.apiKey;
    }

    // API Key 输入监听
    elements.apiKeyInput.addEventListener('change', (e) => {
        state.apiKey = e.target.value.trim();
        localStorage.setItem('scrapbook_api_key', state.apiKey);
    });

    // 上传区域点击
    elements.uploadArea.addEventListener('click', () => {
        elements.fileInput.click();
    });

    // 文件选择
    elements.fileInput.addEventListener('change', handleFileSelect);

    // 拖拽上传
    elements.uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        elements.uploadArea.classList.add('drag-over');
    });

    elements.uploadArea.addEventListener('dragleave', () => {
        elements.uploadArea.classList.remove('drag-over');
    });

    elements.uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        elements.uploadArea.classList.remove('drag-over');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            processFile(files[0]);
        }
    });

    // 生成按钮
    elements.generateBtn.addEventListener('click', generateScrapbook);

    // 下载按钮
    elements.downloadBtn.addEventListener('click', downloadResult);

    // 重置按钮
    elements.resetBtn.addEventListener('click', resetAll);
}

// ==================== 文件处理 ====================

/**
 * 处理文件选择
 */
function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
        processFile(file);
    }
}

/**
 * 处理上传的文件
 */
async function processFile(file) {
    // 检查文件类型
    if (!file.type.match(/image\/(jpeg|jpg|png)/)) {
        showStatus('请上传 JPG 或 PNG 格式的图片', 'error');
        return;
    }

    showStatus('正在读取图片...', 'info');
    updateProgress(10, '读取图片');

    try {
        // 1. 加载图片
        const img = await loadImage(file);
        state.originalImage = img;

        // 2. 检查分辨率
        if (!checkResolution(img, 640)) {
            showStatus('图片分辨率过低，建议上传 640x640 以上的图片', 'error');
            hideProgress();
            return;
        }

        // 3. 压缩图片
        updateProgress(30, '压缩图片');
        const compressed = compressImage(img, 1920);
        state.compressedCanvas = compressed;

        // 4. 显示预览
        displayPreview(compressed);

        showStatus('图片上传成功！点击「生成手账」开始制作', 'success');
        updateProgress(100, '准备就绪');

        // 显示控制按钮
        elements.controls.classList.add('active');
        elements.generateBtn.style.display = 'inline-block';
        elements.downloadBtn.style.display = 'none';

        setTimeout(hideProgress, 500);

    } catch (error) {
        console.error('文件处理失败:', error);
        showStatus('图片处理失败，请重试', 'error');
        hideProgress();
    }
}

/**
 * 在 Canvas 上显示预览
 */
function displayPreview(canvas) {
    const previewCanvas = elements.resultCanvas;
    previewCanvas.width = canvas.width;
    previewCanvas.height = canvas.height;

    const ctx = previewCanvas.getContext('2d');
    ctx.drawImage(canvas, 0, 0);

    elements.previewArea.classList.add('active');
}

// ==================== 手账生成 ====================

/**
 * 生成手账
 */
async function generateScrapbook() {
    if (!state.compressedCanvas) {
        showStatus('请先上传图片', 'error');
        return;
    }

    const apiKey = elements.apiKeyInput.value.trim();

    showStatus('正在识别图片中的物品...', 'info');
    updateProgress(10, 'AI 识别中');
    elements.generateBtn.disabled = true;

    try {
        // 1. AI 识别物体
        let items;
        if (apiKey) {
            try {
                items = await detectObjects(state.compressedCanvas, apiKey);
            } catch (apiError) {
                console.warn('API 调用失败，使用模拟数据:', apiError);
                showStatus('API 调用失败，使用演示模式', 'info');
                items = await mockDetectObjects(state.compressedCanvas);
            }
        } else {
            showStatus('未配置 API Key，使用演示模式', 'info');
            items = await mockDetectObjects(state.compressedCanvas);
        }

        updateProgress(50, '生成文案');

        // 2. 生成文案
        const itemsWithCopy = generateCopiesForItems(items);
        const overallCopy = getOverallCopy();

        console.log('检测到的物品:', itemsWithCopy);

        updateProgress(70, '绘制手账');

        // 3. 渲染手账
        let resultCanvas;
        if (itemsWithCopy.length === 0) {
            // Fallback：无物体时
            resultCanvas = renderFallback(state.compressedCanvas, overallCopy);
            showStatus('未检测到明显物品，已生成整体氛围手账', 'info');
        } else {
            resultCanvas = renderScrapbook(state.compressedCanvas, itemsWithCopy, overallCopy);
            showStatus(`已识别 ${itemsWithCopy.length} 个物品，手账生成完成！`, 'success');
        }

        state.resultCanvas = resultCanvas;

        // 4. 显示结果
        displayPreview(resultCanvas);

        updateProgress(100, '完成！');

        // 显示下载按钮
        elements.downloadBtn.style.display = 'inline-block';

        setTimeout(hideProgress, 500);

    } catch (error) {
        console.error('生成失败:', error);
        showStatus(`生成失败: ${error.message}`, 'error');
        hideProgress();
    } finally {
        elements.generateBtn.disabled = false;
    }
}

// ==================== 下载功能 ====================

/**
 * 下载生成的手账图片
 */
function downloadResult() {
    if (!state.resultCanvas) {
        showStatus('请先生成手账', 'error');
        return;
    }

    const link = document.createElement('a');
    link.download = `手账日记_${Date.now()}.png`;
    link.href = state.resultCanvas.toDataURL('image/png');
    link.click();

    showStatus('图片已下载', 'success');
}

// ==================== 重置 ====================

/**
 * 重置所有状态
 */
function resetAll() {
    state.originalImage = null;
    state.compressedCanvas = null;
    state.detectedItems = null;
    state.resultCanvas = null;

    elements.fileInput.value = '';
    elements.previewArea.classList.remove('active');
    elements.controls.classList.remove('active');
    elements.generateBtn.style.display = 'inline-block';
    elements.downloadBtn.style.display = 'none';
    elements.generateBtn.disabled = false;

    hideStatus();
    hideProgress();

    showStatus('已重置，请上传新图片', 'info');
}

// ==================== 启动 ====================

init();
