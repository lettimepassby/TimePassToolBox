export default {
    /**
     * Parse input text/url and return media info
     * @param {String} text - Input text containing URL
     * @returns {Promise<Object>} - { type: 'video'|'image', url: '', title: '', cover: '' }
     */
    async parse(text) {
        // 1. Extract URL
        const urlRegex = /(http|ftp|https):\/\/([\w_-]+(?:(?:\.[\w_-]+)+))([\w.,@?^=%&:\/~+#-]*[\w@?^=%&\/~+#-])?/;
        const match = text.match(urlRegex);
        if (!match) {
            throw new Error('未检测到有效链接');
        }
        let originalUrl = match[0];

        // 2. Identify Platform
        if (originalUrl.includes('douyin.com')) {
            return await this.parseDouyin(originalUrl);
        } else if (originalUrl.includes('xhslink.com') || originalUrl.includes('xiaohongshu.com')) {
            // Basic XHS support (Often harder due to captcha, but we try)
            throw new Error('暂不支持小红书解析 (需验证码)');
        } else {
            throw new Error('不支持该平台链接');
        }
    },

    async parseDouyin(url) {
        try {
            // Step 1: Request the URL to get the final page content (and location if possible)
            // Note: In H5, this request will likely fail with CORS if not proxied.
            // If CORS fails, we can't do much on pure client-side web without a proxy.
            // Assuming this runs in App/Mini-Program or Hbx local runner with security disabled.

            const response = await this.request(url);

            let html = response.data;
            if (typeof html !== 'string') {
                html = JSON.stringify(html);
            }

            // Method A: Look for "RENDER_DATA" or "video_info" in the HTML directly
            // Douyin often puts JSON data in a script tag id="RENDER_DATA"
            const renderDataMatch = html.match(/id="RENDER_DATA"[^>]*>([^<]+)<\/script>/) || html.match(/_ROUTER_DATA\s*=\s*(\{.+?\});/);

            if (renderDataMatch) {
                try {
                    const jsonStr = decodeURIComponent(renderDataMatch[1]);
                    const data = JSON.parse(jsonStr);

                    // Traverse for video URL. Path varies: app.videoDetail... or similar
                    // Let's try to convert the whole object to string and regex it for play_addr
                    const dataStr = JSON.stringify(data);
                    const playAddrMatch = dataStr.match(/"play_addr":\{"uri":"([^"]+)","url_list":\["([^"]+)"/);

                    if (playAddrMatch && playAddrMatch[2]) {
                        let videoUrl = playAddrMatch[2].replace('playwm', 'play');
                        // Sometimes it's unicode encoded, JSON.stringify/parse handles it mostly, but double check
                        return {
                            type: 'video',
                            url: videoUrl,
                            title: 'Douyin Video',
                            source: '抖音'
                        };
                    }
                } catch (e) {
                    console.log('JSON extraction failed, trying regex', e);
                }
            }

            // Method B: Brute force Regex for video address in HTML
            // Look for "src":"https://.../playwm/..."
            const srcMatch = html.match(/"src":"(https:[^"]+playwm[^"]+)"/);
            if (srcMatch) {
                // Decode extracted URL
                let rawUrl = srcMatch[1];
                // Often contains unicode \u0026
                try {
                    rawUrl = JSON.parse(`"${rawUrl}"`);
                } catch (e) { }

                return {
                    type: 'video',
                    url: rawUrl.replace('playwm', 'play'),
                    title: 'Douyin Video',
                    source: '抖音'
                };
            }

            // Method C: API Fallback (The user reported this failing, let's make it robust)
            // Extract item_id from URL if possible (redirected url needed)
            // Since we can't reliably get redirected URL in all envs, we search HTML for "itemId"
            const itemIdMatch = html.match(/video\/(\d+)/) || html.match(/modal_id=(\d+)/);

            if (itemIdMatch) {
                const itemId = itemIdMatch[1];
                const apiUrl = `https://www.iesdouyin.com/web/api/v2/aweme/iteminfo/?item_ids=${itemId}`;
                const apiResp = await this.request(apiUrl);
                if (apiResp.data && apiResp.data.item_list && apiResp.data.item_list[0]) {
                    const item = apiResp.data.item_list[0];
                    let playAddr = item.video.play_addr.url_list[0];
                    return {
                        type: 'video',
                        url: playAddr.replace('playwm', 'play'),
                        title: item.desc,
                        cover: item.video.cover.url_list[0],
                        source: '抖音'
                    };
                }
            }

            throw new Error('未找到视频资源，可能是私密视频或无法解析');

        } catch (error) {
            console.error(error);
            // Better error message
            if (error.message.includes('CORS') || error.message.includes('Network')) {
                throw new Error('网络请求被拦截，请在APP或小程序环境中运行');
            }
            throw new Error('解析失败: ' + (error.message || '未知错误'));
        }
    },

    request(url) {
        return new Promise((resolve, reject) => {
            // Determine headers based on platform to avoid "Refused to set unsafe header" in H5
            let header = {};
            // #ifndef H5
            header['User-Agent'] = 'Mozilla/5.0 (iPhone; CPU iPhone OS 13_2_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.0.3 Mobile/15E148 Safari/604.1';
            // #endif

            uni.request({
                url: url,
                method: 'GET',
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
