# Claude 指南

本仓库的开发约定、架构说明和验证要求统一维护在 [AGENTS.md](AGENTS.md)。

开始修改前请先阅读 `AGENTS.md`，并以其中内容为准。

项目约定见 [中继模式](AGENTS.md#relay-default)。表单默认开启 api.v1.mk 中继，保留手动关闭选项和失败回退。

完整配置默认开启网站出口 IPv4 和 WebRTC 严格防护。保留 IPv6 节点入口，详见 [网络防护](README.md#网络防护)。
