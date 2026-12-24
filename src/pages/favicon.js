// 与表单页保持同一只像素猫，避免浏览器标签页继续显示旧图标。
function gen_icon() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect width="16" height="16" rx="4" fill="#087c68"/><path fill="white" d="M3 4h2v1h1v1h4V5h1V4h2v9H3zm2 4v2h1V8zm5 0v2h1V8zm-3 3v1h2v-1z" fill-rule="evenodd"/></svg>`;
  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}

export { gen_icon };
