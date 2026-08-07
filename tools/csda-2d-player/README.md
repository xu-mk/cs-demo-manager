# CSDA 2D Player

独立的浏览器 2D 回放工具：读取 [cs-demo-analyzer](https://github.com/akiver/cs-demo-analyzer)（`csda`）导出的 `out` 目录，在雷达上按 tick 播放人物位置。

不依赖本仓库的 Electron / PostgreSQL；只复用地图校准参数与雷达 PNG。

## 准备导出数据

在 Windows 上对某场 demo 导出（推荐 CSDM 兼容格式 + 位置）：

```bat
csda -demo-path=F:\demos\match.dem -output=F:\csda\out -format=csdm -positions
```

导出后目录里至少要有：

- `{demoName}_demo.csv` — 地图名、tickrate
- `{demoName}_positions.csv` — 人物位置（需要 `-positions`）
- `{demoName}_rounds.csv` — 可选，回合边界
- `{demoName}_kills.csv` — 可选，死亡标记

也支持选择单个 `-format=json -positions` 导出的 JSON 文件。

## 启动

```bash
cd tools/csda-2d-player
npm install
npm run dev
```

浏览器打开终端提示的地址（默认 `http://localhost:5178`）：

1. 点 **打开 out 目录**，选择 `F:\csda\out`（Chrome / Edge）
2. 或点 **选择文件**，多选该目录下的 `*.csv`
3. 也可用 **加载示例** 验证播放器本身

## 操作

- `Space` / 播放按钮：播放暂停
- 左侧回合列表：切换回合
- 速度：0.5x / 1x / 2x / 4x
- 拖动 Tick 滑条：seek

## 说明

- 坐标换算与 CS Demo Manager 一致：`(x - posX) / scale`，`y` 轴翻转
- 雷达图来自仓库 `static/images/maps/{cs2|csgo}/radars/`
- 大文件会在浏览器内存中解析；整场 positions 很大时建议只导出需要的 demo，或后续按 round 拆分
