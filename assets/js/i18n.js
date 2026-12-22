// Bilingual blog-style copy (EN / 中文). Edit phrasing freely in either language.
window.QH_I18N = {
  en: {
    langToggle: "中文",
    langToggleAria: "Switch language to Chinese",
    nav: {
      abstract: "Abstract",
      video: "Video",
      method: "Method",
      results: "Results",
      fr3: "Pretraining Potential",
      bibtex: "BibTeX",
    },
    pills: {
      arxiv: "arXiv",
      code: "Code",
      cite: "Cite",
      soon: "Soon",
    },
    video: {
      kicker: "12-Minute Visual Walkthrough",
      title: "See the Whole Idea First",
      subtitle:
        "No need to read the paper front to back. Watch the visual walkthrough with English narration and burned-in subtitles—or click any chapter below to jump straight there.",
      chapters: {
        s00: "Teaser",
        s01: "Why Selection Is Hard",
        s03a: "Flow Velocity",
        s04: "Ideal → Real VLAs",
        s05a: "Cross-Scene Survival",
        s06p: "Noise Probe",
        s06b: "Core Intuition",
        s07a: "Equations",
        s07b: "Pipeline",
        s08: "Rank Correlation",
        s09: "Selection Regret",
        s15: "3,829× Efficiency",
        s16: "Takeaways",
      },
    },
    tldr: {
      label: "TL;DR",
      body:
        "Picking a pretrained VLA base for a new robot usually means fine-tuning every candidate and testing it in the loop—hundreds of GPU-hours down the drain. <strong>QH Align</strong> skips all of that. Given just a handful of <strong>unlabeled target images</strong>, it runs a <strong>single frozen forward pass</strong> and checks whether the geometry of the model’s own initial noise survives inside the action head’s very first layer. <strong>Zero training. Zero action labels. Zero rollouts.</strong>",
    },
    abstract: {
      title: "The Short Version",
      body:
        "Open-source vision-language-action (VLA) bases are multiplying fast—with incompatible architectures, data mixes, and action formats. Public leaderboards help, but top rankings flip when you switch robots or tasks, and many strong models simply aren’t listed. Yet fine-tuning and evaluating every candidate is painfully expensive. <strong>QH Align</strong> offers a lightweight shortcut: before the generator takes even one denoising step—and with no target action labels at all—we reuse the same initial noise samples across a few target images and measure (via linear CKA) whether pairwise relationships in the noise still show up inside the action head’s first-call representation. Across four simulation benchmarks, it cuts direct-selection regret to <strong>1.43 pp</strong> (versus &gt;23 pp for S<sup>2</sup> and random). In cross-benchmark transfers, its top-2 shortlist keeps the true target winner <strong>20 out of 20 times</strong> (vs. 14/20 for source leaderboards). When external scores cover only 6 of 22 RoboDojo candidates, filling the remaining slots with QH Align drops verified regret from <strong>10.83 to 2.81 pp</strong>. On real robots, it even separates different action-pretraining recipes sharing the exact same architecture and VLM backbone.",
      stats: [
        { val: "1.43", unit: "pp", label: "Mean Direct Regret", note: "vs. 23.21 pp (S²) & 23.26 pp (Random)" },
        { val: "0.731", unit: "", label: "Macro RBO (p = 0.5)", note: "vs. 0.124 (S²) & 0.208 (Random)" },
        { val: "20 / 20", unit: "", label: "Cross-Sim Top-2 Winner", note: "vs. 14 / 20 source leaderboards" },
        { val: "3,829×", unit: "", label: "Lighter Screening", note: "0.143 vs. 545.68 GPU-h full training" },
      ],
      scale: [
        { val: "4", label: "sim benchmarks" },
        { val: "21", label: "task settings" },
        { val: "5", label: "embodiments" },
        { val: "600+", label: "public trials" },
        { val: "90+", label: "robot–task settings" },
      ],
    },
    method: {
      title: "Why Can Random Noise Tell You If a Model Is Good?",
      subtitle:
        "Your first instinct is probably skepticism: without a single action label, how could noise reveal anything useful? Think of testing a ruler before you know the size of the room—if marks that start far apart stay far apart across different scenes, the ruler preserves real structure. Three simple ideas make QH Align click.",
      eqHint: "We keep the key formulas right out in the open—scan each one for two seconds, then follow the plain-English takeaway.",
      q1: {
        kicker: "Idea 1 · Why initial noise Q?",
        title: "A Label-Free Ruler That Never Plays Favorites",
        body:
          "Native Gaussian noise is drawn independently of the camera view and looks identical in every direction. You don’t need to know the target action convention—<strong>two noise draws that sit farther apart automatically probe proportionally larger gaps along the model’s sensitive action directions</strong>. No labels needed, no subspace fitting needed.",
        tease: "Curious about the exact unit-sphere derivation? See the theory section in the paper.",
        eqTag: "Eq. (1) · Isotropic Noise Ruler",
        eqNote: "Ambient noise distance <img class='tex-inline' src='assets/math/inl_ell.svg' alt='l' style='height:0.876em;vertical-align:-0.063em'> scales squared separation along the shared sensitive subspace <img class='tex-inline' src='assets/math/inl_B.svg' alt='B' style='height:0.840em;vertical-align:-0.063em'>.",
        clipCap: "Animation: isotropic noise-distance probe (silent)",
      },
      q2: {
        kicker: "Idea 2 · Why the very first call (t = 0)?",
        title: "Catch the Signal Before Solver Steps Blur It",
        body:
          "Stare at the Bayes-optimal flow velocity for two seconds and it clicks. At <img class='tex-inline' src='assets/math/inl_t0.svg' alt='t=0' style='height:0.846em;vertical-align:-0.063em'>, the scene mean <img class='tex-inline' src='assets/math/inl_mu_oL.svg' alt='mu_o^L' style='height:1.272em;vertical-align:-0.323em'> is just a constant shift—<strong>subtract any two noise samples and the scene cancels right out</strong>, leaving the raw noise geometry intact. One hair past <img class='tex-inline' src='assets/math/inl_t0.svg' alt='t=0' style='height:0.846em;vertical-align:-0.063em'>, the leading term shapes <img class='tex-inline' src='assets/math/inl_q.svg' alt='q' style='height:0.791em;vertical-align:-0.267em'> directly through the learned action covariance <img class='tex-inline' src='assets/math/inl_Sigma_oL.svg' alt='Sigma_o^L' style='height:1.272em;vertical-align:-0.323em'>. Reading the action-head input on call #1 catches this crisp signature <em>before</em> iterative solver steps tangle it up.",
        tease: "The paper proves the onset expansion and verifies empirically that step 0 beats later calls.",
        eqTag: "Eq. (2) · Bayes-Optimal Flow Velocity",
        eqNote: "At <img class='tex-inline' src='assets/math/inl_t0.svg' alt='t=0' style='height:0.846em;vertical-align:-0.063em'>, scene shifts vanish in pairwise differences; right after onset, learned covariance <img class='tex-inline' src='assets/math/inl_Sigma.svg' alt='Sigma' style='height:0.840em;vertical-align:-0.063em'> emerges.",
        clipCap: "Animation: flow velocity from noise to valid actions (silent)",
      },
      q3: {
        kicker: "Idea 3 · Why relational alignment (linear CKA)?",
        title: "Compare “Who Is Close to Whom”—Not Raw Coordinates",
        body:
          "Heterogeneous VLAs don’t share hidden dimensions or action units, so you can’t compare vectors directly—<strong>but you can always compare pairwise distance maps</strong>. Mixing the same noise draws across different views washes out scene-specific bias. Even better, linear CKA splits cleanly into two intuitive pieces: <strong>Rank</strong> checks whether representations stay spread out instead of collapsing, and <strong>Rel</strong> checks whether that spread genuinely preserves the noise ordering beyond chance. High on both means reusable action organization—ready to adapt instead of starting from scratch.",
        tease: "Why cyclic blocks beat naive sampling—and how CKA compares to mNN/CKNNA—is all in the paper.",
        eqTag: "Eq. (3) · Orthogonal CKA Decomposition",
        eqNote: "Rank = representation capacity (no collapse); Rel = coherent alignment beyond random chance.",
        clipCap: "Animation: cross-scene shift cancellation (silent)",
      },
      scoreBox: {
        kicker: "Putting It Together · Eqs. (4)–(5)",
        title: "512 Frozen Forward Passes → One Comparable Score",
        body:
          "We pair 16 target images with 16 native noise draws per panel, arrange them into cyclic blocks (every block sees every image and noise sample once), compute linear CKA between centered Gram matrices <img class='tex-inline' src='assets/math/inl_K_QB.svg' alt='K_{Q,B}' style='height:1.139em;vertical-align:-0.363em'> and <img class='tex-inline' src='assets/math/inl_K_HB.svg' alt='K_{H,B}' style='height:1.139em;vertical-align:-0.363em'>, and average over blocks and 2 independent panels (512 queries per candidate). Higher <img class='tex-inline' src='assets/math/inl_U_dm.svg' alt='U_d(m)' style='height:1.172em;vertical-align:-0.326em'> means stronger structural preservation under target conditions.",
        clipCap: "Pipeline animation: first-call readout & linear CKA (silent)",
      },
      pipelineCap:
        "<strong>Overview of QH Align.</strong> (a) Target observations and native noise draws form cyclic mixed-observation blocks. (b) Read hidden state <img class='tex-inline' src='assets/math/inl_H.svg' alt='H' style='height:0.840em;vertical-align:-0.063em'> at the action-head input on the very first call. (c) Compare centered similarity matrices <img class='tex-inline' src='assets/math/inl_KQ_KH.svg' alt='K_Q, K_H' style='height:1.139em;vertical-align:-0.363em'> via linear CKA. (d) Average across blocks and two independent panels to rank frozen bases.",
    },
    sidebarYima: {
      kicker: "Margin Note · Good Representations",
      title: "Parsimony & Self-Consistency",
      p1:
        "Two principles from Yi Ma’s book on what makes a good representation:",
      b1: "<strong>Parsimony</strong>: compress entangled data into a compact, low-dimensional, linearized space.",
      b2: "<strong>Self-Consistency</strong>: encode and decode back without scrambling sample structure.",
      figCap: "Adapted from Chapter 1, closed-loop encoding/decoding diagram.",
      cite:
        "Refs: <a href='https://arxiv.org/abs/2207.04630' target='_blank' rel='noopener noreferrer'>Ma, Tsao &amp; Shum (2022)</a>; <a href='https://ma-lab-berkeley.github.io/deep-representation-learning-book/' target='_blank' rel='noopener noreferrer'>Buchanan, Pai, Wang &amp; Ma (open book)</a>.",
    },
    sidebarPlatonic: {
      kicker: "Margin Note · Alignment",
      title: "Platonic Representation Hypothesis",
      p1:
        "Strong models across modalities converge to similar internal “distance maps” of the world—so linear CKA compares <strong>relations</strong> without matching dimensions.",
      figCap: "Figure 1 from Huh et al. (2024): shared reality observed via vision &amp; text.",
      cite:
        "Refs: <a href='https://arxiv.org/abs/2405.07987' target='_blank' rel='noopener noreferrer'>Huh et al., ICML 2024</a>; CKA: <a href='https://proceedings.mlr.press/v97/kornblith19a.html' target='_blank' rel='noopener noreferrer'>Kornblith et al., ICML 2019</a>.",
    },
    results: {
      title: "How Well Does It Work?",
      subtitle:
        "Evaluated across 11 checkpoints spanning 6 real-robot settings (RoboDojo, RoboMIND, PhAIL, DROID, and a controlled FR3 suite) and 4 simulation benchmarks—plus 250 additional closed-loop trials for the same-architecture diagnostic.",
      tabs: {
        sim: "Simulation Benchmarks",
        realPool: "Unified Real-Robot Pool",
        transfer: "Cross-Benchmark & Missing Scores",
        efficiency: "Compute Cost & Ablations",
      },
      simIntro:
        "Across 8 settings on 4 simulation benchmarks, QH Align tracks true downstream rankings (<img class='tex-inline' src='assets/math/inl_rho_680.svg' alt='rho = 0.680' style='height:1.049em;vertical-align:-0.267em'>), nails top candidates (RBO = 0.731), and cuts mean direct regret to <strong>1.43 pp</strong>—over 21 pp lower than both S<sup>2</sup> and random.",
      simChartTitle: "Direct-Selection Regret R(1, 0) in pp (lower is better)",
      simFigCap:
        "Original paper figure: frozen QH Align scores versus downstream closed-loop performance across RoboDojo, RoboTwin, RoboCasa365, and RoboColiseum.",
      realPoolIntro:
        "Across 11 heterogeneous checkpoints and 5 robot embodiments, QH Align delivers the strongest overall rank correlation (<img class='tex-inline' src='assets/math/inl_rho_732.svg' alt='rho = 0.732' style='height:1.059em;vertical-align:-0.267em'> strict, <img class='tex-inline' src='assets/math/inl_731.svg' alt='0.731' style='height:0.856em;vertical-align:-0.063em'> task-wise) and the lowest direct regret (<strong>0.67 pp</strong>).",
      realPoolTableTitle: "Unified Real-Robot Pool (11 Checkpoints, 4 Protocols)",
      realPoolFigCap: "Strict win rank versus QH Align rank across all 11 checkpoints.",
      transferIntro:
        "Public leaderboards flip across benchmarks and leave many candidates unscored. Target-conditioned QH Align keeps the true winner in <strong>20 / 20</strong> cross-simulation top-2 shortlists (vs. 14/20 for source leaderboards), and drops RoboDojo verified regret from <strong>10.83 to 2.81 pp</strong> when only 6 of 22 candidates have external scores.",
      transferChartTitle: "RoboDojo Shortlist Completion (6/22 externally scored) — Verified Regret R(2, 2)",
      transferFig1Cap: "Cross-environment selection with withheld benchmark evidence.",
      transferFig2Cap: "Incomplete external score stress test on RoboDojo (6 of 22 covered).",
      effIntro:
        "Screening all five GR00T N1.7 recipes takes just <strong>8.55 minutes (0.143 GPU-h)</strong> on 32 partial demos—<strong>3,829× lighter</strong> than full 5-recipe training (545.68 GPU-h). Taking only the top-2 shortlist saves <strong>58.4%</strong> of adaptation compute.",
      effChartTitle: "Measured Compute Cost (GPU-hours, linear scale) — 5 GR00T N1.7 Pretraining Recipes",
      effFigCap: "Early-readout ablations: call position, network depth, readout tensor location, and alignment metric (linear CKA vs. mNN / CKNNA).",
      th: {
        benchmark: "Benchmark",
        setting: "Setting",
        uRho: "U ρ",
        s2Rho: "S² ρ",
        uRbo: "U RBO",
        s2Rbo: "S² RBO",
        uRegret: "U Regret",
        s2Regret: "S² Regret",
        randRegret: "Rand. Regret",
        uTop2Excl: "U Top-2 Excl.",
        macroAvg: "Benchmark Macro Avg.",
        method: "Method",
        strictRho: "Strict ρ",
        taskRho: "Task ρ",
        winFrac: "Win Frac.",
        directR: "Direct R (pp)",
        direction: "Transfer Direction",
        lbRho: "LB ρ",
        lbRegret: "LB Regret",
        lbExcl: "LB Top-2 Excl.",
        init: "GR00T N1.7 Init.",
        initU: "Initial U",
        screenS: "Screening (s)",
        trainGpuh: "Training (GPU-h)",
        postSuccess: "Post-Train Success",
        recipe: "Recipe",
        qhScore: "QH Align (U)",
        s2Score: "S²",
        offRmse: "Offline RMSE (mm)",
        trkRmse: "Tracking RMSE (mm)",
        success: "Success",
      },
    },
    fr3: {
      kicker: "Controlled Diagnostic · Same Architecture",
      title: "Identifying Pretraining Potential: Even Within One Architecture",
      subtitle:
        "Our multi-embodiment real-robot evaluation above spans five robot platforms (RoboDojo, RoboMIND, PhAIL, DROID, and FR3). Here we zoom into one controlled stress test: <strong>five GR00T N1.7 experts sharing the exact same architecture</strong>—four of which even share the <strong>exact same VLM backbone</strong>, differing only in their action-pretraining recipe. Across 250 closed-loop trials (50 per recipe), common proxies fail—while QH Align catches every single gap in pretraining potential.",
      highlights: [
        { tag: "S²", val: "4-Way Tie", desc: "Outputs the exact same score (0.76662) on all 4 shared-VLM recipes—blind to action-pretraining differences." },
        { tag: "Offline RMSE", val: "Flipped", desc: "LIBERO achieves 50/50 closed-loop success despite having the worst offline error (42.03 mm)." },
        { tag: "Tracking RMSE", val: "Misled", desc: "Bridge logs the lowest tracking error (24.97 mm) yet finishes at the bottom (44/50)." },
        { tag: "QH Align (U)", val: "5 / 5 Right", desc: "Orders LIBERO (50) > 3B (49) > Fractal (44) > Bridge (44) in just 8.55 min (3,829× lighter)." },
      ],
      chartTitle: "Shared-VLM GR00T N1.7 Subgroup: Separating Pretraining Potential",
      chartSub: "Same architecture, same VLM backbone, only the action-pretraining recipe changes (50 closed-loop trials each, tested on FR3).",
      tableTitle: "Controlled Comparison of 5 GR00T N1.7 Pretraining Recipes (250 Closed-Loop Trials)",
      figCap: "Original paper figure: video-reviewed terminal success across five manipulation tasks alongside offline and tracking RMSE.",
      footnote:
        "*DROID uses a different VLM backbone (S² = 0.78852) and is shown for completeness. All four other recipes share the identical VLM backbone, where S² collapses to a flat 0.76662 tie while QH Align agrees with terminal success on 5/5 non-tied pairs.",
      s2TieLabel: "S² tie",
    },
    atlas: {
      summary: "Multi-Benchmark Task Atlas (55 Representative Observation Frames)",
      intro:
        "Representative camera inputs across RoboDojo (ARX X5, Piper, Piper X), RoboMIND (dual-arm UR5e & Franka), PhAIL, Lab FR3, and difficulty-stratified DROID.",
    },
    bibtex: {
      title: "BibTeX",
      copy: "Copy",
      copied: "Copied",
      note: "Available on <a href='https://arxiv.org/abs/2612.34418' target='_blank' rel='noopener noreferrer'>arXiv:2612.34418</a>.",
    },
    footer: {
      text: "<strong>QH Align</strong> · <a href='https://arxiv.org/abs/2612.34418' target='_blank' rel='noopener noreferrer'>arXiv:2612.34418</a> · Clean static layout inspired by the open Academic Project Page Template / Nerfies convention.",
      top: "Back to top ↑",
    },
  },

  zh: {
    langToggle: "EN",
    langToggleAria: "切换到英文",
    nav: {
      abstract: "摘要",
      video: "视频",
      method: "方法",
      results: "结果",
      fr3: "预训练潜力辨识",
      bibtex: "引用",
    },
    pills: {
      arxiv: "arXiv",
      code: "代码",
      cite: "引用",
      soon: "即将公开",
    },
    video: {
      kicker: "12 分钟可视化讲解",
      title: "先看视频，快速抓住核心",
      subtitle:
        "不想从头啃完整篇论文？先看这段带烧录字幕的精简讲解视频，也可以直接点击下方章节按钮跳到你关心的部分。",
      chapters: {
        s00: "开场",
        s01: "为何难选",
        s03a: "流速度直觉",
        s04: "理想到现实",
        s05a: "跨场景抵消",
        s06p: "噪声尺子",
        s06b: "核心直觉",
        s07a: "核心公式",
        s07b: "完整管线",
        s08: "排名相关性",
        s09: "选择遗憾",
        s15: "3,829× 省算力",
        s16: "总结",
      },
    },
    tldr: {
      label: "一句话总结",
      body:
        "给新机器人挑 VLA 基座，以前得一个个微调、上真机跑——动辄几百 GPU 小时。<strong>QH Align</strong> 只看几张<strong>不带动作标签</strong>的目标场景图，在冻结模型里做<strong>一次前向推理</strong>，检查「初始噪声之间的远近关系」有没有在「动作头第一层的表征」里留下来，就能把好模型挑出来。<strong>不用训练、不用标签、不用闭环试跑。</strong>",
    },
    abstract: {
      title: "三分钟看懂（摘要）",
      body:
        "开源 VLA 基座越出越多，架构、训练数据和动作格式五花八门。想给新任务选一个好起点，靠公开榜单往往靠不住——换个机器人或换批任务，前排排名就能洗牌，更何况不少新模型根本没上榜；但如果全部拿来微调再评估，成本又高得吓人。我们提出 <strong>QH Align</strong>：不用等模型把动作生成完，也不需要目标动作标签，直接把同一组原生初始噪声反复喂给不同场景图像，用线性 CKA 看「噪声样本之间的距离关系」和「动作头输入层隐状态的关系」对不对得上。四个仿真基准上，它把直接选模型的平均遗憾压到 <strong>1.43 个百分点</strong>（S<sup>2</sup> 和随机选都超过 23 pp）；跨基准迁移时，它挑出的 Top-2 名单 <strong>20 次里 20 次</strong>都保住了真正的第一名；在缺榜严重的 RoboDojo（22 个候选里只有 6 个有外部成绩）上，用它补齐短名单能把验证遗憾从 <strong>10.83 pp</strong> 降到 <strong>2.81 pp</strong>。到了真机上，哪怕几款模型共享完全相同的架构和视觉语言骨干、只差在动作预训练配方上，它也能把高下区分出来。",
      stats: [
        { val: "1.43", unit: "pp", label: "平均直接选择遗憾", note: "S² 为 23.21 pp / 随机为 23.26 pp" },
        { val: "0.731", unit: "", label: "宏平均 RBO (p = 0.5)", note: "S² 为 0.124 / 随机为 0.208" },
        { val: "20 / 20", unit: "", label: "跨基准 Top-2 留住冠军", note: "源榜单迁移仅 14 / 20" },
        { val: "3,829×", unit: "", label: "筛查算力节省", note: "0.143 vs. 545.68 GPU-h 全量训练" },
      ],
      scale: [
        { val: "4", label: "仿真基准" },
        { val: "21", label: "观测任务设定" },
        { val: "5", label: "真机本体" },
        { val: "600+", label: "公开真机测试" },
        { val: "90+", label: "机器人–任务设定" },
      ],
    },
    method: {
      title: "为什么看一次“噪声”，就能知道模型行不行？",
      subtitle:
        "很多人的第一反应是：<strong>连动作标签都没给，看一堆随机噪声能看出什么名堂？</strong>打个比方：你想挑一把好尺子，不需要先知道房间有多大——只要看看在不同光照下，尺子上原本离得远的刻度，量出来的影子里是不是还离得远。整个设计只靠三个朴素的直觉：",
      eqHint: "核心公式我们直接亮出来——扫两秒公式，再看下面的大白话，一读就通。",
      q1: {
        kicker: "直觉 1 · 为什么用初始噪声 Q？",
        title: "不需要动作标签，噪声自己就是一把公平的尺子",
        body:
          "原生高斯噪声是独立抽出来的，跟画面完全无关，每个方向都一样。所以你根本不用管“左抓还是右抓”“绝对坐标还是增量动作”——<strong>只要两个噪声抽得更远，它们顺着模型敏感的动作方向就会被拉得成比例地更远</strong>。不需要先猜动作子空间，也不需要任何标注。",
        tease: "单位球面上的严格推导，欢迎翻阅论文理论章节。",
        eqTag: "公式 (1) · 各向同性噪声尺子",
        eqNote: "噪声距离 <img class='tex-inline' src='assets/math/inl_ell.svg' alt='l' style='height:0.876em;vertical-align:-0.063em'> 越大，在共享敏感子空间 <img class='tex-inline' src='assets/math/inl_B.svg' alt='B' style='height:0.840em;vertical-align:-0.063em'> 上的预期分离就按 <img class='tex-inline' src='assets/math/inl_ell2.svg' alt='l^2' style='height:1.004em;vertical-align:-0.063em'> 比例放大。",
        clipCap: "几何短动画：各向同性噪声距离探针（无声）",
      },
      q2: {
        kicker: "直觉 2 · 为什么卡在第一次调用（t = 0）？",
        title: "起步那一瞬，信号最干净",
        body:
          "看一眼直行 Flow Matching 的最优速度公式就瞬间懂了：在 <img class='tex-inline' src='assets/math/inl_t0.svg' alt='t=0' style='height:0.846em;vertical-align:-0.063em'> 这一刻，场景平均动作 <img class='tex-inline' src='assets/math/inl_mu_oL.svg' alt='mu_o^L' style='height:1.272em;vertical-align:-0.323em'> 只是个平移——<strong>随便拿两个噪声做差，画面带来的偏移直接消掉，速度差就老老实实等于噪声差</strong>。而再往前迈一点点，模型学到的<strong>动作协方差 <img class='tex-inline' src='assets/math/inl_Sigma_oL.svg' alt='Sigma_o^L' style='height:1.272em;vertical-align:-0.323em'></strong> 就开始把噪声按真实动作结构雕琢出来了。趁多步求解器还没把这一切搅浑，<strong>在第一步、动作头输入端读一次表征</strong>，窗口最干净。",
        tease: "完整展开证明和“第 0 步胜过后续步”的消融结果都在论文里。",
        eqTag: "公式 (2) · 贝叶斯最优流速度",
        eqNote: "<img class='tex-inline' src='assets/math/inl_t0.svg' alt='t=0' style='height:0.846em;vertical-align:-0.063em'> 时场景均值在差值中完全抵消；起步瞬间学到的动作协方差 <img class='tex-inline' src='assets/math/inl_Sigma.svg' alt='Sigma' style='height:0.840em;vertical-align:-0.063em'> 随即显现。",
        clipCap: "几何短动画：从噪声到有效动作的流速度场（无声）",
      },
      q3: {
        kicker: "直觉 3 · 为什么用关系对齐（线性 CKA）？",
        title: "不比原始坐标，只比“谁离谁近、谁离谁远”",
        body:
          "不同 VLA 的隐层维度和动作单位都不一样，没法直接比数值——<strong>但“样本之间的远近关系表”永远能比</strong>。把同一批噪声套到不同画面上再做居中，画面各自的“偏置”就被洗掉了。更妙的是，线性 CKA 自动拆成两笔账：<strong>Rank</strong> 看表征有没有挤成一团（有没有塌缩、够不够容量应付多模态任务）；<strong>Rel</strong> 看这种散开是不是瞎散的——<strong>噪声里的远近关系，在隐状态里是不是依然有序对齐</strong>。两项都高，微调时只需补目标细节，不用推倒重来。",
        tease: "循环分块为什么更稳、以及 CKA 与 mNN / CKNNA 的对比，点开论文读下去。",
        eqTag: "公式 (3) · CKA 正交分解",
        eqNote: "Rank 衡量表征容量是否展开；Rel 衡量是否保留了超出随机水平的一致关系。",
        clipCap: "几何短动画：跨场景偏移抵消（无声）",
      },
      scoreBox: {
        kicker: "合起来 · 公式 (4)–(5)",
        title: "512 次冻结前向，算出一个可直接横比的分数",
        body:
          "每个面板取 16 张目标图 × 16 个原生噪声，排成循环分块（每块里每张图和每个噪声各出现一次），算居中 Gram 矩阵 <img class='tex-inline' src='assets/math/inl_K_QB.svg' alt='K_{Q,B}' style='height:1.139em;vertical-align:-0.363em'> 与 <img class='tex-inline' src='assets/math/inl_K_HB.svg' alt='K_{H,B}' style='height:1.139em;vertical-align:-0.363em'> 的线性 CKA，再对所有块和 2 个独立面板取平均（共 512 次查询）。<img class='tex-inline' src='assets/math/inl_U_dm.svg' alt='U_d(m)' style='height:1.172em;vertical-align:-0.326em'> 越高，说明模型在当前目标场景下保留的内部结构越清晰。",
        clipCap: "管线动画：首步读出与线性 CKA 计算流程（无声）",
      },
      pipelineCap:
        "<strong>QH Align 流程总览。</strong>(a) 目标观测与原生噪声组成循环混合块；(b) 在第一次调用的动作头输入端读取隐状态 <img class='tex-inline' src='assets/math/inl_H.svg' alt='H' style='height:0.840em;vertical-align:-0.063em'>；(c) 比较居中相似度矩阵 <img class='tex-inline' src='assets/math/inl_KQ_KH.svg' alt='K_Q, K_H' style='height:1.139em;vertical-align:-0.363em'> 的线性 CKA；(d) 对所有块与两个独立面板取平均得到最终排序分。",
    },
    sidebarYima: {
      kicker: "侧栏 · 什么是好表征",
      title: "简约与自洽原则",
      p1: "马毅等人的表征学习书总结了好表征的两条基本理念：",
      b1: "<strong>简约（Parsimony）</strong>：把高维纠缠数据压成低维、线性可分的紧凑结构。",
      b2: "<strong>自洽（Self-Consistency）</strong>：编码再解码后，样本关系依然清晰可还原。",
      figCap: "借用自开源书第 1 章闭环编解码示意图。",
      cite:
        "引用：<a href='https://arxiv.org/abs/2207.04630' target='_blank' rel='noopener noreferrer'>Ma, Tsao &amp; Shum (2022)</a>；<a href='https://ma-lab-berkeley.github.io/deep-representation-learning-book/' target='_blank' rel='noopener noreferrer'>Buchanan, Pai, Wang &amp; Ma 开源书</a>。",
    },
    sidebarPlatonic: {
      kicker: "侧栏 · 跨架构对齐",
      title: "柏拉图表征假说",
      p1: "训得足够好的不同模型，哪怕模态与架构不同，内部的“远近关系图”也会趋于一致——所以线性 CKA 能绕开维度差异直接对齐<strong>关系</strong>。",
      figCap: "引自 Huh et al. (2024) Fig. 1：视觉与语言共同观测同一世界。",
      cite:
        "引用：<a href='https://arxiv.org/abs/2405.07987' target='_blank' rel='noopener noreferrer'>Huh et al., ICML 2024</a>；CKA：<a href='https://proceedings.mlr.press/v97/kornblith19a.html' target='_blank' rel='noopener noreferrer'>Kornblith et al., ICML 2019</a>。",
    },
    results: {
      title: "到底好不好用？",
      subtitle:
        "横跨 4 大仿真基准与 6 个真机设定（11 个 checkpoint，覆盖 RoboDojo、RoboMIND、PhAIL、DROID 及受控 FR3 实验），并另含 250 次同架构闭环诊断测试。",
      tabs: {
        sim: "仿真基准",
        realPool: "真机综合池",
        transfer: "跨榜迁移与缺榜",
        efficiency: "算力效率与消融",
      },
      simIntro:
        "在 4 个仿真基准的 8 个设定上，QH Align 全排名相关性达 <img class='tex-inline' src='assets/math/inl_rho_680.svg' alt='rho = 0.680' style='height:1.049em;vertical-align:-0.267em'>，前排一致性 RBO = 0.731，直接选择平均遗憾压到 <strong>1.43 pp</strong>——比 S<sup>2</sup> 和随机选低了超过 21 个百分点。",
      simChartTitle: "直接选择遗憾 R(1, 0)，单位 pp（越低越好）",
      simFigCap:
        "论文原图：冻结 QH Align 得分与四大仿真基准下游闭环表现的相关性散点图。",
      realPoolIntro:
        "在 11 个异构 checkpoint、5 种机器人本体的真机综合池上，QH Align 取得最高排名相关性（严格指标 <img class='tex-inline' src='assets/math/inl_rho_732.svg' alt='rho = 0.732' style='height:1.059em;vertical-align:-0.267em'>，逐任务 <img class='tex-inline' src='assets/math/inl_731.svg' alt='0.731' style='height:0.856em;vertical-align:-0.063em'>）和最低直接遗憾（<strong>0.67 pp</strong>）。",
      realPoolTableTitle: "统一真机评估池（11 个 Checkpoint，4 套协议）",
      realPoolFigCap: "11 个 checkpoint 上严格胜率排名与 QH Align 排名的对照。",
      transferIntro:
        "公开榜单换个环境容易翻车，还会漏掉很多新模型。基于目标观测的 QH Align 在跨仿真 Top-2 短名单中 <strong>20 / 20 次</strong>留住了真正的第一名（源榜单迁移仅 14/20）；在缺榜严重的 RoboDojo（22 选中只有 6 个有外榜）上，补齐短名单把验证遗憾从 <strong>10.83 pp 降到 2.81 pp</strong>。",
      transferChartTitle: "RoboDojo 缺榜补全（22 个候选中仅 6 个有外榜）— 验证遗憾 R(2, 2)",
      transferFig1Cap: "缺失源基准证据时的跨环境模型筛选。",
      transferFig2Cap: "RoboDojo 不完整外部得分压力测试（仅覆盖 6/22）。",
      effIntro:
        "筛完 5 个 GR00T N1.7 配方只花了 <strong>8.55 分钟（0.143 GPU 小时）</strong>、仅用 32 条局部演示——比全部微调一遍（545.68 GPU 小时）省了 <strong>3,829 倍算力</strong>。只微调 Top-2 短名单可节省 <strong>58.4%</strong> 的训练开销。",
      effChartTitle: "实测算力开销（GPU 小时，线性坐标）— 5 个 GR00T N1.7 预训练配方",
      effFigCap: "早读出消融：调用位置、网络深度、读出张量位置与对齐度量（线性 CKA vs. mNN / CKNNA）。",
      th: {
        benchmark: "基准",
        setting: "设定",
        uRho: "U ρ",
        s2Rho: "S² ρ",
        uRbo: "U RBO",
        s2Rbo: "S² RBO",
        uRegret: "U 遗憾",
        s2Regret: "S² 遗憾",
        randRegret: "随机遗憾",
        uTop2Excl: "U Top-2 漏选",
        macroAvg: "基准宏平均",
        method: "方法",
        strictRho: "严格 ρ",
        taskRho: "逐任务 ρ",
        winFrac: "胜出比例",
        directR: "直接遗憾 (pp)",
        direction: "迁移方向",
        lbRho: "榜单 ρ",
        lbRegret: "榜单遗憾",
        lbExcl: "榜单漏选",
        init: "GR00T N1.7 初始化",
        initU: "初始 U",
        screenS: "筛查耗时 (s)",
        trainGpuh: "训练 (GPU-h)",
        postSuccess: "微调后成功率",
        recipe: "预训练配方",
        qhScore: "QH Align (U)",
        s2Score: "S²",
        offRmse: "离线 RMSE (mm)",
        trkRmse: "跟踪 RMSE (mm)",
        success: "真机成功率",
      },
    },
    fr3: {
      kicker: "受控诊断 · 同架构实验",
      title: "预训练潜力辨识：同架构、同骨干，也能分清配方高下",
      subtitle:
        "上面的真机评估已覆盖多套基准与五种本体（RoboDojo、RoboMIND、PhAIL、DROID 与 FR3）。这里单独挑出其中最具挑战的一组受控诊断：<strong>五款 GR00T N1.7 架构完全相同，其中四款甚至连 VLM 视觉语言骨干都一模一样</strong>，唯一区别只是动作预训练配方。在 250 次真机闭环测试（每配方 50 次）中，常见指标纷纷翻车——<strong>唯有 QH Align 敏锐辨识出了全部预训练潜力差距。</strong>",
      highlights: [
        { tag: "S²", val: "四者并列", desc: "给 4 款共享 VLM 骨干的模型打了分毫不差的同一分（0.76662），对动作预训练配方差异完全失明。" },
        { tag: "离线 RMSE", val: "排反了", desc: "拿到 50/50 满分的 LIBERO，离线模仿误差反而最高（42.03 mm）。" },
        { tag: "跟踪 RMSE", val: "挑错了", desc: "跟踪误差最低的 Bridge（24.97 mm），实际成功率却垫底（44/50）。" },
        { tag: "QH Align (U)", val: "5 / 5 全对", desc: "精准排出 LIBERO (50) > 3B (49) > Fractal (44) > Bridge (44)，仅耗时 8.55 分钟（省 3,829×）。" },
      ],
      chartTitle: "共享 VLM 骨干的 4 款 GR00T N1.7 配方：S² 瞎了，QH Align 全部排对",
      chartSub: "同架构、同 VLM 骨干、仅动作预训练配方不同（每配方 50 次真机闭环测试，于 FR3 平台完成）。",
      tableTitle: "5 款 GR00T N1.7 预训练配方受控对照表（250 次闭环测试）",
      figCap: "论文原图：同一组 5 个操作任务上人工复核的终点成功率，对比离线误差与执行跟踪误差。",
      footnote:
        "*DROID 使用了不同的 VLM 骨干（S² = 0.78852），此处一并列出以保持实验透明。其余 4 款共享完全相同的 VLM 骨干：S² 全部退化为 0.76662 并列，而 QH Align 在全部 5 组有胜负的对决中与真机成功率 5/5 一致。",
      s2TieLabel: "S² 并列",
    },
    atlas: {
      summary: "多基准任务图谱（55 张代表性观测帧）",
      intro:
        "涵盖 RoboDojo（ARX X5 / Piper / Piper X）、RoboMIND（双臂 UR5e & Franka）、PhAIL、Lab FR3 与按难度分层的 DROID 任务输入视图。",
    },
    bibtex: {
      title: "引用（BibTeX）",
      copy: "复制",
      copied: "已复制",
      note: "预印本已发布于 <a href='https://arxiv.org/abs/2612.34418' target='_blank' rel='noopener noreferrer'>arXiv:2612.34418</a>。",
    },
    footer: {
      text: "<strong>QH Align</strong> · <a href='https://arxiv.org/abs/2612.34418' target='_blank' rel='noopener noreferrer'>arXiv:2612.34418</a> · 版式参考开源 Academic Project Page Template / Nerfies 学术主页规范。",
      top: "返回顶部 ↑",
    },
  },
};
