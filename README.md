# Tree New Bee 接口请求（dsh-tree-new-bee-api-client）

在 DSH 里调试 HTTP 接口的类 Postman 工具。构造请求、保存集合、管理环境、看响应和日志——都在一个面板里完成，还能从 Swagger 文档一键导入接口。

## 安装

### 方式一：通过 dsh-market 搜索安装（推荐）

如果你已经安装并配置好 **dsh-market** 插件，这是最简单的方式：

1. 打开 DSH 的**插件**页面，进入 **dsh-market**（「发现」标签页）。
2. 在搜索框输入插件名称 **Tree New Bee 接口请求**（或 `dsh-tree-new-bee-api-client`）。
3. 找到对应卡片，点**安装**，在确认框里核对来源后确认即可。
4. 安装后打开左侧栏对应入口就能用了。

> 如果「发现」里还没有插件索引，先添加索引源：打开**插件**页面 → **实验性插件** → 开启**自定义插件索引** → 「已安装」旁的**发现**标签 → **添加索引源**，填入：
> ```
> https://gougou1993.github.io/gougou1993-dsh-plugin-index-repo/index.json
> ```
> 索引源属于当前 profile；请从可信来源获取，安装前确认框会显示版本来源（npm 包与注册表）。

### 方式二：命令行安装（CLI / 源码环境）

如果你用命令行运行 DSH，可以把它作为组合包安装到某个 profile（内部由 pnpm 完成安装）：

```sh
dsh plugin --profile desktop add @oakzhong/dsh-tree-new-bee-api-client
```

- 把 `desktop` 换成你的 profile 名。
- 想装指定版本：`dsh plugin --profile desktop add @oakzhong/dsh-tree-new-bee-api-client@1.3.12`。
- 安装后用 `dsh --profile desktop` 启动即可；`dsh plugin --profile desktop remove @oakzhong/dsh-tree-new-bee-api-client` 可卸载。

> 需要 Node.js 24.22.3+ 与 DSH 0.2.x。该包会声明 `dsh.bundle`，安装时自动加入 profile 的组合列表。

## 它能帮你做什么

- **发请求**：选方法、填 URL，设置 Params、Headers、Body，点发送就看到结果。
- **各种请求体**：支持 form-data、x-www-form-urlencoded、raw（Text/JSON/JavaScript/HTML/XML）、binary 文件——和 Postman 一样顺手。
- **环境变量**：创建环境、定义变量，在 URL/参数/请求头/请求体里用 `{{变量名}}` 引用，发送时自动替换。
- **集合树**：把常用请求存进文件夹，双击即可加载；支持移动、重命名、搜索整理。
- **看响应**：状态码、耗时、大小一目了然；Body 可一键格式化 JSON，还有响应头标签页。
- **历史与日志**：每次请求都自动记录，可按 URL/方法/状态搜索；日志保留完整请求与响应，方便排查问题。
- **导入导出**：集合和工作区可导出成 JSON 备份；支持从 Swagger 2.0 / OpenAPI 3.x 文档（JSON 或 URL）批量导入接口。
- **让 AI 帮忙**：在对话里就能发请求、看接口返回结果。

## 快速开始

1. 在 DSH 左侧栏打开「Tree New Bee 接口请求」。
2. 选好方法（GET/POST 等），填 URL（如 `https://api.example.com/users`）。
3. 按需填 Params / Headers / Body，点「发送」。
4. 在下方看状态码、响应内容和耗时；把常用请求保存到集合树，下次双击就能用。

> 只支持 `http://` 和 `https://` 地址，请求由 DSH 宿主端发出。

## 请求构造

- **Params**：键值对，自动拼到 URL 查询串。
- **Headers**：键值对，带常用请求头库、多选批量添加、自定义请求头定义（名称、默认值、说明）。
- **Body 类型**（选中后自动设置对应 Content-Type）：
  - none — 无请求体
  - form-data — 键值对，每行可切换文本/文件
  - x-www-form-urlencoded — 序列化为 `k=v`
  - raw — 文本编辑器，可选 Text / JSON / JavaScript / HTML / XML
  - binary — 单个二进制文件作为请求体

## 环境与变量

- 创建环境并设置变量（如 `baseUrl`），在请求各处用 `{{baseUrl}}` 引用。
- 变量在发送时替换，方便在本地/测试/生产环境间切换，不用改请求本身。

## 集合与历史

- 请求保存到嵌套文件夹树，双击加载回编辑器，支持搜索和「移动到」整理。
- **历史**：每次发送记录 URL、方法、状态、时间，点条目回填。
- **日志**：最近 200 条完整请求/响应记录，点开详情可看请求头、请求体、响应头、响应体，各部分带复制按钮（文件上传只记文件名）。

## Swagger / OpenAPI 导入

- 点「导入 Swagger」，粘贴 Swagger 2.0 / OpenAPI 3.x 的 JSON，或填 URL 拉取。
- 按 tag 分组生成请求，`{id}` 路径参数转为 `:id`，自动填入 query 参数和 body 示例。
- 可指定 baseUrl（留空用文档的 servers/host）和目标文件夹；重复导入同一文档会替换旧内容，不堆叠。


## 让 AI 帮你操作

在对话里用大白话就能发请求、查集合和环境；也可以点名工具。集合与环境数据保存在宿主端，面板和 AI 工具共用同一份。

| 你能说 | 对应能力 |
| --- | --- |
| "用 GET 请求 https://api.example.com/users" | `tree_new_bee_request` |
| "发一下集合里那个叫'登录'的请求" | `tree_new_bee_send_saved`（自动套用当前环境的 `{{变量}}`）|
| "列出我保存的请求" | `tree_new_bee_list_requests` |
| "看看有哪些环境和变量" | `tree_new_bee_list_envs` |

也可以手动输入斜杠命令：

| 命令 | 作用 |
| --- | --- |
| `/tree request GET https://api.example.com/users` | 发请求（用当前环境的变量替换）|

> 说明：AI 工具支持任意 HTTP 方法（GET/POST/PUT/DELETE 等），只接受 `http://` / `https://` 地址。写操作请求由你自行确认目标地址。刚装完 AI 看不到能力时，新开一个对话。
