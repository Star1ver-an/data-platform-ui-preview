/* ============================================================
   页面：08 异常处理 / 09 同步状态
   ============================================================ */

/* ---------------- 08 异常处理 ---------------- */
const PAGE_INBOX = (() => {
  let tab = "pending";       // pending | tracking | closed | all
  let openIssue = DEMO.ISSUES[0].id;

  function render() {
    const counts = {
      pending: DEMO.ISSUES.filter(i => i.state === "pending").length,
      tracking: DEMO.ISSUES.filter(i => i.state === "tracking").length,
      closed: DEMO.ISSUES.filter(i => i.state === "closed").length,
      all: DEMO.ISSUES.length,
    };
    const list = tab === "all" ? DEMO.ISSUES : DEMO.ISSUES.filter(i => i.state === tab);

    return `
      ${UI.pageHead(
        "异常处理",
        "订单归属、接口调用、枪状态等异常的统一跟进入口。关闭事项需填写处理结果。",
        `<button class="wb-btn">${UI.icon.refresh}刷新</button>`
      )}

      <div class="wb-tabs" id="inboxTabs">
        <button class="wb-tab ${tab === "pending" ? "is-active" : ""}" data-tab="pending">待跟进 <span class="wb-tab__count">${counts.pending}</span></button>
        <button class="wb-tab ${tab === "tracking" ? "is-active" : ""}" data-tab="tracking">跟进中 <span class="wb-tab__count">${counts.tracking}</span></button>
        <button class="wb-tab ${tab === "closed" ? "is-active" : ""}" data-tab="closed">已关闭 <span class="wb-tab__count">${counts.closed}</span></button>
      </div>

      ${list.length === 0
        ? UI.panel("", UI.stateEmpty(
            "待办已清空",
            "当前没有需要跟进的异常事项。可前往同步状态确认自动拉取与复核情况。",
            `<a class="wb-btn wb-btn--sm" href="#schedule" style="margin-top:6px">查看同步状态${UI.icon.arrowRight}</a>`
          ), { flush: true })
        : `<div class="wb-stack">
            ${UI.panel("事项列表", issueTable(list), { flush: true, sub: `${list.length} 条` })}
            ${UI.panel("跟进流转说明", `
              <div class="wb-stack" style="gap:11px">
                <div style="display:flex;align-items:center;gap:9px">
                  <span class="wb-tag wb-tag--bad" style="flex:none">待跟进</span>
                  <span style="font-size:11px;color:var(--cg-fg-quaternary)">→</span>
                  <span class="wb-tag wb-tag--warn" style="flex:none">跟进中</span>
                  <span style="font-size:11px;color:var(--cg-fg-quaternary)">→</span>
                  <span class="wb-tag wb-tag--mute" style="flex:none">已关闭</span>
                </div>
                <div style="font-size:11px;line-height:1.75;color:var(--cg-fg-tertiary)">
                  关闭事项必须填写处理结果；涉及订单归属的异常可直接跳转订单台账核对，
                  接口类异常可直达联调页重新发起请求。
                </div>
                <div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:2px">
                  <a class="wb-btn wb-btn--sm" href="#reports">订单台账${UI.icon.arrowRight}</a>
                  <a class="wb-btn wb-btn--sm" href="#sandbox">接口联调${UI.icon.arrowRight}</a>
                  <a class="wb-btn wb-btn--sm" href="#schedule">同步状态${UI.icon.arrowRight}</a>
                </div>
              </div>`, { tight: true })}
            <div class="wb-grid wb-grid--3" style="gap:11px">
              ${[["待跟进", counts.pending, "bad"], ["跟进中", counts.tracking, "warn"], ["已关闭", counts.closed, "mute"]]
                .map(([t, n, k]) => `
                <div class="wb-panel"><div class="wb-panel__body wb-panel__body--tight">
                  <div style="display:flex;align-items:center;gap:7px;margin-bottom:6px">
                    <span class="wb-tag wb-tag--${k}" style="font-size:10px">${t}</span>
                  </div>
                  <div style="font-size:22px;font-weight:100;letter-spacing:-.02em;font-variant-numeric:tabular-nums">${n}</div>
                </div></div>`).join("")}
            </div>
          </div>
          ${UI.panel("事项详情", issueDetail(openIssue), { actions: `<span class="wb-panel__sub">本地模拟</span>` })}
        </div>`}
    `;
  }

  function issueTable(list) {
    const cols = [
      { title: "问题", render: i => `
        <div style="display:flex;align-items:center;gap:7px">
          <span class="wb-dot" style="color:${i.state === "pending" ? "var(--cg-data-alert)" : i.state === "tracking" ? "var(--cg-data-amber)" : "var(--cg-fg-quaternary)"};background:currentColor"></span>
          <span style="color:var(--cg-fg-primary)">${i.title}</span>
        </div>
        <div style="font-family:var(--cg-font-mono);font-size:10px;color:var(--cg-fg-quaternary);margin-top:3px;padding-left:12px">${i.id}</div>` },
      { title: "渠道", render: i => `<span class="wb-tag">${i.channel}</span>` },
      { title: "涉及站点 / 平台", render: i => `<span style="font-size:11px;color:var(--cg-fg-tertiary)">${i.scope}</span>` },
      { title: "负责人", render: i => i.owner },
      { title: "应同步时间", render: i => `<span style="font-family:var(--cg-font-mono);font-size:10.5px;color:var(--cg-fg-tertiary)">${i.dueAt}</span>` },
      { title: "观测时间", render: i => `<span style="font-family:var(--cg-font-mono);font-size:10.5px;color:var(--cg-fg-quaternary)">${i.observedAt}</span>` },
      { title: "状态", render: i => i.state === "pending" ? UI.tag("待跟进", "bad")
        : i.state === "tracking" ? UI.tag("跟进中", "warn") : UI.tag("已关闭", "mute") },
    ];
    return UI.table(cols, list, {});
  }

  function issueDetail(id) {
    const i = DEMO.ISSUES.find(x => x.id === id) || DEMO.ISSUES[0];
    return `
      <div class="wb-dl" style="margin-bottom:14px">
        <dt>问题</dt><dd class="is-strong">${i.title}</dd>
        <dt>编号</dt><dd class="is-mono">${i.id}</dd>
        <dt>渠道</dt><dd>${i.channel}</dd>
        <dt>涉及</dt><dd>${i.scope}</dd>
        <dt>负责人</dt><dd>${i.owner}</dd>
        <dt>应同步时间</dt><dd class="is-mono">${i.dueAt}</dd>
        <dt>观测时间</dt><dd class="is-mono">${i.observedAt}</dd>
      </div>

      <div style="font-size:10.5px;color:var(--cg-fg-quaternary);letter-spacing:.06em;margin-bottom:7px">问题说明</div>
      <div style="font-size:11.5px;line-height:1.7;color:var(--cg-fg-secondary);margin-bottom:14px">${i.detail}</div>

      ${i.resolution ? `
        <div style="font-size:10.5px;color:var(--cg-fg-quaternary);letter-spacing:.06em;margin-bottom:7px">处理结果</div>
        <div class="wb-note wb-note--ok" style="margin-bottom:14px">${UI.icon.check}<span>${i.resolution}</span></div>` : ""}

      <div style="font-size:10.5px;color:var(--cg-fg-quaternary);letter-spacing:.06em;margin-bottom:7px">跟进记录</div>
      <div class="wb-timeline" style="margin-bottom:16px">
        ${(i.state === "closed" ? [
          ["10:05", "创建事项", "系统检测到异常并自动生成", ""],
          ["10:18", "开始跟进", `${i.owner} 接手处理`, "warn"],
          ["17:42", "已关闭", i.resolution || "处理完成", "ok"],
        ] : [
          [i.observedAt.slice(0, 5), "创建事项", "系统检测到异常并自动生成", "bad"],
          ["10:40", i.state === "tracking" ? "开始跟进" : "待接手", i.state === "tracking" ? `${i.owner} 已开始处理` : `等待 ${i.owner} 接手`, i.state === "tracking" ? "warn" : ""],
        ]).map(([t, title, desc, st]) => `
          <div class="wb-tl-item ${st ? "wb-tl-item--" + st : ""}">
            <div class="wb-tl-item__rail"><span class="wb-tl-item__dot"></span><span class="wb-tl-item__line"></span></div>
            <div class="wb-tl-item__body">
              <div class="wb-tl-item__time">${t}</div>
              <div class="wb-tl-item__title">${title}</div>
              <div class="wb-tl-item__desc">${desc}</div>
            </div>
          </div>`).join("")}
      </div>

      ${i.actions.length ? `
        <div style="display:flex;gap:7px;flex-wrap:wrap">
          ${i.actions.map((a, idx) => `
            <button class="wb-btn wb-btn--sm ${idx === 0 ? "wb-btn--primary" : ""}"
                    data-issue-act="${a}" data-issue-id="${i.id}">${a}</button>`).join("")}
        </div>` : `<div class="wb-note">${UI.icon.info}<span>该事项已关闭，如需重新跟进请新建事项。</span></div>`}
    `;
  }

  function bind(root) {
    root.querySelectorAll("#inboxTabs .wb-tab").forEach(t => {
      t.addEventListener("click", () => { tab = t.dataset.tab; rerender(); });
    });
    root.querySelectorAll("[data-row]").forEach(r => {
      r.style.cursor = "pointer";
      r.addEventListener("click", () => { openIssue = r.dataset.row; rerender(); });
    });
    root.querySelectorAll("[data-issue-act]").forEach(b => {
      b.addEventListener("click", () => {
        const act = b.dataset.issueAct;
        if (act.includes("联调")) { App.go("sandbox"); return; }
        if (act.includes("订单")) { App.go("reports"); return; }
        if (act.includes("接入配置")) { App.go("settings"); return; }
        UI.toast(`本地预览：已执行「${act}」`);
      });
    });
    UI.bindCopy(root);
  }

  function rerender() {
    const host = document.getElementById("page");
    host.innerHTML = render();
    bind(host);
  }

  return { render, bind };
})();


/* ---------------- 09 同步状态 ---------------- */
const PAGE_SCHEDULE = (() => {
  let jobTab = "auto";       // auto | push | query
  let openJob = 0;
  let incidentEvent = 0;

  function render() {
    const s = DEMO.SYNC;
    return `
      ${UI.pageHead(
        "同步状态",
        "自动拉取、上游推送与按需查询的执行情况，以及中断与恢复的核对进度。",
        `<button class="wb-btn">${UI.icon.refresh}立即检查</button>`
      )}

      <!-- 自动拉取概况 -->
      <div class="wb-grid wb-grid--4" style="margin-bottom:14px">
        ${UI.kpi("自动排程", "每 10 分钟", "", `授权站点 <b>3</b> 站 · 最近自动完成 <b>${s.overview.lastAutoDone.slice(11)}</b>`)}
        ${UI.kpi("近 8 天完成", DEMO.fmtNum(s.overview.last8Days), "次", `自动复核 ${DEMO.fmtNum(s.overview.last8Days)} 次`) }
        ${UI.kpi("本轮异常", s.overview.abnormal, "项", `重试 <b>${s.overview.retries}</b> 次`)}
        ${UI.kpi("后续核验通过", 116, "笔", "已核对订单占当日完单 100%")}
      </div>

      <div class="wb-grid" style="grid-template-columns:minmax(0,1fr) 420px;margin-bottom:14px">
        <!-- 任务列表 -->
        ${UI.panel("同步任务", jobList(), {
          flush: true,
          actions: `<div class="cg-segmented cg-segmented--compact" data-cg-segmented id="jobTabs">
            <button class="cg-segmented__item ${jobTab === "auto" ? "is-active" : ""}" aria-selected="${jobTab === "auto"}" data-jt="auto">自动拉取</button>
            <button class="cg-segmented__item ${jobTab === "push" ? "is-active" : ""}" aria-selected="${jobTab === "push"}" data-jt="push">上游推送</button>
            <button class="cg-segmented__item ${jobTab === "query" ? "is-active" : ""}" aria-selected="${jobTab === "query"}" data-jt="query">按需查询</button>
          </div>`,
        })}

        <!-- 各站订单同步 -->
        ${UI.panel("各站订单同步", stationSyncTable(), {
          flush: true,
          actions: `<span class="wb-panel__sub">3 站</span>`,
        })}
      </div>

      <!-- 同步中断与恢复 -->
      ${UI.panel("同步中断与恢复", incidentBody(), {
        actions: `<select class="wb-select" id="incidentSelect" style="height:26px;font-size:11px">
            ${s.incident.events.map((e, i) => `<option value="${i}" ${i === incidentEvent ? "selected" : ""}>${e}</option>`).join("")}
          </select>`,
      })}
    `;
  }

  function jobList() {
    const jobs = DEMO.SYNC.jobs.filter(j => j.type === jobTab);
    if (!jobs.length) {
      return UI.stateEmpty("该类型暂无任务", "当前没有配置此类同步任务。");
    }
    return `<div style="padding:4px 0">
      ${jobs.map((j, i) => {
        const isOpen = openJob === i;
        const stateMap = {
          ok: ["成功", "live"], running: ["进行中", "warn"],
          idle: ["未启用", "mute"], fail: ["失败", "bad"],
        };
        const [stText, stKind] = stateMap[j.state];
        return `
        <div style="border-bottom:1px solid var(--cg-line-hairline)">
          <div data-job="${i}" style="display:flex;align-items:center;gap:12px;padding:11px 16px;cursor:pointer;${isOpen ? "background:rgba(255,255,255,.024)" : ""}">
            <span class="wb-tree-caret ${isOpen ? "is-open" : ""}" style="flex:none">${UI.icon.chevron}</span>
            <div style="flex:1 1 auto;min-width:0">
              <div style="display:flex;align-items:center;gap:8px">
                <span style="font-size:12.5px;color:var(--cg-fg-primary)">${j.name}</span>
                <span class="wb-tag wb-tag--${stKind}">${stText}</span>
                ${j.retry ? `<span class="wb-tag wb-tag--warn">重试 ${j.retry}</span>` : ""}
              </div>
              <div style="font-size:10.5px;color:var(--cg-fg-quaternary);margin-top:3px">${j.api} · ${j.freq}</div>
            </div>
            <div style="width:96px;flex:none">
              <div class="wb-progress"><div class="wb-progress__fill ${j.state === "running" ? "" : ""}" style="width:${j.progress}%"></div></div>
            </div>
            <div style="font-family:var(--cg-font-mono);font-size:10.5px;color:var(--cg-fg-tertiary);flex:none;width:128px;text-align:right">${j.lastResult}</div>
          </div>
          ${isOpen ? `
            <div style="padding:0 16px 14px 40px">
              <div class="wb-kv">
                <div class="wb-kv__item"><div class="wb-kv__k">接口任务</div><div class="wb-kv__v wb-kv__v--mono">${j.api}</div></div>
                <div class="wb-kv__item"><div class="wb-kv__k">频率</div><div class="wb-kv__v">${j.freq}</div></div>
                <div class="wb-kv__item"><div class="wb-kv__k">进度</div><div class="wb-kv__v">${j.progress}%</div></div>
                <div class="wb-kv__item"><div class="wb-kv__k">最近结果</div><div class="wb-kv__v">${j.lastResult}</div></div>
                <div class="wb-kv__item"><div class="wb-kv__k">下次计划</div><div class="wb-kv__v wb-kv__v--mono">${j.nextAt}</div></div>
                <div class="wb-kv__item"><div class="wb-kv__k">自动重试</div><div class="wb-kv__v">${j.retry ? j.retry + " 次" : "无"}</div></div>
              </div>
            </div>` : ""}
        </div>`;
      }).join("")}
    </div>`;
  }

  function stationSyncTable() {
    const rows = [
      ["示例服务区东站", "0ST-SHA-001", "10:48:31", "成功", "42 条", "—", "ok"],
      ["示例服务区西站", "0ST-SHA-002", "10:47:12", "成功", "38 条", "—", "ok"],
      ["示例重卡充电站", "0ST-HGV-003", "10:42:04", "部分失败", "27 条", "2 条归属失败", "warn"],
    ];
    const cols = [
      { title: "站点", render: r => `<span style="color:var(--cg-fg-primary)">${r[0]}</span><div style="font-family:var(--cg-font-mono);font-size:10px;color:var(--cg-fg-quaternary);margin-top:2px">${r[1]}</div>` },
      { title: "最近结果", render: r => `<span style="font-family:var(--cg-font-mono);font-size:10.5px">${r[2]}</span>` },
      { title: "状态", render: r => r[6] === "ok" ? UI.tag(r[3], "live") : UI.tag(r[3], "warn") },
      { title: "拉取", num: true, render: r => r[4] },
      { title: "需处理", render: r => r[5] === "—" ? '<span class="wb-null">—</span>' : `<span style="color:var(--cg-data-amber);font-size:11px">${r[5]}</span>` },
    ];
    return UI.table(cols, rows);
  }

  function incidentBody() {
    const inc = DEMO.SYNC.incident;
    return `
      <div class="wb-grid" style="grid-template-columns:340px minmax(0,1fr);gap:26px">
        <!-- 时间线 -->
        <div>
          <div style="font-size:10.5px;color:var(--cg-fg-quaternary);letter-spacing:.06em;margin-bottom:11px">中断时间线</div>
          <div class="wb-timeline">
            ${inc.timeline.map(t => `
              <div class="wb-tl-item wb-tl-item--${t.state}">
                <div class="wb-tl-item__rail"><span class="wb-tl-item__dot"></span><span class="wb-tl-item__line"></span></div>
                <div class="wb-tl-item__body">
                  <div class="wb-tl-item__time">${t.time}</div>
                  <div class="wb-tl-item__title">${t.title}</div>
                  <div class="wb-tl-item__desc">${t.desc}</div>
                </div>
              </div>`).join("")}
          </div>
        </div>

        <!-- 恢复状态 -->
        <div>
          <div style="font-size:10.5px;color:var(--cg-fg-quaternary);letter-spacing:.06em;margin-bottom:11px">恢复状态</div>
          <div class="wb-grid wb-grid--2" style="margin-bottom:16px">
            ${inc.recovery.map(r => `
              <div class="wb-panel">
                <div class="wb-panel__body wb-panel__body--tight">
                  <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
                    <span style="font-size:12px;color:var(--cg-fg-primary);flex:1 1 auto">${r.name}</span>
                    ${r.state === "已恢复" ? UI.tag(r.state, "live")
                      : r.state === "恢复中" ? UI.tag(r.state, "warn")
                      : r.state === "待核对" ? UI.tag(r.state, "info") : UI.tag(r.state, "mute")}
                  </div>
                  <div class="wb-progress" style="margin-bottom:6px"><div class="wb-progress__fill ${r.state === "恢复中" ? "wb-progress__fill--warn" : ""}" style="width:${r.pct}%"></div></div>
                  <div style="font-size:10.5px;color:var(--cg-fg-quaternary)">${r.detail}</div>
                </div>
              </div>`).join("")}
          </div>

          <div style="font-size:10.5px;color:var(--cg-fg-quaternary);letter-spacing:.06em;margin-bottom:8px">按站明细</div>
          <div class="wb-table-wrap">
            <table class="wb-table">
              <thead><tr><th>站点</th><th>站桩枪档案</th><th>枪状态</th><th>业务订单</th><th>结算通知</th></tr></thead>
              <tbody>
                ${inc.stationDetail.map(r => `<tr>
                  <td class="is-strong">${r.st}</td>
                  <td>${recoveryTag(r.archives)}</td>
                  <td>${recoveryTag(r.gunState)}</td>
                  <td>${recoveryTag(r.orders)}</td>
                  <td>${recoveryTag(r.settle)}</td>
                </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;
  }

  function recoveryTag(text) {
    const m = { "已恢复": "live", "恢复中": "warn", "待核对": "info", "待观测": "mute", "未启用": "mute" };
    return `<span class="wb-tag wb-tag--${m[text] || "mute"}">${text}</span>`;
  }

  function bind(root) {
    root.querySelectorAll("#jobTabs .cg-segmented__item").forEach(b => {
      b.addEventListener("click", () => { jobTab = b.dataset.jt; openJob = 0; rerender(); });
    });
    root.querySelectorAll("[data-job]").forEach(j => {
      j.addEventListener("click", () => {
        const i = +j.dataset.job;
        openJob = openJob === i ? -1 : i;
        rerender();
      });
    });
    const sel = root.querySelector("#incidentSelect");
    if (sel) sel.addEventListener("change", () => { incidentEvent = +sel.value; UI.toast("已切换事件：" + DEMO.SYNC.incident.events[incidentEvent]); });
    UI.bindCopy(root);
  }

  function rerender() {
    const host = document.getElementById("page");
    const y = document.querySelector(".wb-scroll")?.scrollTop || 0;
    host.innerHTML = render();
    bind(host);
    if (document.querySelector(".wb-scroll")) document.querySelector(".wb-scroll").scrollTop = y;
  }

  return { render, bind };
})();