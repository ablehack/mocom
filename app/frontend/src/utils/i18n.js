/**
 * 简易 i18n 系统（全局单例 + 响应式）
 */
import { ref, computed } from 'vue'
import { loadConfig, saveConfig } from './storage'

// 全局状态（单例）
const savedConfig = loadConfig()
const currentLang = ref(savedConfig.lang || 'zh')

const locales = {
  zh: {
    // 通用
    appName: 'mocom',
    about: '关于',
    connect: '连接',
    disconnect: '断开',
    connecting: '连接中...',
    connected: '已连接',
    disconnected: '未连接',

    // 连接类型
    serial: '串口',
    websocket: 'WebSocket',
    tcp: 'TCP',
    udp: 'UDP',

    // 侧边栏
    connectionList: '连接列表',
    connectionConfig: '连接配置',
    addConnection: '添加连接',
    deleteConnection: '删除连接',
    renameConnection: '重命名',
    unnamed: '未命名',

    // 串口配置
    baudRate: '波特率',
    dataBits: '数据位',
    stopBits: '停止位',
    parity: '校验位',
    flowControl: '流控',
    noPort: '未选择',
    parityNone: '无 (None)',
    parityOdd: '奇校验 (Odd)',
    parityEven: '偶校验 (Even)',
    flowNone: '无',
    flowHardware: '硬件 (RTS/CTS)',

    // WebSocket 配置
    url: 'URL',
    urlPlaceholder: 'ws:// 或 wss:// 开头',
    address: '地址',
    addressPlaceholder: '如 localhost 或 192.168.1.1',
    port: '端口',
    protocol: '协议',

    // TCP / UDP 配置
    host: '主机',
    hostPlaceholder: '如 localhost 或 192.168.1.1',
    portPlaceholder: '端口号',
    localPort: '本地端口',
    localPortPlaceholder: '0 = 自动',
    localPortHint: '本地绑定端口，0 表示系统自动分配',
    mode: '模式',
    clientMode: '客户端',
    serverMode: '服务端',
    unicastMode: '单播',
    broadcastMode: '广播',
    multicastMode: '组播',
    bindAddress: '监听地址',
    listenPort: '监听端口',
    serverHostPlaceholder: '留空监听所有网卡',
    broadcastHostPlaceholder: '如 255.255.255.255',
    multicastHostPlaceholder: '如 239.1.1.1',

    // 接收区
    receiveData: '接收数据',
    showTimestamp: '时间戳',
    wordWrap: '自动换行',
    saveLog: '保存日志',
    clear: '清空',
    emptyHint: '暂无数据，连接后收发的数据将显示在此处',
    logSaved: '日志已保存',
    logCleared: '已清空日志',
    noDataToSave: '暂无数据可保存',
    rxFormatEscape: '转义',
    rxFormatNewline: '换行',
    rxFormatJson: 'JSON',
    search: '搜索',
    searchPlaceholder: '搜索接收数据...',
    searchNext: '下一个匹配',
    searchPrev: '上一个匹配',
    searchClose: '关闭搜索',
    searchNoResult: '无匹配结果',

    // 发送区
    sendData: '发送数据',
    lineEnding: '换行',
    send: '发送',
    clearInput: '清空',
    byteCount: '字节',
    sendPlaceholderAscii: '输入要发送的文本，Ctrl+Enter 发送',
    sendPlaceholderHex: '输入十六进制数据，如：AA BB CC 0D 0A',
    pleaseConnect: '请先连接设备',
    pleaseEnterData: '请输入要发送的数据',
    invalidHex: '十六进制数据格式不正确',

    // 预设
    presets: '预设指令',
    managePresets: '管理预设',
    noPresetsHint: '点击设置图标添加预设指令',
    addPreset: '添加预设',
    editPreset: '编辑预设',
    presetName: '名称',
    presetNamePlaceholder: '请输入预设名称',
    presetContent: '内容',
    presetNameRequired: '请输入预设名称',
    presetContentRequired: '请输入预设内容',
    presetSaved: '预设已保存',
    presetDeleted: '预设已删除',
    confirmDeletePreset: '删除预设',
    confirmDeletePresetDesc: '确定要删除此预设吗？',
    noPresets: '暂无预设，点击上方"添加预设"按钮创建',
    noPresetsToExport: '没有可导出的预设',
    presetsExported: '预设已导出',
    import: '导入',
    export: '导出',
    invalidPresetFile: '预设文件格式不正确',
    noValidPresets: '没有找到有效的预设',
    presetsImported: '已导入 {n} 个预设',
    importFailed: '导入失败',
    sendMode: '发送模式',
    clickToExpand: '点击展开',
    clickToCollapse: '点击收起',
    dragToResizeWidth: '拖拽调整宽度',
    clickToSend: '点击发送',
    dragToSort: '拖动排序',
    dragImportHint: '拖拽 JSON 文件到此处导入',
    timerLoop: '定时循环',
    enableTimerLoop: '定时循环发送',
    intervalMs: '间隔(毫秒)',
    repeatCount: '循环次数',
    repeatHint: '0 表示无限循环',
    startTimer: '开启定时',
    stopTimer: '停止定时',
    startLoop: '开始循环',
    autoEnable: '自动激活',
    autoDisable: '停止自动激活',
    useRegex: '正则表达式',
    autoPatternsPlaceholder: '每行一条匹配规则',
    autoPatternsHint: '收到匹配的消息时自动发送一次',
    startAuto: '启用监听',
    autoNoPatterns: '请至少填写一条匹配规则',
    addGroup: '添加分组',
    presetGroup: '所属分组',
    ungrouped: '未分组',
    groupName: '分组名称',
    groupNamePlaceholder: '请输入分组名称',
    groupNameRequired: '请输入分组名称',
    renameGroup: '重命名分组',
    deleteGroup: '删除分组',
    confirmDeleteGroup: '删除分组',
    confirmDeleteGroupDesc: '确定要删除此分组吗？分组内的预设将移至"未分组"。',
    groupDeleted: '分组已删除',
    groupSaved: '分组已保存',
    exportGroupsTitle: '选择要导出的分组',
    importGroupsTitle: '选择要导入的分组',
    noGroupsToExport: '没有可导出的分组',
    groupsExported: '已导出 {n} 个分组',
    groupsImported: '已导入 {n} 个分组',
    selectAll: '全选',
    clearSelection: '清空',
    exportSelected: '导出选中',
    importSelected: '导入选中',
    defaultGroup: '默认分组',
    defaultTag: '默认',
    deletePreset: '删除预设',
    managePresetCmd: '管理指令',
    untitledGroup: '未命名分组',

    // 提示
    connectSuccess: '连接成功',
    connectFailed: '连接失败',
    disconnectedInfo: '已断开连接',
    connectionNameExists: '连接名称已存在',
    confirmDelete: '确认删除此连接？',
    cannotDeleteActive: '当前连接无法删除',

    // 关于
    aboutTitle: '关于 mocom',
    version: '版本',
    description: '串口 / WebSocket / TCP / UDP 调试工具',
    feature1: '串口通信 (原生串口)',
    feature2: 'WebSocket / TCP / UDP 通信',
    feature3: 'Hex / ASCII 切换显示',
    feature4: '多连接管理',
    feature5: '配置持久化 (localStorage)',

    // 主题
    theme: '主题',
    lightMode: '亮色模式',
    darkMode: '暗色模式',
    autoMode: '跟随系统',

    // 语言
    language: '语言',
    dragToResize: '拖拽调整高度',

    // naive-ui 相关（保持一致）
    confirm: '确认',
    cancel: '取消',
    ok: '确定'
  },
  en: {
    // General
    appName: 'mocom',
    about: 'About',
    connect: 'Connect',
    disconnect: 'Disconnect',
    connecting: 'Connecting...',
    connected: 'Connected',
    disconnected: 'Disconnected',

    // Connection types
    serial: 'Serial',
    websocket: 'WebSocket',
    tcp: 'TCP',
    udp: 'UDP',

    // Sidebar
    connectionList: 'Connections',
    connectionConfig: 'Config',
    addConnection: 'Add Connection',
    deleteConnection: 'Delete',
    renameConnection: 'Rename',
    unnamed: 'Unnamed',

    // Serial config
    baudRate: 'Baud Rate',
    dataBits: 'Data Bits',
    stopBits: 'Stop Bits',
    parity: 'Parity',
    flowControl: 'Flow Control',
    noPort: 'None',
    parityNone: 'None',
    parityOdd: 'Odd',
    parityEven: 'Even',
    flowNone: 'None',
    flowHardware: 'Hardware (RTS/CTS)',

    // WebSocket config
    url: 'URL',
    urlPlaceholder: 'Starts with ws:// or wss://',
    address: 'Address',
    addressPlaceholder: 'e.g. localhost or 192.168.1.1',
    port: 'Port',
    protocol: 'Protocol',

    // TCP/UDP config
    host: 'Host',
    hostPlaceholder: 'e.g. localhost or 192.168.1.1',
    portPlaceholder: 'Port number',
    localPort: 'Local Port',
    localPortPlaceholder: '0 = auto',
    localPortHint: 'Local bind port, 0 means auto',
    mode: 'Mode',
    clientMode: 'Client',
    serverMode: 'Server',
    unicastMode: 'Unicast',
    broadcastMode: 'Broadcast',
    multicastMode: 'Multicast',
    bindAddress: 'Bind Address',
    listenPort: 'Listen Port',
    serverHostPlaceholder: 'Empty = all interfaces',
    broadcastHostPlaceholder: 'e.g. 255.255.255.255',
    multicastHostPlaceholder: 'e.g. 239.1.1.1',

    // Receive panel
    receiveData: 'Receive',
    showTimestamp: 'Timestamp',
    wordWrap: 'Word Wrap',
    saveLog: 'Save Log',
    clear: 'Clear',
    emptyHint: 'No data yet. Data will appear here after connecting.',
    logSaved: 'Log saved',
    logCleared: 'Log cleared',
    noDataToSave: 'No data to save',
    rxFormatEscape: 'Escaped',
    rxFormatNewline: 'Newline',
    rxFormatJson: 'JSON',
    search: 'Search',
    searchPlaceholder: 'Search received data...',
    searchNext: 'Next match',
    searchPrev: 'Previous match',
    searchClose: 'Close search',
    searchNoResult: 'No matches',

    // Send panel
    sendData: 'Send',
    lineEnding: 'Line End',
    send: 'Send',
    clearInput: 'Clear',
    byteCount: 'bytes',
    sendPlaceholderAscii: 'Enter text to send, Ctrl+Enter to send',
    sendPlaceholderHex: 'Enter hex data, e.g. AA BB CC 0D 0A',
    pleaseConnect: 'Please connect first',
    pleaseEnterData: 'Please enter data to send',
    invalidHex: 'Invalid hex data format',

    // Presets
    presets: 'Presets',
    managePresets: 'Manage Presets',
    noPresetsHint: 'Click the settings icon to add preset commands',
    addPreset: 'Add Preset',
    editPreset: 'Edit Preset',
    presetName: 'Name',
    presetNamePlaceholder: 'Enter preset name',
    presetContent: 'Content',
    presetNameRequired: 'Please enter a preset name',
    presetContentRequired: 'Please enter preset content',
    presetSaved: 'Preset saved',
    presetDeleted: 'Preset deleted',
    confirmDeletePreset: 'Delete Preset',
    confirmDeletePresetDesc: 'Are you sure you want to delete this preset?',
    noPresets: 'No presets yet. Click "Add Preset" above to create one.',
    noPresetsToExport: 'No presets to export',
    presetsExported: 'Presets exported',
    import: 'Import',
    export: 'Export',
    invalidPresetFile: 'Invalid preset file format',
    noValidPresets: 'No valid presets found',
    presetsImported: 'Imported {n} presets',
    importFailed: 'Import failed',
    sendMode: 'Send Mode',
    clickToExpand: 'Click to expand',
    clickToCollapse: 'Click to collapse',
    dragToResizeWidth: 'Drag to resize',
    clickToSend: 'Click to send',
    dragToSort: 'Drag to sort',
    dragImportHint: 'Drag JSON file here to import',
    timerLoop: 'Timed Loop',
    enableTimerLoop: 'Timed Loop Send',
    intervalMs: 'Interval (ms)',
    repeatCount: 'Repeat count',
    repeatHint: '0 = infinite loop',
    startTimer: 'Start timer',
    stopTimer: 'Stop timer',
    startLoop: 'Start loop',
    autoEnable: 'Auto trigger',
    autoDisable: 'Stop auto trigger',
    useRegex: 'Regex',
    autoPatternsPlaceholder: 'One rule per line',
    autoPatternsHint: 'Send once when a matching message arrives',
    startAuto: 'Start listening',
    autoNoPatterns: 'Enter at least one rule',
    addGroup: 'Add Group',
    presetGroup: 'Group',
    ungrouped: 'Ungrouped',
    groupName: 'Group Name',
    groupNamePlaceholder: 'Enter group name',
    groupNameRequired: 'Please enter a group name',
    renameGroup: 'Rename Group',
    deleteGroup: 'Delete Group',
    confirmDeleteGroup: 'Delete Group',
    confirmDeleteGroupDesc: 'Delete this group? Presets inside will be moved to "Ungrouped".',
    groupDeleted: 'Group deleted',
    groupSaved: 'Group saved',
    exportGroupsTitle: 'Select groups to export',
    importGroupsTitle: 'Select groups to import',
    noGroupsToExport: 'No groups to export',
    groupsExported: 'Exported {n} groups',
    groupsImported: 'Imported {n} groups',
    selectAll: 'Select all',
    clearSelection: 'Clear',
    exportSelected: 'Export selected',
    importSelected: 'Import selected',
    defaultGroup: 'Default',
    defaultTag: 'Default',
    deletePreset: 'Delete Preset',
    managePresetCmd: 'Manage command',
    untitledGroup: 'Untitled group',

    // Messages
    connectSuccess: 'Connected',
    connectFailed: 'Connection failed',
    disconnectedInfo: 'Disconnected',
    connectionNameExists: 'Connection name already exists',
    confirmDelete: 'Delete this connection?',
    cannotDeleteActive: 'Cannot delete active connection',

    // About
    aboutTitle: 'About mocom',
    version: 'Version',
    description: 'Serial / WebSocket / TCP / UDP debug tool',
    feature1: 'Serial (native port)',
    feature2: 'WebSocket / TCP / UDP',
    feature3: 'Hex / ASCII toggle',
    feature4: 'Multi-connection',
    feature5: 'LocalStorage persistence',

    // Theme
    theme: 'Theme',
    lightMode: 'Light Mode',
    darkMode: 'Dark Mode',
    autoMode: 'Auto (System)',

    // Language
    language: 'Language',
    dragToResize: 'Drag to resize',

    // Misc
    confirm: 'Confirm',
    cancel: 'Cancel',
    ok: 'OK'
  }
}

// naive-ui locale 映射 - 已移除 naive-ui，仅保留兼容导出
const naiveLocales = {
  zh: null,
  en: null
}

export function useI18n() {
  function setLang(lang) {
    if (locales[lang]) {
      currentLang.value = lang
      const cfg = loadConfig()
      cfg.lang = lang
      saveConfig(cfg)
    }
  }

  function toggleLang() {
    setLang(currentLang.value === 'zh' ? 'en' : 'zh')
  }

  // 注意：t 函数在模板中使用时，因为读取了 currentLang.value
  // Vue 会自动收集依赖，语言变化时组件会重新渲染
  // 支持简单的参数插值：t('key', { n: 5 }) 会替换字符串中的 {n}
  function t(key, params) {
    const dict = locales[currentLang.value] || locales.zh
    let str = dict[key] || key
    if (params && typeof params === 'object') {
      for (const k of Object.keys(params)) {
        str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), params[k])
      }
    }
    return str
  }

  const lang = computed(() => currentLang.value)
  const naiveLocale = computed(() => naiveLocales[currentLang.value] || null)

  return {
    lang,
    t,
    setLang,
    toggleLang,
    naiveLocale
  }
}
