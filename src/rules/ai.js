// 只收服务专用域名。共享平台限定到产品主机，不能按 HTTPS 路径区分的通用 API 留给原规则。
// 每项默认包含子域名；地域端点用锚定的正则，避免将整个云平台划进 AI 组。
export const AI_GROUP = '🤖 AI 研究';

export const AI_DOMAINS = [
  // ChatGPT、Codex、OpenAI API、Sora、登录及文件/实时通道
  'chat.com', 'chatgpt.com', 'chatgpt.site', 'openai.com', 'openai.org',
  'openaifoundation.org', 'openaimerge.com', 'searchgpt.com',
  'oaistatic.com', 'oaistatsig.com', 'oaiusercontent.com', 'sora.com',
  'chatgpt.livekit.cloud', 'openai.com.cdn.cloudflare.net', 'openaiapi-site.azureedge.net',
  'openaiassets.blob.core.windows.net', 'openaicom.imgix.net',
  'openaicomproductionae4b.blob.core.windows.net', 'production-openaicom-storage.azureedge.net',
  'openaicom-api-bdcpf8c6d2e9atf6.z01.azurefd.net',

  // Claude、Claude Code、Artifacts、MCP 内容和云端工作区
  'anthropic.com', 'anthropic.team', 'ant.dev', 'antspace.dev', 'clau.de',
  'claude.ai', 'claude.com', 'claude.app', 'claude.dev', 'claude.new', 'claude.site',
  'claudeacademy.com', 'claudemcpclient.com', 'claudemcpcontent.com', 'claudepages.dev',
  'claudestudio.com', 'claudeusercontent.com', 'servd-anthropic-website.b-cdn.net',

  // Gemini、Vertex、AI Studio、Code Assist、Antigravity、NotebookLM、Jules
  'g.ai', 'gemma.ai', 'ai.studio', 'deepmind.com', 'deepmind.google', 'generativeai.google',
  'gemini.google', 'gemini.google.com', 'gemini.gstatic.com', 'ai.google.dev', 'ai.google',
  'aistudio.google.com', 'makersuite.google.com', 'bard.google.com', 'labs.google',
  'labs.google.com', 'notebooklm.google.com', 'notebooklm.google', 'notebook.google',
  'notebook.google.com', 'jules.google', 'jules.google.com', 'flow.google', 'flow.google.com',
  'opal.google', 'opal.google.com', 'stitch.withgoogle.com', 'antigravity.google',
  'antigravity.google.com', 'antigravity.static.usercontent.goog', 'antigravity-unleash.goog',
  'generativelanguage.googleapis.com', 'aiplatform.googleapis.com', 'aisandbox-pa.googleapis.com',
  'cloudaicompanion.googleapis.com', 'cloudcode-pa.googleapis.com', 'daily-cloudcode-pa.googleapis.com',
  'aicode.googleapis.com', 'aida.googleapis.com', 'businessaicode.googleapis.com',
  'antigravity-pa.googleapis.com', 'antigravity.googleapis.com', 'appsgenaiserver-pa.googleapis.com',
  'geller-pa.googleapis.com', 'proactivebackend-pa.googleapis.com', 'robinfrontend-pa.googleapis.com',
  'notebooklm-pa.googleapis.com', 'notebooklm.googleapis.com', 'labstailwind.pa.googleapis.com',

  // GitHub Copilot、Microsoft Copilot、Azure OpenAI / Foundry 和 Amazon Q / Kiro
  'githubcopilot.com', 'copilot.github.com', 'copilot-reports.github.com',
  'copilot-proxy.githubusercontent.com', 'copilot-telemetry.githubusercontent.com',
  'copilot-telemetry-service.githubusercontent.com', 'copilot-workspace.githubnext.com',
  'copilotprodattachments.blob.core.windows.net', 'models.github.ai',
  'copilot.microsoft.com', 'copilot.cloud.microsoft', 'copilotstudio.microsoft.com',
  'openai.azure.com', 'openai.azure.us', 'ai.azure.com', 'ai.azure.us', 'kiro.dev',

  // 编程助手、终端、代码审查和托管开发代理
  'cursor.com', 'cursor.sh', 'cursorapi.com', 'cursor-cdn.com', 'cursorvm.com',
  'windsurf.com', 'windsurf.build', 'codeium.com', 'codeiumdata.com', 'augmentcode.com',
  'jetbrains.ai', 'ai.jetbrains.com', 'grazie.ai', 'grazie.aws.intellij.net', 'tabnine.com', 'cody-gateway.sourcegraph.com',
  'continue.dev', 'cline.bot', 'roocode.com', 'opencode.ai', 'models.dev',
  'ampcode.com', 'aider.chat', 'zed.dev', 'warp.dev', 'factory.ai',
  'devin.ai', 'cognition.ai', 'openhands.dev', 'all-hands.dev', 'coderabbit.ai',
  'greptile.com', 'qodo.ai', 'sweep.dev', 'blackbox.ai', 'trae.ai',
  'trae.cn', 'qoder.com', 'qoder.cn', 'codebuddy.ai', 'codebuddy.cn', 'comate.baidu.com',
  'lingma.aliyun.com', 'tongyi.aliyun.com', 'bolt.new', 'lovable.dev', 'v0.dev', 'v0.app',

  // Coding Plan、Token Plan 和国内厂商国际站。必须在 cn、百度、阿里、腾讯直连之前。
  'dashscope.aliyuncs.com', 'dashscope-intl.aliyuncs.com', 'dashscope-us.aliyuncs.com',
  'maas.aliyuncs.com', 'bailian.console.aliyun.com', 'modelstudio.console.alibabacloud.com',
  'qwen.ai', 'qwencloud.com', 'modelscope.cn', 'modelscope.ai',
  'bigmodel.cn', 'z.ai', 'zhipuai.cn', 'chatglm.cn',
  'kimi.com', 'kimi.ai', 'moonshot.ai', 'moonshot.cn',
  'minimax.io', 'minimaxi.com', 'minimax.chat', 'hailuoai.video',
  'deepseek.com', 'xiaomimimo.com', 'mimo.mi.com',
  'ark.cn-beijing.volces.com', 'ark.ap-southeast.bytepluses.com',
  'doubao.com', 'coze.com', 'coze.cn', 'coze.site',
  'tokenhub.tencentmaas.com', 'codingplan.tencentcloudapi.com', 'api.lkeap.cloud.tencent.com', 'hunyuan.tencent.com',
  'hunyuan.cloud.tencent.com', 'hunyuan.tencentcloudapi.com', 'yuanbao.tencent.com',
  'qianfan.baidubce.com', 'qianfan.cloud.baidu.com', 'aip.baidubce.com', 'yiyan.baidu.com',
  'modelarts-maas.com', 'siliconflow.cn', 'siliconflow.com', 'stepfun.com', 'stepfun.ai',
  'lingyiwanwu.com', '01.ai', 'baichuan-ai.com', 'spark-api.xf-yun.com',
  'xinghuo.xfyun.cn', 'sensenova.cn', 'iflow.cn',

  // 海外模型、推理平台、聚合网关、嵌入和重排
  'x.ai', 'grok.com', 'perplexity.ai', 'perplexity.com', 'pplx.ai',
  'ppl-ai-file-upload.s3.amazonaws.com', 'pplx-res.cloudinary.com',
  'mistral.ai', 'cohere.com', 'cohere.ai', 'groq.com', 'together.ai', 'together.xyz',
  'openrouter.ai', 'fireworks.ai', 'cerebras.ai', 'sambanova.ai', 'deepinfra.com',
  'nebius.ai', 'tokenfactory.nebius.com', 'inference.nebius.com', 'novita.ai',
  'hyperbolic.xyz', 'chutes.ai', 'featherless.ai', 'baseten.co', 'baseten.com',
  'ai21.com', 'aleph-alpha.com', 'voyageai.com', 'jina.ai', 'nomic.ai',
  'build.nvidia.com', 'integrate.api.nvidia.com', 'ai.api.nvidia.com', 'inference.ai.nvidia.com',
  'huggingface.co', 'huggingface.com', 'hf.co', 'hf.space', 'hf-mirror.com', 'huggingface.cloud',
  'ollama.com', 'ollama.ai', 'lmstudio.ai', 'replicate.com', 'replicate.delivery',
  'fal.ai', 'fal.run', 'fal.media', 'modal.com', 'modal.run', 'runpod.ai', 'runpod.io',
  'lambda.ai', 'inference.net', 'lepton.ai', 'friendli.ai',
  'ai-gateway.vercel.sh', 'gateway.ai.cloudflare.com', 'portkey.ai', 'litellm.ai',
  'helicone.ai', 'requesty.ai', 'unify.ai', 'anyscale.com', 'poe.com', 'character.ai',

  // Agent API、MCP、搜索/抓取、浏览器与沙箱、工作流和可观测性
  'mcp.github.com', 'mcp.cloudflare.com', 'agents.cloudflare.com',
  'modelcontextprotocol.io', 'context7.com', 'smithery.ai', 'glama.ai', 'composio.dev',
  'composio.io', 'mcp.so', 'mcp.run', 'mcp.notion.com', 'mcp.figma.com',
  'mcp.linear.app', 'mcp.atlassian.com', 'mcp.stripe.com', 'mcp.vercel.com',
  'mcp.supabase.com', 'mcp.sentry.dev', 'mcp.zapier.com',
  'deepwiki.com', 'tavily.com', 'exa.ai', 'firecrawl.dev', 'api.search.brave.com',
  'serper.dev', 'serpapi.com', 'searchapi.io', 'parallel.ai', 'you.com',
  'browserbase.com', 'browser-use.com', 'browserless.io', 'stagehand.dev',
  'e2b.dev', 'e2b.app', 'daytona.io', 'daytona.work', 'sandbox.vercel.com',
  'langchain.com', 'langchain.dev', 'langsmith.com', 'langfuse.com', 'llamaindex.ai',
  'crewai.com', 'dify.ai', 'flowiseai.com', 'openclaw.ai', 'clawhub.ai', 'manus.im',
  'genspark.ai', 'lindy.ai', 'mem0.ai', 'zep.ai', 'pinecone.io', 'weaviate.io',
  'qdrant.io', 'unstructured.io', 'braintrust.dev', 'wandb.ai',

  // 多模态、语音与实时模型
  'stability.ai', 'midjourney.com', 'runwayml.com', 'lumalabs.ai',
  'klingai.com', 'klingai.kuaishou.com', 'pika.art', 'ideogram.ai', 'bfl.ai',
  'blackforestlabs.ai', 'leonardo.ai', 'elevenlabs.io', 'deepgram.com',
  'assemblyai.com', 'cartesia.ai', 'play.ht', 'suno.com', 'udio.com', 'hume.ai',
  'vapi.ai', 'retellai.com', 'heygen.com', 'recraft.ai',
];

// 只匹配完整主机。正则使用 [.]，避免在 JS、YAML 和 Mihomo 之间重复转义。
export const AI_PATTERNS = [
  '^([a-z0-9-]+[.])?(bedrock(-agent|-agent-runtime|-agentcore|-agentcore-control|-runtime|-mantle)?|q|codewhisperer)(-fips)?[.][a-z0-9-]+[.](amazonaws[.]com([.]cn)?|api[.]aws)$',
  '^[a-z0-9-]+-aiplatform[.]googleapis[.]com$',
  '^(alkalicore-pa|alkalimakersuite-pa|webchannel-alkalimakersuite-pa|geminiweb-pa|appsgenaiserver-pa|aicode)[.]clients6?[.]google[.]com$',
  '^(production-copilot-host|chatgpt-async-webps-prod)(-[a-z0-9-]+)?[.]webpubsub[.]azure[.]com$',
  '^copilot-proxy[.][a-z0-9-]+[.]ghe[.]com$',
];

export const AI_ITEMS = [
  ...AI_DOMAINS,
  ...AI_PATTERNS.map(pattern => 'DOMAIN-REGEX,' + pattern),
];
