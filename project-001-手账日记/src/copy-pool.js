/**
 * 预置文案池
 * 按物品类别分类，用于生成手写注解
 */

export const COPY_POOL = {
    drink: [
        "Refreshing ~",
        "Just the right sweetness",
        "Warm afternoon",
        "My favorite flavor",
        "So cozy",
        "A little treat",
        "Perfect temperature",
        "Sip & relax",
        "Delicious!",
        "Sweet moment"
    ],
    food: [
        "Fluffy & soft",
        "Super yummy!",
        "Crispy outside",
        "Melt in mouth",
        "So tasty ~",
        "Can't stop eating",
        "Homemade feel",
        "Fresh & warm",
        "Love this taste",
        "Best ever!"
    ],
    dessert: [
        "Sweet tooth satisfied",
        "Creamy & rich",
        "Little happiness",
        "Sugar rush!",
        "So indulgent",
        "Perfect bite",
        "Heavenly taste",
        "Yummy ~",
        "Treat myself",
        "Blissful moment"
    ],
    space: [
        "So cozy here",
        "Love this vibe",
        "My happy place",
        "Chill mode on",
        "Peaceful corner",
        "Dreamy space",
        "Feels like home",
        "Perfect spot",
        "So relaxing",
        "Hidden gem"
    ],
    plant: [
        "Green therapy",
        "Growing nicely",
        "Nature's touch",
        "Fresh air",
        "Little garden",
        "So lively",
        "Plant parent",
        "Calming green",
        "New leaf!",
        "Life in bloom"
    ],
    overall: [
        "Today feels a little happy~",
        "Small joys matter",
        "Chill mode on",
        "Collecting moments",
        "Simple pleasures",
        "Good vibes only",
        "Little things count",
        "Making memories",
        "Grateful heart",
        "Life is sweet"
    ]
};

/**
 * 物品类别映射表
 * 将检测到的物品名称映射到文案类别
 */
export const CATEGORY_MAP = {
    // 饮品
    'coffee': 'drink',
    'tea': 'drink',
    'cup': 'drink',
    'mug': 'drink',
    'glass': 'drink',
    'beverage': 'drink',
    'drink': 'drink',
    'latte': 'drink',
    'cappuccino': 'drink',
    'bubble tea': 'drink',
    'juice': 'drink',
    'wine': 'drink',
    'beer': 'drink',

    // 食物
    'pizza': 'food',
    'burger': 'food',
    'sandwich': 'food',
    'pasta': 'food',
    'noodles': 'food',
    'rice': 'food',
    'bread': 'food',
    'steak': 'food',
    'salad': 'food',
    'soup': 'food',
    'sushi': 'food',
    'dumpling': 'food',
    'cake': 'dessert',
    'pastry': 'dessert',

    // 甜点
    'dessert': 'dessert',
    'ice cream': 'dessert',
    'cookie': 'dessert',
    'donut': 'dessert',
    'chocolate': 'dessert',
    'croissant': 'dessert',
    'macaron': 'dessert',
    'pudding': 'dessert',

    // 空间/场景
    'sofa': 'space',
    'chair': 'space',
    'table': 'space',
    'desk': 'space',
    'bed': 'space',
    'room': 'space',
    'cafe': 'space',
    'restaurant': 'space',
    'kitchen': 'space',
    'bookshelf': 'space',
    'lamp': 'space',
    'window': 'space',

    // 植物
    'plant': 'plant',
    'flower': 'plant',
    'tree': 'plant',
    'succulent': 'plant',
    'bouquet': 'plant',
    'vase': 'plant'
};

/**
 * 根据物品名称获取文案类别
 * @param {string} itemName - 物品名称
 * @returns {string} 文案类别
 */
export function getCategory(itemName) {
    const lowerName = itemName.toLowerCase();
    return CATEGORY_MAP[lowerName] || 'overall';
}

/**
 * 从文案池中随机获取一条文案
 * @param {string} category - 文案类别
 * @returns {string} 文案内容
 */
export function getRandomCopy(category) {
    const pool = COPY_POOL[category] || COPY_POOL.overall;
    return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * 为检测到的物品生成文案
 * @param {Array} items - 物品列表 [{name, category}]
 * @returns {Array} 带文案的物品列表
 */
export function generateCopiesForItems(items) {
    return items.map(item => {
        const category = getCategory(item.name);
        return {
            ...item,
            copy: getRandomCopy(category),
            copyCategory: category
        };
    });
}

/**
 * 获取整体氛围文案
 * @returns {string}
 */
export function getOverallCopy() {
    return getRandomCopy('overall');
}
