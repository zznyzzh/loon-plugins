// 铁路人 · adSettings 响应处理
// 仅处理成功的 JSON 响应。兼容顶层和 data 内的 launch 配置。
function rewriteAdSettings(response) {
    if (response.status !== 200 || typeof response.body !== "string") return {};

    const obj = JSON.parse(response.body);
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return {};

    let changed = false;
    for (const launch of [obj.launch, obj.data && obj.data.launch]) {
        if (!launch || typeof launch !== "object" || Array.isArray(launch)) continue;
        if (launch.enabled === false) continue;
        launch.enabled = false;
        changed = true;
    }
    if (!changed) return {};

    const headers = Object.assign({}, response.headers || {});
    for (const key of Object.keys(headers)) {
        if (/^(content-length|content-encoding|etag)$/i.test(key)) delete headers[key];
    }
    return { headers, body: JSON.stringify(obj) };
}

let result = {};
try {
    result = rewriteAdSettings($response);
} catch (_) {
    // 无法解析时保留原响应，不记录响应内容。
}
$done(result);
