/**
 * AI 识别模块
 * 调用 GPT-4o Vision API 进行物体检测
 */

import { canvasToBase64 } from './utils.js';

/**
 * 调用 GPT-4o Vision API 识别图片中的物体
 * @param {HTMLCanvasElement} canvas - 图片canvas
 * @param {string} apiKey - OpenAI API Key
 * @returns {Promise<Array>} 检测到的物体列表 [{name, bbox, confidence}]
 */
export async function detectObjects(canvas, apiKey) {
    if (!apiKey || apiKey.trim() === '') {
        throw new Error('请先输入 OpenAI API Key');
    }

    const base64Image = canvasToBase64(canvas, 'image/jpeg', 0.9);
    const imageUrl = base64Image;

    const prompt = `Analyze this image and identify the main objects in it.

Return a JSON object with this exact structure:
{
  "objects": [
    {
      "name": "object name in English (lowercase, simple words)",
      "bbox": [x_min, y_min, x_max, y_max],
      "confidence": 0.95
    }
  ]
}

Rules:
- Identify 3-8 main objects maximum
- Use simple, common English words (e.g., "coffee", "cake", "plant", "sofa")
- bbox coordinates are normalized to 0-1 range
- Only include objects with confidence >= 0.7
- Focus on: food, drinks, furniture, plants, decor items
- Ignore: people, faces, hands, background clutter

Return ONLY the JSON object, no other text.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model: 'gpt-4o',
            messages: [
                {
                    role: 'user',
                    content: [
                        { type: 'text', text: prompt },
                        {
                            type: 'image_url',
                            image_url: {
                                url: imageUrl,
                                detail: 'low'
                            }
                        }
                    ]
                }
            ],
            max_tokens: 1000,
            response_format: { type: 'json_object' }
        })
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error?.message || `API 请求失败: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
        throw new Error('API 返回数据格式异常');
    }

    let result;
    try {
        result = JSON.parse(content);
    } catch (e) {
        throw new Error('API 返回的 JSON 解析失败');
    }

    const objects = result.objects || [];

    // 过滤低置信度
    return objects
        .filter(obj => obj.confidence >= 0.5)
        .map(obj => ({
            name: obj.name,
            bbox: obj.bbox,
            confidence: obj.confidence
        }));
}

/**
 * 模拟检测（用于测试，不调用API）
 * @param {HTMLCanvasElement} canvas
 * @returns {Promise<Array>}
 */
export async function mockDetectObjects(canvas) {
    // 模拟延迟
    await new Promise(resolve => setTimeout(resolve, 1500));

    // 返回模拟数据（基于图片中心的几个物体）
    return [
        {
            name: 'coffee',
            bbox: [0.2, 0.3, 0.4, 0.6],
            confidence: 0.92
        },
        {
            name: 'cake',
            bbox: [0.5, 0.4, 0.75, 0.7],
            confidence: 0.88
        },
        {
            name: 'plant',
            bbox: [0.1, 0.1, 0.25, 0.35],
            confidence: 0.75
        }
    ];
}
