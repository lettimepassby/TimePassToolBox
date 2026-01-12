export default {
    /**
     * Parse input text/url and return media info
     * @param {String} text - Input text containing URL
     * @returns {Promise<Object>} - { type: 'video'|'image', url: '', title: '', cover: '', images: [] }
     */
    async parse(text) {
        // 1. Extract URL (Keep this for basic validation, though API handles text)
        // actually the API takes the whole text, so we can just pass the text.
        // But let's check if there is at least something that looks like a link or text.
        if (!text) {
            throw new Error('请输入链接');
        }

        // 2. Platform Check (Optional, but good for future extension)
        // Using the API for everything broadly, but let's stick to Douyin for now as per task.
        // The API might handle others, but specific requirement was Douyin.

        return await this.parseWithApi(text);
    },

    async parseWithApi(text) {
        try {
            const apiUrl = 'https://tpb.littleqiu.cn/api/parse';

            const response = await this.request({
                url: apiUrl,
                method: 'POST',
                data: {
                    text: text
                }
            });

            if (response.statusCode !== 200) {
                throw new Error('API请求失败: ' + response.statusCode);
            }

            const data = response.data;

            if (data.error) {
                throw new Error(data.error);
            }

            // Map API response to internal format
            if (data.type === 'video') {
                return {
                    type: 'video',
                    url: data.video_url,
                    title: data.desc,
                    cover: data.cover,
                    author: data.author,
                    source: '抖音'
                };
            } else if (data.type === 'image') {
                return {
                    type: 'image',
                    // Internal format change: support multiple images
                    // Old format had 'url' for single image. Let's keep 'url' as the first image for backward compat if needed,
                    // but prefer 'images' array.
                    url: data.images[0],
                    images: data.images,
                    title: data.desc,
                    author: data.author,
                    source: '抖音'
                };
            } else {
                throw new Error('未知的媒体类型');
            }

        } catch (error) {
            console.error('Parse Error:', error);
            throw new Error(error.message || '解析失败，请检查链接是否有效');
        }
    },

    /**
     * Unified request handler
     * @param {Object} options - { url, method, data, header }
     */
    request(options) {
        return new Promise((resolve, reject) => {
            let header = options.header || {};
            // #ifndef H5
            // Default User-Agent for non-H5
            if (!header['User-Agent']) {
                header['User-Agent'] = 'Mozilla/5.0 (iPhone; CPU iPhone OS 13_2_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.0.3 Mobile/15E148 Safari/604.1';
            }
            // #endif

            // Content-Type for POST
            if (options.method === 'POST' && !header['Content-Type']) {
                header['Content-Type'] = 'application/json';
            }

            uni.request({
                url: options.url,
                method: options.method || 'GET',
                data: options.data || {},
                header: header,
                success: (res) => {
                    resolve(res);
                },
                fail: (err) => {
                    reject(err);
                }
            });
        });
    }
}
