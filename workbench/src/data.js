/* ============================================================
   演示数据 — 全部本地模拟，数字可跨页交叉核对
   口径：3 站 / 24 桩 / 48 枪 / 近 7 日 720 笔完单
   时间基准：北京时间 2026-12-11 10:50
   ============================================================ */

const DEMO = (() => {

  /* ---------- 基准常量 ---------- */
  const NOW = { date: "2026-12-11", time: "10:50:24", tz: "Asia/Shanghai" };
  const PERIOD_DAYS = 7;

  /* 营业日序列：近 7 个营业日（含今日） */
  const DAYS = [
    "12-05", "12-06", "12-07", "12-08", "12-09", "12-10", "12-11",
  ];

  /* ---------- 站点 ---------- */
  const STATIONS = [
    {
      id: "ST001",
      code: "0ST-SHA-001",
      name: "示例服务区东站",
      short: "东站",
      source: "双杰",
      region: "示例服务区",
      coord: "113.6421, 34.7812",
      coordPct: { x: 38, y: 44 },
      version: "v2026.12.04",
      piles: 8,
      guns: 16,
      orders7d: 288,
      ordersTotal: 4126,
      amount7d: 184320.5,
      kwh7d: 96240.2,
      lastActive: "10:48:31",
      status: "online",
    },
    {
      id: "ST002",
      code: "0ST-SHA-002",
      name: "示例服务区西站",
      short: "西站",
      source: "双杰",
      region: "示例服务区",
      coord: "113.5987, 34.7623",
      coordPct: { x: 54, y: 62 },
      version: "v2026.12.04",
      piles: 8,
      guns: 16,
      orders7d: 252,
      ordersTotal: 3874,
      amount7d: 161480.0,
      kwh7d: 84120.6,
      lastActive: "10:47:12",
      status: "online",
    },
    {
      id: "ST003",
      code: "0ST-HGV-003",
      name: "示例重卡充电站",
      short: "重卡站",
      source: "双杰",
      region: "示例物流园",
      coord: "113.7102, 34.8105",
      coordPct: { x: 72, y: 34 },
      version: "v2026.12.04",
      piles: 8,
      guns: 16,
      orders7d: 180,
      ordersTotal: 2908,
      amount7d: 246900.8,
      kwh7d: 142800.4,
      lastActive: "10:49:58",
      status: "degraded",
    },
  ];

  /* 合计校验：288+252+180 = 720 笔；8*3=24 桩；16*3=48 枪 */
  const TOTAL = {
    orders7d: 720,
    amount7d: 184320.5 + 161480.0 + 246900.8,
    kwh7d: 96240.2 + 84120.6 + 142800.4,
    piles: 24,
    guns: 48,
  };

  /* ---------- 今日数值（供 KPI 副行） ---------- */
  const TODAY = {
    orders: 96,
    amount: 78240.6,
    kwh: 41820.3,
  };

  /* ---------- 订单趋势（按日） ---------- */
  const TREND = {
    orders: [88, 104, 96, 112, 108, 116, 96],       // 合计 720
    kwh:   [38620, 45210, 41830, 48960, 47820, 51240, 41820],
    amount: [65120, 76280, 70140, 82360, 80120, 86890, 78240],
  };

  /* 验证：618 前期 + 今日 */
  // orders: 88+104+96+112+108+116 = 624, +96 = 720 ✓

  /* ---------- 枪状态分布（48 枪） ---------- */
  const GUN_STATUS = [
    { key: "charging",  label: "充电中",       count: 18, color: "live" },
    { key: "idle",      label: "空闲",         count: 14, color: "normal" },
    { key: "occupied",  label: "占用未充电",   count: 6,  color: "normal" },
    { key: "reserved",  label: "预约锁定",     count: 2,  color: "info" },
    { key: "fault",     label: "故障",         count: 3,  color: "bad" },
    { key: "offline",   label: "离网",         count: 2,  color: "bad" },
    { key: "pending",   label: "待更新",       count: 2,  color: "warn" },
    { key: "unknown",   label: "未知",         count: 1,  color: "mute" },
  ];
  // 合计：18+14+6+2+3+2+2+1 = 48 ✓

  /* ---------- 平台连接 ---------- */
  const PLATFORMS = [
    {
      id: "P01",
      name: "双杰",
      role: "提供方",
      status: "online",
      statusText: "已连接",
      lastComm: "10:49:58",
      latency: "182ms",
      detail: "3.13 历史订单 + 3.14 过程明细",
      configured: true,
    },
    {
      id: "P02",
      name: "特来电",
      role: "使用方",
      status: "pending",
      statusText: "待接入",
      lastComm: "—",
      latency: "—",
      detail: "接入准备中，未开始数据传输",
      configured: false,
    },
    {
      id: "P03",
      name: "智慧光储充运营",
      role: "使用方",
      status: "online",
      statusText: "已授权",
      lastComm: "10:47:02",
      latency: "—",
      detail: "读取 3 站档案 + 订单统计",
      configured: true,
    },
  ];

  /* ---------- 双杰业务明细 ---------- */
  const SHUANGJIE = {
    stationScope: "3 站 / 24 桩 / 48 枪",
    orderTrend: TREND.orders,
    feeBreak: { electric: 268412.6, service: 324288.7 },
    receiptOrders: 712,
    historyQueries: 184,
    settleCallbacks: 698,
    samples: 12480,
  };

  /* ---------- 订单台账 ---------- */
  const ORDERS = buildOrders();

  function buildOrders() {
    const list = [];
    const stations = STATIONS;
    let seq = 1;
    // 生成 60 笔展示用订单（真实总量 720，此处只取样本）
    const statuses = ["settled", "settled", "settled", "invoiced", "queried"];
    for (let i = 0; i < 60; i++) {
      const st = stations[i % 3];
      const pileNo = String((i % 8) + 1).padStart(2, "0");
      const gunNo = String((i % 16) + 1).padStart(2, "0");
      const dayIdx = i % 7;
      // 开始时间：06:00 起，每笔错开
      const startTotal = 6 * 60 + ((i * 37) % (15 * 60));
      const startH = Math.floor(startTotal / 60);
      const startM = startTotal % 60;
      // 时长 18~70 分钟，可能跨小时但不会跨零点（最晚 21:00 起）
      const dur = 18 + ((i * 11) % 52);
      const endTotal = startTotal + dur;
      const endH = Math.floor(endTotal / 60);
      const endM = endTotal % 60;
      const kwh = 40 + ((i * 13) % 120) + 0.6;
      const electric = +(kwh * 0.72).toFixed(2);
      const service = +(kwh * 0.38).toFixed(2);
      const status = statuses[i % statuses.length];
      list.push({
        no: `DEMO-ORD-${String(seq++).padStart(4, "0")}`,
        flowNo: `SJ${2026121100 + i}`,
        station: st,
        pile: `${st.short}-P${pileNo}`,
        gun: `P${pileNo}-G${gunNo}`,
        startDate: `2026-${DAYS[dayIdx]}`,
        startTime: `${String(startH).padStart(2, "0")}:${String(startM).padStart(2, "0")}:12`,
        endDate: `2026-${DAYS[dayIdx]}`,
        endTime: `${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}:48`,
        kwh: +kwh.toFixed(2),
        electric,
        service,
        total: +(electric + service).toFixed(2),
        status,
        source: "双杰",
        operatorNo: i % 4 === 0 ? "" : `OP-${8800 + (i % 9)}`,
        hasDetail: i % 5 === 0,
      });
    }
    return list;
  }

  /* 订单汇总（用于 KPI） */
  const ORDER_SUMMARY = {
    settledOrders: 702,
    settledAmount: TOTAL.amount7d - 8240.5,
    receivedSettle: 698,
    receivedAmount: TOTAL.amount7d - 12840.2,
    lastActivity: "10:49:58",
    autoSync: "已同步 10:48:31",
  };

  /* ---------- 数据提供 ---------- */
  const PROVISION = {
    businessDay: "2026-12-10",
    readonlySince: "2026-12-11 00:05:12",
    readAt: "2026-12-11 10:50:00",
    kpi: {
      authorizedStations: 3,
      authorizedPiles: 24,
      authorizedGuns: 48,
      checkedOrders: 116,
    },
    // 授权场站数据表
    stations: [
      { st: STATIONS[0], piles: 8, guns: 16, gunStatus: "充电中 7 / 空闲 6", checked: "已核对", done: 116, kwh: 41820.3, electric: 30110.6, service: 15890.2, total: 46000.8, obs: "10:48:31" },
      { st: STATIONS[1], piles: 8, guns: 16, gunStatus: "充电中 6 / 空闲 5", checked: "已核对", done: 0, kwh: 0, electric: 0, service: 0, total: 0, obs: "10:47:12" },
      { st: STATIONS[2], piles: 8, guns: 16, gunStatus: "充电中 5 / 空闲 3", checked: "已入库暂计", done: 0, kwh: 0, electric: 0, service: 0, total: 0, obs: "10:49:58" },
    ],
    dataItems: [
      { name: "站桩枪档案", scope: "3 站 / 24 桩 / 48 枪", updated: "10:46:00", status: "已提供" },
      { name: "站点费率档案", scope: "3 站 · 分时费率", updated: "10:46:00", status: "已提供" },
      { name: "充电枪状态", scope: "48 枪 · 近 10 分钟", updated: "10:49:58", status: "已提供" },
      { name: "充电订单统计", scope: "近 7 日 720 笔", updated: "10:50:00", status: "已提供" },
    ],
  };

  /* ---------- 分时经营分析 ---------- */
  const PERIOD_ANALYSIS = {
    selectedDay: "2026-12-10",
    compareDay: "2026-12-03",
    scope: "可比场站合计",
    pairedStations: 3,
    commonHours: 24,
    metrics: [
      { key: "total", label: "订单总额", unit: "元", selected: 86890.4, compare: 82410.2, diff: 4480.2, diffPct: 5.44 },
      { key: "kwh", label: "充电量", unit: "kWh", selected: 51240.8, compare: 48920.6, diff: 2320.2, diffPct: 4.74 },
      { key: "done", label: "完单量", unit: "笔", selected: 116, compare: 108, diff: 8, diffPct: 7.41 },
      { key: "service", label: "度电服务费", unit: "元/kWh", selected: 0.38, compare: 0.38, diff: 0, diffPct: 0 },
    ],
    hourly: buildHourly(),
    decomposition: {
      volumeEffect: 3578.4,
      priceEffect: 901.8,
      total: 4480.2,
    },
  };

  function buildHourly() {
    const rows = [];
    for (let h = 0; h < 24; h++) {
      const base = h >= 6 && h <= 21 ? 1 : 0.16;
      const wave = 1 + 0.8 * Math.sin(((h - 6) / 15) * Math.PI);
      const sel = +(base * wave * 3600 + (h % 5) * 42).toFixed(1);
      const cmp = +(base * (wave * 0.94) * 3600 + (h % 3) * 38).toFixed(1);
      const selCnt = Math.round(sel / 740);
      const cmpCnt = Math.round(cmp / 750);
      const hasPair = !(h === 3 || h === 4);
      rows.push({
        hour: `${String(h).padStart(2, "0")}:00`,
        selAmount: hasPair ? sel : null,
        cmpAmount: hasPair ? cmp : null,
        selKwh: hasPair ? +(sel / 0.72).toFixed(1) : null,
        cmpKwh: hasPair ? +(cmp / 0.72).toFixed(1) : null,
        selCount: hasPair ? selCnt : null,
        cmpCount: hasPair ? cmpCnt : null,
        paired: hasPair,
      });
    }
    return rows;
  }

  /* ---------- 接口联调 ---------- */
  const API_CASES = [
    { id: "3.1",  name: "访问 Token",        status: "ok",       configured: true },
    { id: "3.2",  name: "站桩枪档案",        status: "ok",       configured: true },
    { id: "3.7",  name: "单站充电枪状态",    status: "ok",       configured: true },
    { id: "3.13", name: "历史订单",          status: "ok",       configured: true },
    { id: "3.14", name: "订单过程明细",      status: "pending",  configured: false },
  ];

  const API_RESULT = {
    request: {
      endpoint: "/api/v1/shuangjie/orders/history",
      method: "POST",
      station: "0ST-SHA-001",
      start: "2026-12-09 00:00:00",
      end: "2026-12-09 23:59:59",
      page: 1,
      size: 20,
    },
    response: {
      http: 200,
      elapsed: "182ms",
      sign: "验签通过",
      upstreamTotal: 42,
      received: 20,
      matched: 19,
      unmatched: 1,
      archived: "archive/3.13/20261211-104812.json.gz",
    },
  };

  /* ---------- 报文工作台 ---------- */
  const MESSAGE_FILE = {
    name: "shuangjie_station_archive_20261211.json",
    lines: 38,
  };

  const MESSAGE_RESULT = {
    passed: true,
    message: "预检通过，业务数据尚未写入",
    inserted: 18,
    updated: 6,
    duplicated: 2,
    outdated: 1,
    categories: [
      { name: "站点档案", inserted: 3, updated: 0, duplicated: 0, outdated: 0 },
      { name: "充电桩档案", inserted: 8, updated: 4, duplicated: 0, outdated: 0 },
      { name: "充电枪档案", inserted: 7, updated: 2, duplicated: 2, outdated: 1 },
    ],
  };

  /* ---------- 异常处理 ---------- */
  const ISSUES = [
    {
      id: "EX-001",
      title: "订单归属待核对",
      channel: "双杰",
      scope: "示例服务区东站 / 桩 P03",
      owner: "张运维",
      dueAt: "2026-12-11 11:00",
      observedAt: "10:32:18",
      state: "pending",
      detail: "1 笔订单归属匹配失败，订单号 DEMO-ORD-0007 未找到对应枪档案。",
      actions: ["开始跟进", "核对订单", "打开接口联调"],
    },
    {
      id: "EX-002",
      title: "接口调用失败",
      channel: "双杰",
      scope: "3.13 历史订单",
      owner: "李联调",
      dueAt: "2026-12-11 10:45",
      observedAt: "10:12:04",
      state: "tracking",
      detail: "上游返回 HTTP 504，已自动重试 2 次，第 3 次待人工确认。",
      actions: ["打开接口联调", "查看接入配置"],
    },
    {
      id: "EX-003",
      title: "枪状态待更新",
      channel: "双杰",
      scope: "示例重卡充电站 / 枪 11",
      owner: "张运维",
      dueAt: "2026-12-11 12:30",
      observedAt: "09:58:42",
      state: "tracking",
      detail: "连续 3 次观测未返回状态，标记为待更新。",
      actions: ["开始跟进"],
    },
    {
      id: "EX-004",
      title: "回调验签失败",
      channel: "双杰",
      scope: "结算回调",
      owner: "李联调",
      dueAt: "2026-12-10 18:00",
      observedAt: "2026-12-10 17:42:11",
      state: "closed",
      detail: "已更换凭证并重新验签，回调恢复正常。",
      resolution: "凭证轮换后重新拉取，702 笔结算回调全部验签通过。",
      actions: [],
    },
  ];

  /* ---------- 同步状态 ---------- */
  const SYNC = {
    overview: {
      schedule: "每 10 分钟自动拉取",
      authorizedStations: 3,
      lastAutoDone: "2026-12-11 10:48:31",
      last8Days: 144,
      abnormal: 2,
      retries: 3,
    },
    jobs: [
      {
        type: "auto",
        name: "自动拉取 · 历史订单",
        api: "3.13",
        freq: "每 10 分钟",
        progress: 100,
        lastResult: "成功 · 42 条",
        nextAt: "11:00:00",
        state: "ok",
        retry: 0,
      },
      {
        type: "auto",
        name: "自动复核 · 订单核对",
        api: "内部",
        freq: "每 30 分钟",
        progress: 100,
        lastResult: "成功 · 116 笔已核对",
        nextAt: "11:15:00",
        state: "ok",
        retry: 0,
      },
      {
        type: "push",
        name: "上游推送 · 枪状态",
        api: "3.7",
        freq: "实时",
        progress: 100,
        lastResult: "成功 · 48 枪",
        nextAt: "—",
        state: "ok",
        retry: 0,
      },
      {
        type: "query",
        name: "按需查询 · 当前充电会话",
        api: "3.9",
        freq: "手动",
        progress: 0,
        lastResult: "未启用",
        nextAt: "—",
        state: "idle",
        retry: 0,
      },
      {
        type: "auto",
        name: "自动拉取 · 过程明细",
        api: "3.14",
        freq: "每 30 分钟",
        progress: 64,
        lastResult: "进行中 · 12/20",
        nextAt: "11:05:00",
        state: "running",
        retry: 1,
      },
    ],
    incident: {
      events: ["2026-12-11 09:20 服务重启", "2026-12-10 22:15 上游维护"],
      timeline: [
        { time: "08:42:10", title: "最后一次正常检查", desc: "48 枪状态全部返回，订单拉取成功 42 条", state: "ok" },
        { time: "09:20:00", title: "中断开始（推定）", desc: "服务重启，上游连接断开", state: "bad" },
        { time: "09:38:24", title: "服务恢复", desc: "连接重建，开始补拉", state: "now" },
      ],
      recovery: [
        { name: "站桩枪档案", state: "已恢复", pct: 100, detail: "3 站 / 24 桩 / 48 枪" },
        { name: "枪状态", state: "已恢复", pct: 100, detail: "48 枪 · 10:49:58" },
        { name: "业务订单", state: "恢复中", pct: 78, detail: "补拉 33/42 条" },
        { name: "结算通知", state: "待核对", pct: 42, detail: "698/702 已验证" },
      ],
      stationDetail: [
        { st: "示例服务区东站", archives: "已恢复", gunState: "已恢复", orders: "已恢复", settle: "待核对" },
        { st: "示例服务区西站", archives: "已恢复", gunState: "已恢复", orders: "恢复中", settle: "待核对" },
        { st: "示例重卡充电站", archives: "已恢复", gunState: "待观测", orders: "恢复中", settle: "待核对" },
      ],
    },
  };

  /* ---------- 操作记录 ---------- */
  const ACTIVITY = [
    { id: "A-1201", type: "报文处理", action: "写入数据库", result: "success", channel: "本地", time: "10:46:12", cost: "1.42s", summary: "新增 18 / 更新 6 / 重复 2 / 旧版 1" },
    { id: "A-1200", type: "接口请求", action: "3.13 历史订单", result: "success", channel: "双杰", time: "10:42:30", cost: "182ms", summary: "42 条，匹配 41，不匹配 1" },
    { id: "A-1199", type: "入站回调", action: "结算回调", result: "success", channel: "双杰", time: "10:38:04", cost: "64ms", summary: "验签通过，702 笔结算" },
    { id: "A-1198", type: "接口请求", action: "3.7 单站枪状态", result: "success", channel: "双杰", time: "10:32:18", cost: "96ms", summary: "16 枪，1 枪待更新" },
    { id: "A-1197", type: "接口请求", action: "3.13 历史订单", result: "fail", channel: "双杰", time: "10:12:04", cost: "30.0s", summary: "HTTP 504，已自动重试 2 次" },
    { id: "A-1196", type: "报文处理", action: "预检报文", result: "success", channel: "本地", time: "10:05:51", cost: "0.86s", summary: "预检通过，未写入" },
    { id: "A-1195", type: "入站回调", action: "结算回调", result: "fail", channel: "双杰", time: "2026-12-10 17:42", cost: "12ms", summary: "验签失败，已更换凭证" },
    { id: "A-1194", type: "接口请求", action: "3.2 站桩枪档案", result: "success", channel: "双杰", time: "2026-12-10 16:20", cost: "240ms", summary: "3 站 / 24 桩 / 48 枪" },
  ];

  /* ---------- 系统设置 ---------- */
  const SETTINGS = {
    whitelist: [
      { ip: "127.0.0.1", type: "受保护地址", note: "本地回环，不可移除", removable: false, confirmed: true },
      { ip: "10.0.12.0/24", type: "可管理地址", note: "办公网段", removable: true, confirmed: true },
      { ip: "172.18.4.21", type: "可管理地址", note: "运维跳板机", removable: true, confirmed: false },
      { ip: "203.0.113.88", type: "当前出口", note: "本次访问来源", removable: false, confirmed: true },
    ],
    shuangjie: {
      workspace: "integration",
      queryUrl: "https://api.example-shuangjie.test/v1/history",
      credentialStatus: "已配置",
      credentialMask: "••••••••••••3f7a",
      callbackUrl: "https://integration.example.test/callback/shuangjie",
      callbackStatus: "已配置",
      lastChanged: "2026-12-04 14:22",
    },
    testReport: {
      name: "郑州测试报送凭证",
      status: "已配置",
      mask: "••••••••••••9c2e",
      note: "仅用于测试环境报送，本页环境为正式环境。",
    },
  };

  /* ---------- 站点 → 桩 → 枪 层级 ---------- */
  function buildHierarchy(stationIdx) {
    const st = STATIONS[stationIdx];
    const piles = [];
    let gunSeq = 0;
    const statuses = ["charging", "idle", "occupied", "fault", "offline", "pending", "reserved", "unknown"];
    for (let p = 0; p < 8; p++) {
      const guns = [];
      for (let g = 0; g < 2; g++) {
        const sIdx = (stationIdx * 7 + p * 2 + g) % statuses.length;
        const stKey = statuses[sIdx];
        gunSeq++;
        guns.push({
          name: `${st.short}-P${String(p+1).padStart(2,"0")}-G${String(g+1).padStart(2,"0")}`,
          code: `${st.code}-P${String(p+1).padStart(2,"0")}-${String(g+1).padStart(2,"0")}`,
          status: stKey,
          statusText: gunLabel(stKey),
          observed: g === 0 ? "10:4" + (p % 10) + ":12" : "10:4" + (p % 10) + ":31",
          orders7d: 18 + ((p * 2 + g) % 7) * 3,
        });
      }
      piles.push({
        name: `${st.short}-P${String(p+1).padStart(2,"0")}`,
        code: `${st.code}-P${String(p+1).padStart(2,"0")}`,
        guns,
        orders7d: guns.reduce((s, g) => s + g.orders7d, 0),
      });
    }
    return piles;
  }

  function gunLabel(k) {
    return {
      charging: "充电中", idle: "空闲", occupied: "占用未充电",
      reserved: "预约锁定", fault: "故障", offline: "离网",
      pending: "待更新", unknown: "未知",
    }[k] || k;
  }

  /* ---------- 工具 ---------- */
  const fmtNum = (n, d = 0) =>
    Number(n).toLocaleString("zh-CN", { minimumFractionDigits: d, maximumFractionDigits: d });

  const fmtMoney = (n, d = 2) => fmtNum(n, d);

  const fmtTime = (s) => s;

  return {
    NOW, DAYS, PERIOD_DAYS,
    STATIONS, TOTAL, TODAY, TREND, GUN_STATUS,
    PLATFORMS, SHUANGJIE, ORDERS, ORDER_SUMMARY,
    PROVISION, PERIOD_ANALYSIS,
    API_CASES, API_RESULT,
    MESSAGE_FILE, MESSAGE_RESULT,
    ISSUES, SYNC, ACTIVITY, SETTINGS,
    buildHierarchy, gunLabel,
    fmtNum, fmtMoney, fmtTime,
  };
})();