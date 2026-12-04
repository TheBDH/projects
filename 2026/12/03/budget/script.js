/* ============================================================
   Breaking Down Brown's Budget — scroll stepper
   Ported from the artifact mockup: a force-packed bubble chart
   (one circle per division × expense-type line) that re-layouts
   into four arrangements, driven by which step is in view.
   Text stays placeholder until the line-item table is filled in.
   ============================================================ */

(function () {

  /* ---------- step content ---------- */

  function stepDefs() {
    var K_IVY = "IVY LEAGUE OPERATING BUDGETS";
    var K_ALLOC = "BUDGET ALLOCATION AND BY DIVISION";
    var K_REV = "ANNUAL OPERATING REVENUE";
    var K_AID = "FINANCIAL AID";
    var K_RESEARCH = "RESEARCH FUNDING";
    var K_COMP = "EMPLOYEE COMPENSATION";

    /* one chart per section, shown for every step in that section */
    var SECTION_CHARTS = {};
    SECTION_CHARTS[K_IVY] = {
      embed: '<iframe title="Ivy League FY26 Operating Budgets" aria-label="Bar Chart" id="datawrapper-chart-hvtUt" src="https://datawrapper.dwcdn.net/hvtUt/1/" scrolling="no" frameborder="0" style="width: 0; min-width: 100% !important; border: none;" height="290" data-external="1"></iframe>'
    };
    SECTION_CHARTS[K_ALLOC] = {
      embed: '<iframe title="Budget by division has generally increased over the past five years" aria-label="Stacked column chart" id="datawrapper-chart-cs3bP" src="https://datawrapper.dwcdn.net/cs3bP/8/" scrolling="no" frameborder="0" style="width: 0; min-width: 100% !important; border: none;" height="582" data-external="1"></iframe>',
      note: "Note: Budget by division shows the University’s forward-looking operating budget spending plan. The budget allocation chart is from the annual financial report, which is a retrospective account of financial performance."
    };
    SECTION_CHARTS[K_REV] = {
      embed: '<iframe title="Annual Spending on Additions to Land, Buildings, Equipment" aria-label="Line chart" id="datawrapper-chart-Tnas2" src="https://datawrapper.dwcdn.net/Tnas2/5/" scrolling="no" frameborder="0" style="width: 0; min-width: 100% !important; border: none;" height="379" data-external="1"></iframe>'
    };
    SECTION_CHARTS[K_AID] = {
      embed: '<iframe title="Student aid has steadily increased from FY23 to FY27" aria-label="Stacked column chart" id="datawrapper-chart-rKJqG" src="https://datawrapper.dwcdn.net/rKJqG/2/" scrolling="no" frameborder="0" style="width: 0; min-width: 100% !important; border: none;" height="451" data-external="1"></iframe>'
    };
    SECTION_CHARTS[K_RESEARCH] = {
      embed: '<div class="flourish-wrap"><div class="flourish-embed flourish-hierarchy" data-src="visualisation/31096469"><noscript><img src="https://public.flourish.studio/visualisation/31096469/thumbnail" width="100%" alt="hierarchy visualization" /></noscript></div></div>'
    };
    SECTION_CHARTS[K_COMP] = {
      embed: '<iframe title="The ten most compensated employees and their titles at Brown between 2021 and 2025" aria-label="Line chart" id="datawrapper-chart-02R0W" src="https://datawrapper.dwcdn.net/02R0W/3/" scrolling="no" frameborder="0" style="width: 0; min-width: 100% !important; border: none;" height="718" data-external="1"></iframe>'
    };

    var steps = [
      { kicker: K_IVY, kind: "placeholder",
        body: "The University’s operating budget for FY 2026 was $1.9 billion. This was the second smallest operating budget in the Ivy League, larger than only Dartmouth. Brown has the third-smallest student body in the Ivy League." },
      { kicker: K_IVY, kind: "placeholder",
        body: "The largest budgets in the Ivy League belong to Harvard and Yale, which are respectively the second and fifth largest Ivy League schools by total enrollment. Columbia, which has the highest total enrollment of any Ivy League university, has the third smallest operating budget." },

      { kicker: K_ALLOC, kind: "placeholder",
        body: "The largest share of Brown’s annual budget, about $800 million in 2026, is spent on salaries, wages and employee benefit pools. Just over half of that amount is devoted to “purchased services, supplies and general.”" },
      { kicker: K_ALLOC, kind: "placeholder",
        body: "Graduate student support and utilities, occupation, interest and depreciation make up the remaining parts of yearly spending." },
      { kicker: K_ALLOC, kind: "placeholder",
        body: "$1.4 billion of Brown’s projected operating budget of $1.95 billion is earmarked for education & general and auxiliary enterprises. The rest is divided by individual schools and purposes like biology and medicine, public health and engineering. The most recent report from the University Resources Committee projected a $73.9 million deficit in the education & general sector." },
      { kicker: K_ALLOC, kind: "placeholder",
        body: "“Brown has a robust multi-year financial plan that projected the deficit for this year as well as deficits for at least two more fiscal years,” wrote University Spokesperson Brian Clark in an email to The Herald. “The result described in our Fiscal Year 2026 annual financial report was not unexpected, especially as we contended with challenges that included (among others) financial impacts related to the federal landscape, a pause in federal reimbursements of NIH grants that was in place when the year began and more than $20 million in unplanned expenses related to the Dec. 13 tragedy.”" },
      { kicker: K_ALLOC, kind: "placeholder",
        body: "Estimates included in May’s FY27 budget include an additional $15 million in expenses related to Dec. 13 for the current fiscal year." },

      { kicker: K_REV, kind: "placeholder",
        body: "The revenue that Brown brings in each year comes from various sources including grants, community contributions and drawing from the endowment." },
      { kicker: K_REV, kind: "placeholder",
        body: "The University’s endowment is an increasing share of the operating revenue, with the percentage rising each year since 2022. Conversely, less and less of Brown’s operating revenue is coming from tuition, with the percentage falling each year since 2022." },

      { kicker: K_AID, kind: "placeholder",
        body: "An important expenditure in Brown’s budget is for student financial aid. In FY 2027, the University has budgeted for $238 million in undergraduate aid and $243 million in graduate aid. This is consistent with previous years, in which graduate students received slightly more aid than undergraduates. Brown has more than twice as many undergraduates as graduate students." },
      { kicker: K_AID, kind: "placeholder",
        body: "Financial aid has remained steady at about 26% of Brown’s budget over the last five years. The University meets 100% of students’ demonstrated financial need without including loans in aid packages." },
      { kicker: K_AID, kind: "placeholder",
        body: "According to Brown’s financial aid website, 51% of the class of 2030 received need-based financial aid, and the minimum scholarship commitment for most families with less than $125,000 in annual income is $74,568." },
      { kicker: K_AID, kind: "placeholder",
        body: "The class of 2029 wasis the first for which the University wasis need-blind withas far as financial aid for international students, due to an initial $120 million in raised funds, according to Clark. The University is currently working to raise an additional $100 million to make the initiative permanent." },
      { kicker: K_AID, kind: "placeholder",
        body: "“The funds provided via these endowed gifts are already proving instrumental in enabling the financial aid dollars required to support international students in the same way we have supported domestic undergraduates through need-blind admission since 2003,” Clark wrote in an email to The Herald." },
      { kicker: K_AID, kind: "placeholder",
        body: "$25 million has also been budgeted for “other student aid” in FY 2027." },

      { kicker: K_RESEARCH, kind: "placeholder",
        body: "Brown is an R1 research university, classified by the Carnegie Classification of Institutions of Higher Education as having “very high (research) spending and doctorate production.” In 2025, the R1 tier was defined by having $50 million in total research spending and 70 research doctorates awarded annually." },
      { kicker: K_RESEARCH, kind: "placeholder",
        body: "Brown’s research is funded both internally and with the support of grants from state and federal governments, foundations and nonprofit organizations." },

      { kicker: K_COMP, kind: "placeholder",
        body: "As a significant amount of the budget goes to salaries, The Herald also looked into who at Brown makes the most money annually." },
      { kicker: K_COMP, kind: "placeholder",
        body: "Chief Investment Officer Jane Dietze has been the most compensated employee at Brown since 2021, and plans to leave the University on Dec. 31." },
      { kicker: K_COMP, kind: "placeholder",
        body: "Deputy Chief Investment Officer Joshua Kennedy ’97, the second highest paid Brown employee as of 2025, will fill the CIO role when Dietze leaves." },
      { kicker: K_COMP, kind: "placeholder",
        body: "“Considering the ground-breaking research and exceptional teaching that takes place at Brown, it is humbling to be among the most highly compensated people,” Dietze wrote in an email to The Herald." },
      { kicker: K_COMP, kind: "placeholder",
        body: "Employees of the Investment Office, who occupy four of the ten highest paid roles, are paid directly from the endowment and not the University’s operating budget. Kennedy and Dietze were the only employees making more than President Christina Paxson P’19 P’MD’20 as of 2025." },
      { kicker: K_COMP, kind: "placeholder",
        body: "“Pay for investment professionals is set by a competitive market, and attracting and retaining a top-tier team means paying within the bounds that market sets,” Dietze explained." },
      { kicker: K_COMP, kind: "placeholder",
        body: "Salaries of senior administrators are set by the Corporation’s Committee on Senior Administration, which consists of the Corporation’s chancellor, vice chancellor, secretary and treasurer. “The committee reviews and sets compensation annually, considering data from surveys reflecting industry standards for senior administrators, Brown’s financial position, and the responsibilities and performance of the individual leader,” according to Clark." },
      { kicker: K_COMP, kind: "placeholder",
        body: "The authority to establish and adjust compensation, perquisites and benefits for senior administrators rests with the Corporation of Brown University’s Committee on Senior Administration, which consists of the Corporation’s chancellor, vice chancellor, secretary and treasurer. Among the individuals whose compensation is reviewed annually through the committee’s process are the president; senior administrators who hold significant influence over University affairs; individuals with ultimate responsibility for managing Brown finances; and generally, individuals who report to the president, serve on the president’s cabinet or whose annual salary is in excess of $300,000." },
      { kicker: K_COMP, kind: "placeholder",
        body: "Ultimately, the committee ensures that compensation for the president and other senior administrators adheres to all IRS requirements; is based on market data and industry standards; enables Brown to attract, reward and retain effective leaders; aligns with the resources of the University; and is fair, reasonable and equitable. Corporation protocols outline a detailed process for the committee’s review and approval of compensation packages. In addition to the committee members, the process includes consultation with the employee’s supervisor and colleagues with expertise in planning and policy, human resources, compensation and financial management." },
      { kicker: K_COMP, kind: "placeholder",
        body: "Compensation for senior administrators is generally market- and performance-driven and based on industry standards to provide a competitive combination of salary and benefits that recognize an individual’s portfolio of responsibilities, sustained performance and, to some extent, length of employment. The committee reviews and sets compensation annually, considering data from surveys reflecting industry standards for senior administrators, Brown’s financial position, and the responsibilities and performance of the individual leader." }
    ];

    steps.forEach(function (s) {
      var sec = SECTION_CHARTS[s.kicker];
      if (sec) {
        s.embed = sec.embed;
        if (sec.note) s.note = sec.note;
      }
    });

    return steps;
  }

  var IVY_RAW = [["Harvard", 6.7], ["Yale", 6.13], ["Penn", 4.9], ["Cornell", 3.5],
    ["Princeton", 3.34], ["Columbia", 3.0], ["Brown", 1.9], ["Dartmouth", 1.6]];

  var DIVISIONS = ["Education & General", "Biology & Medicine", "Public Health", "Engineering", "Pre-College", "Professional Studies"];
  var TYPES = ["Salaries & benefits", "Services & supplies", "Facilities & depreciation", "Grad student support"];

  /* ---------- budget line items (placeholder figures) ---------- */

  function items() {
    var raw = [
      [0, 0, 620, 3.8], [0, 1, 260, -2.1], [0, 2, 150, 6.4], [0, 3, 110, 8.9],
      [1, 0, 140, 4.6], [1, 1, 50, -6.2], [1, 2, 25, 1.2], [1, 3, 15, 10.5],
      [2, 0, 60, -3.4], [2, 1, 25, -8.1], [2, 2, 10, 0.8], [2, 3, 8, 5.6],
      [3, 0, 45, 9.7], [3, 1, 15, 12.3], [3, 2, 10, 2.2], [3, 3, 12, 7.1],
      [4, 0, 12, -1.5], [4, 1, 10, 3.0], [4, 2, 4, -4.4],
      [5, 0, 14, 6.1], [5, 1, 8, -2.7], [5, 2, 3, 1.9]
    ];
    return raw.map(function (a) {
      return { d: a[0], t: a[1], v: a[2], pct: a[3], r: Math.max(6, Math.sqrt(a[2]) * 3), div: DIVISIONS[a[0]], type: TYPES[a[1]] };
    });
  }

  /* ---------- force-packed layout (collision relaxation toward target points) ---------- */

  function sim(its, target, sx, sy) {
    var n = its.map(function (d, i) {
      var t = target(d);
      return { x: t.x + ((i * 37) % 23) - 11, y: t.y + ((i * 53) % 19) - 9, r: d.r, tx: t.x, ty: t.y };
    });
    for (var k = 0; k < 320; k++) {
      for (var i = 0; i < n.length; i++) {
        n[i].x += (n[i].tx - n[i].x) * sx;
        n[i].y += (n[i].ty - n[i].y) * sy;
      }
      for (var a = 0; a < n.length; a++) {
        for (var b = a + 1; b < n.length; b++) {
          var dx = n[b].x - n[a].x, dy = n[b].y - n[a].y;
          var dist = Math.sqrt(dx * dx + dy * dy) || 0.01;
          var min = n[a].r + n[b].r + 2;
          if (dist < min) {
            var p = (min - dist) / 2, ux = dx / dist, uy = dy / dist;
            n[a].x -= ux * p; n[a].y -= uy * p;
            n[b].x += ux * p; n[b].y += uy * p;
          }
        }
      }
      for (var j = 0; j < n.length; j++) {
        n[j].x = Math.min(1000 - n[j].r, Math.max(n[j].r, n[j].x));
        n[j].y = Math.min(530 - n[j].r, Math.max(n[j].r + 4, n[j].y));
      }
    }
    return n;
  }

  var _layout = null;
  function layout() {
    if (_layout) return _layout;
    var it = items();
    var tx = [140, 380, 620, 860];
    var dx = [200, 500, 800, 200, 500, 800];
    var dy = [190, 190, 190, 420, 420, 420];
    _layout = {
      it: it,
      pos: {
        all: sim(it, function () { return { x: 500, y: 290 }; }, 0.03, 0.03),
        type: sim(it, function (d) { return { x: tx[d.t], y: 310 }; }, 0.06, 0.04),
        division: sim(it, function (d) { return { x: dx[d.d], y: dy[d.d] }; }, 0.06, 0.06),
        changes: sim(it, function (d) { return { x: 60 + (d.pct + 10) / 25 * 880, y: 270 }; }, 0.3, 0.02)
      }
    };
    return _layout;
  }

  function groupLabels(view, it, pos) {
    var key = view === "type" ? "t" : "d";
    var names = view === "type" ? TYPES : DIVISIONS;
    return names.map(function (nm, g) {
      var minY = 999, sx = 0, c = 0, tot = 0;
      it.forEach(function (d, i) {
        if (d[key] === g) { minY = Math.min(minY, pos[i].y - pos[i].r); sx += pos[i].x; c++; tot += d.v; }
      });
      return { name: nm, sub: "$" + tot + "M", left: (sx / c) / 10, top: Math.max(0.5, (minY - 40) / 5.6) };
    });
  }

  function fill(p) { return p <= -5 ? "#b8541f" : p < 0 ? "#f0b48a" : p < 5 ? "#9cc3e0" : "#2f6fa3"; }

  /* ---------- DOM setup ---------- */

  var stepsEl = document.getElementById("steps");
  var dotsEl = document.getElementById("dots");
  var chartStageEl = document.getElementById("chartStage");

  var defs = stepDefs();
  var active = 0;
  var bubbleEls = [];
  var panelEls = [];

  function buildSteps() {
    defs.forEach(function (s, i) {
      var step = document.createElement("div");
      step.className = "step";
      step.setAttribute("data-step", i);

      var card = document.createElement("button");
      card.className = "card";
      card.type = "button";

      var num = (i + 1 < 10 ? "0" : "") + (i + 1);
      var label = document.createElement("span");
      label.className = "step-label";
      label.textContent = s.kicker ? num + " · " + s.kicker : num;

      var body = document.createElement("span");
      body.className = "step-body";
      body.textContent = s.body;

      card.appendChild(label);
      card.appendChild(body);
      card.addEventListener("click", function () { setActive(i); });

      step.appendChild(card);
      stepsEl.appendChild(step);
    });
  }

  function buildDots() {
    defs.forEach(function () {
      var dot = document.createElement("span");
      dotsEl.appendChild(dot);
    });
  }

  function buildPanels() {
    var needsFlourish = false;
    panelEls = defs.map(function (s) {
      var box = document.createElement("div");
      box.className = "panel-chart";

      if (s.embed) {
        box.classList.add("has-embed");
        box.innerHTML = s.embed;
        if (s.embed.indexOf("flourish-embed") !== -1) needsFlourish = true;
      } else {
        var placeholder = document.createElement("div");
        placeholder.className = "chart-placeholder";
        placeholder.textContent = s.chart || "Chart placeholder";
        box.appendChild(placeholder);
      }

      if (s.note) {
        var note = document.createElement("span");
        note.className = "chart-note";
        note.textContent = s.note;
        box.appendChild(note);
      }

      chartStageEl.appendChild(box);
      return box;
    });

    if (needsFlourish) {
      var script = document.createElement("script");
      script.src = "https://public.flourish.studio/resources/embed.js";
      document.body.appendChild(script);
    }
  }

  function buildBubbles() {
    var it = items();
    bubbleEls = it.map(function () {
      var b = document.createElement("span");
      b.className = "bub";
      bubblesEl.appendChild(b);
      return b;
    });
  }

  function buildIvy() {
    var maxVal = 6.7;
    IVY_RAW.forEach(function (u) {
      var isBrown = u[0] === "Brown";
      var row = document.createElement("div");
      row.className = "ivy-row" + (isBrown ? " is-brown" : "");

      var name = document.createElement("span");
      name.className = "ivy-name";
      name.textContent = u[0];

      var wrap = document.createElement("div");
      wrap.className = "ivy-bar-wrap";

      var bar = document.createElement("span");
      bar.className = "ivy-bar";
      bar.style.width = (u[1] / maxVal * 80) + "%";

      var val = document.createElement("span");
      val.className = "ivy-val";
      val.textContent = "$" + u[1] + "B";

      wrap.appendChild(bar);
      wrap.appendChild(val);
      row.appendChild(name);
      row.appendChild(wrap);
      ivyListEl.appendChild(row);
    });
  }

  /* ---------- render ---------- */

  function renderBubbles(view) {
    var L = layout(), it = L.it, pos = L.pos[view];

    it.forEach(function (d, i) {
      var p = pos[i], f = fill(d.pct);
      var el = bubbleEls[i];
      el.style.left = ((p.x - d.r) / 10) + "%";
      el.style.top = ((p.y - d.r) / 5.6) + "%";
      el.style.width = (d.r / 5) + "%";
      el.style.background = f;
      el.style.border = "1px solid " + (f === "#b8541f" || f === "#2f6fa3" ? "#121212" : "#6b6b6b");
      el.title = d.div + ", " + d.type + ": $" + d.v + "M, " + (d.pct > 0 ? "+" : "") + d.pct + "%";
    });

    var isChanges = view === "changes";
    ticksEl.classList.toggle("show", isChanges);
    ticksEl.innerHTML = "";
    if (isChanges) {
      [-10, -5, 0, 5, 10, 15].forEach(function (v) {
        var left = (60 + (v + 10) / 25 * 880) / 10;
        var line = document.createElement("div");
        line.className = "tick-line" + (v === 0 ? " solid" : "");
        line.style.left = left + "%";
        var label = document.createElement("div");
        label.className = "tick-label";
        label.style.left = left + "%";
        label.textContent = (v > 0 ? "+" : "") + v + "%";
        ticksEl.appendChild(line);
        ticksEl.appendChild(label);
      });
      var cuts = document.createElement("div");
      cuts.className = "cuts-label";
      cuts.textContent = "Cuts";
      var incs = document.createElement("div");
      incs.className = "increases-label";
      incs.textContent = "Increases";
      ticksEl.appendChild(cuts);
      ticksEl.appendChild(incs);
    }

    groupLabelsEl.innerHTML = "";
    if (view === "type" || view === "division") {
      groupLabels(view, it, pos).forEach(function (l) {
        var wrap = document.createElement("div");
        wrap.className = "group-label";
        wrap.style.left = l.left + "%";
        wrap.style.top = l.top + "%";
        wrap.innerHTML = '<span class="name">' + l.name + '</span><span class="sub">' + l.sub + '</span>';
        groupLabelsEl.appendChild(wrap);
      });
    }
  }

  function renderPanel(i) {
    Array.prototype.forEach.call(dotsEl.children, function (dot, j) {
      dot.classList.toggle("active", j === i);
    });

    panelEls.forEach(function (box, j) {
      box.classList.toggle("show", j === i);
    });
  }

  function setActive(i) {
    if (i === active) return;
    active = i;
    Array.prototype.forEach.call(stepsEl.children, function (step, j) {
      step.classList.toggle("active", j === i);
    });
    renderPanel(i);
  }

  /* ---------- scroll-driven activation ---------- */

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var els = stepsEl.children, mid = window.innerHeight * 0.55, best = 0;
      for (var i = 0; i < els.length; i++) {
        if (els[i].getBoundingClientRect().top < mid) best = i;
      }
      setActive(best);
    });
  }

  /* ---------- init ---------- */

  buildSteps();
  buildDots();
  buildPanels();
  stepsEl.children[0].classList.add("active");
  renderPanel(0);
  document.addEventListener("scroll", onScroll, true);

})();
