'use strict';
/* Tree register: Verra VM0047 census route, explained in our own words.
   Eligibility check, GPS register of every planted tree, a yearly alive/dead/girth check,
   and an upper estimate after VM0047's steps (Eq. 24, 25, 29, 33) and the buffer.
   Loaded before app.js, which calls CCRegister.init(api) and CCRegister.render(). */
(() => {
const S = {
 tabReg: {en:"Tree register", zh:"树木登记", ms:"Daftar pokok"},
 regEyebrow: {en:"VERRA VM0047, TREE BY TREE", zh:"按 VERRA VM0047 逐棵计算", ms:"VERRA VM0047, SEPOKOK DEMI SEPOKOK"},
 regTitle: {en:"Register the trees you plant, one by one", zh:"逐棵登记你种的树", ms:"Daftar pokok yang anda tanam, satu demi satu"},
 regIntro: {en:"Verra's VM0047 method has a census route, counted tree by tree, for scattered planting on farmland, such as trees among crops or along boundaries [13]. This tab follows its steps: check if your planting fits, register every tree, check them once a year, and see the most credits they might give. The rules are explained in our own words; Verra's document is the final word.", zh:"Verra 的 VM0047 方法有一条“逐棵清点”路线，适合在农地上分散种树，例如在作物之间或地界上种树 [13]。这一页按它的步骤来：先看你的种植是否符合，再登记每一棵树、每年检查一次，最后估算最多可能有多少碳信用。这里用我们自己的话说明规则，一切以 Verra 原文为准。", ms:"Kaedah VM0047 Verra mempunyai laluan bancian, dikira sepokok demi sepokok, untuk penanaman berselerak di tanah ladang, seperti pokok di antara tanaman atau di sempadan [13]. Tab ini mengikut langkahnya: semak sama ada penanaman anda layak, daftar setiap pokok, semak sekali setahun, dan lihat jumlah kredit paling banyak yang mungkin. Peraturan diterangkan dengan perkataan kami sendiri; dokumen Verra ialah rujukan muktamad."},

 s1: {en:"1 · Does your planting fit?", zh:"1 · 你的种植符合吗？", ms:"1 · Adakah penanaman anda layak?"},
 s1Help: {en:"Answer six questions about the land where you plant.", zh:"回答 6 个关于种树地点的问题。", ms:"Jawab enam soalan tentang tanah tempat anda menanam."},
 q1: {en:"Before planting, this land was", zh:"种树之前，这块地是", ms:"Sebelum menanam, tanah ini ialah"},
 q1a: {en:"Farmland under crops", zh:"一直在种作物的农地", ms:"Tanah ladang bertanaman"},
 q1b: {en:"Open land or grass, trees cover under 10%", zh:"空地或草地，树木遮盖不到一成", ms:"Tanah lapang atau rumput, litupan pokok bawah 10%"},
 q1c: {en:"Already an orchard, rubber or woodland", zh:"已经是果园、胶园或树林", ms:"Sudah dusun, kebun getah atau hutan"},
 q1No: {en:"Land that already has more than 10% tree cover does not fit this route [13].", zh:"树木遮盖已经超过一成的地，不符合这条路线 [13]。", ms:"Tanah yang sudah mempunyai litupan pokok lebih 10% tidak layak untuk laluan ini [13]."},
 q2: {en:"The trees you want to count are", zh:"要计算的树是", ms:"Pokok yang ingin dikira ialah"},
 q2a: {en:"Planted by me after the project starts", zh:"项目开始后我新种的", ms:"Ditanam oleh saya selepas projek bermula"},
 q2b: {en:"Trees that were already there", zh:"本来就有的树", ms:"Pokok yang sedia ada"},
 q2No: {en:"Only trees you plant are counted; trees already standing are not [13].", zh:"只算你种下的树，本来就有的树不算 [13]。", ms:"Hanya pokok yang anda tanam dikira; pokok yang sedia ada tidak dikira [13]."},
 q3: {en:"After planting, how many of these trees per acre?", zh:"种好以后，每英亩有几棵这些树？", ms:"Selepas menanam, berapa pokok ini setiap ekar?"},
 q3a: {en:"20 or fewer", zh:"20 棵或以下", ms:"20 atau kurang"},
 q3b: {en:"More than 20", zh:"超过 20 棵", ms:"Lebih daripada 20"},
 q3No: {en:"The census route allows at most about 20 planted trees per acre. Denser planting must use the area-based route, which this app does not cover [13].", zh:"逐棵清点路线最多约每英亩 20 棵种下的树。更密的种植要用按面积计算的路线，这个软件没有包括 [13]。", ms:"Laluan bancian membenarkan paling banyak kira-kira 20 pokok ditanam seekar. Penanaman lebih padat mesti menggunakan laluan berasaskan keluasan, yang tidak diliputi aplikasi ini [13]."},
 q4: {en:"After planting, will the land keep its use, for example the crops carry on?", zh:"种树以后，这块地照旧使用吗？例如继续种作物。", ms:"Selepas menanam, adakah tanah kekal digunakan seperti biasa, contohnya tanaman diteruskan?"},
 q4a: {en:"Yes, it stays the same", zh:"会，照旧", ms:"Ya, kekal sama"},
 q4b: {en:"No, it changes", zh:"不会，改作别的用途", ms:"Tidak, ia berubah"},
 q4No: {en:"The land's use before the project must carry on [13].", zh:"项目开始前的土地用途必须继续 [13]。", ms:"Kegunaan tanah sebelum projek mesti diteruskan [13]."},
 q5: {en:"In the last 10 years, were trees cleared here for a similar purpose?", zh:"过去 10 年，这块地有没有为了同样用途砍过树？", ms:"Dalam 10 tahun lalu, adakah pokok ditebang di sini untuk tujuan yang serupa?"},
 q5a: {en:"No", zh:"没有", ms:"Tidak"},
 q5b: {en:"Yes", zh:"有", ms:"Ya"},
 q5No: {en:"Land where similar trees were removed in the last 10 years is excluded [13].", zh:"过去 10 年砍掉过同类树木的地不符合 [13]。", ms:"Tanah yang pokok serupa ditebang dalam 10 tahun lalu dikecualikan [13]."},
 q6: {en:"How was the soil worked for planting?", zh:"种树时怎样翻土？", ms:"Bagaimana tanah dikerjakan untuk menanam?"},
 q6a: {en:"Planting holes only, or turned once no deeper than 25 cm", zh:"只挖种植穴，或只翻一次、不超过 25 厘米", ms:"Lubang tanam sahaja, atau dibalik sekali tidak lebih 25 cm"},
 q6b: {en:"Turned deeper than 25 cm, or more than once", zh:"翻土超过 25 厘米，或翻了不止一次", ms:"Dibalik lebih 25 cm, atau lebih daripada sekali"},
 q6No: {en:"Turning the soil deeper than 25 cm, or more than once, is excluded; planting holes are allowed [13].", zh:"翻土超过 25 厘米或不止一次就不符合；挖种植穴可以 [13]。", ms:"Membalik tanah lebih 25 cm, atau lebih daripada sekali, dikecualikan; lubang tanam dibenarkan [13]."},
 eligPending: {en:"Answer all six questions to see if your planting fits.", zh:"回答以上 6 题，就知道是否符合。", ms:"Jawab keenam-enam soalan untuk melihat sama ada penanaman anda layak."},
 eligOkT: {en:"It looks like a fit for the census route", zh:"看来符合逐棵清点路线", ms:"Nampaknya layak untuk laluan bancian"},
 eligOk: {en:"From your answers, this planting looks like a fit for VM0047's census route. Only an independent auditor can confirm it.", zh:"按你的回答，这片种植看来符合 VM0047 的逐棵清点路线。正式结果要由独立审核机构确认。", ms:"Berdasarkan jawapan anda, penanaman ini nampaknya layak untuk laluan bancian VM0047. Hanya juruaudit bebas boleh mengesahkannya."},
 eligNoT: {en:"It does not fit the census route", zh:"不符合逐棵清点路线", ms:"Tidak layak untuk laluan bancian"},
 eligNoHelp: {en:"You can still register and check your trees to follow their growth, but the credit estimate below is for reference only.", zh:"你仍然可以登记、检查树木，看看它们长了多少，但下面的碳信用估算只供参考。", ms:"Anda masih boleh mendaftar dan menyemak pokok untuk mengikuti pertumbuhannya, tetapi anggaran kredit di bawah hanya sebagai rujukan."},

 s2: {en:"2 · Register each tree", zh:"2 · 登记每一棵树", ms:"2 · Daftar setiap pokok"},
 s2Help: {en:"Stand next to the tree and tap Save GPS position. Write the number the app gives on a durable tag and fix it to the tree. Every tree needs its own number, position, year planted and type [13].", zh:"站在树旁边，点“记录 GPS 位置”。把软件给的编号写在耐用的牌子上，挂在树上。每棵树都要有自己的编号、位置、种植年份和树种 [13]。", ms:"Berdiri di sebelah pokok dan tekan Simpan kedudukan GPS. Tulis nombor yang diberi aplikasi pada tag tahan lama dan pasang pada pokok. Setiap pokok perlukan nombor, kedudukan, tahun ditanam dan jenisnya sendiri [13]."},
 yearPlanted: {en:"Year planted", zh:"种植年份", ms:"Tahun ditanam"},
 gpsBtn: {en:"Save GPS position", zh:"记录 GPS 位置", ms:"Simpan kedudukan GPS"},
 gpsWait: {en:"Finding your position…", zh:"正在找位置……", ms:"Mencari kedudukan…"},
 gpsGot: {en:"Position saved: {lat}, {lon}, accurate to about {acc} m.", zh:"已记录位置：{lat}, {lon}，误差约 {acc} 米。", ms:"Kedudukan disimpan: {lat}, {lon}, tepat kira-kira {acc} m."},
 gpsNone: {en:"This phone or browser did not give a position. Allow location access for this app, then try again in the open.", zh:"手机或浏览器没有给出位置。请允许这个软件使用位置，然后到空旷处再试。", ms:"Telefon atau pelayar ini tidak memberi kedudukan. Benarkan akses lokasi untuk aplikasi ini, kemudian cuba lagi di kawasan terbuka."},
 gpsWeak: {en:"The position is only accurate to {acc} m. Step out from under the trees and tap again for a better one.", zh:"位置误差有 {acc} 米。离开树冠下方，再点一次会更准。", ms:"Kedudukan hanya tepat kira-kira {acc} m. Keluar dari bawah pokok dan tekan lagi untuk kedudukan lebih baik."},
 addTree: {en:"Save this tree", zh:"保存这棵树", ms:"Simpan pokok ini"},
 regNeedType: {en:"Pick the tree type.", zh:"请选树种。", ms:"Pilih jenis pokok."},
 regNeedYear: {en:"Enter the year planted, between 1950 and this year.", zh:"请填种植年份，在 1950 年到今年之间。", ms:"Masukkan tahun ditanam, antara 1950 dan tahun ini."},
 noGpsSaved: {en:"Saved without a position. Verra also accepts a durable number tag as the tree's ID [13], so make sure {no} is tagged. You can add the tree again with a position later.", zh:"已保存，但没有位置。Verra 也接受耐用的编号牌作为树的识别 [13]，请一定给 {no} 挂牌。以后也可以重新登记并加上位置。", ms:"Disimpan tanpa kedudukan. Verra juga menerima tag nombor tahan lama sebagai ID pokok [13], jadi pastikan {no} bertag. Anda boleh mendaftar semula pokok ini dengan kedudukan kemudian."},
 noPos: {en:"no position, tag only", zh:"没有位置，只靠编号牌", ms:"tiada kedudukan, tag sahaja"},
 treeSaved: {en:"Saved {no}. Write {no} on the tree's tag.", zh:"已保存 {no}。请把 {no} 写在树牌上。", ms:"{no} disimpan. Tulis {no} pada tag pokok."},
 tooClose: {en:"{a} and {b} are closer together than the GPS error, so the map may mix them up. Make sure both have number tags.", zh:"{a} 和 {b} 的距离比 GPS 误差还小，地图上可能分不清。请两棵都挂上编号牌。", ms:"{a} dan {b} lebih rapat daripada ralat GPS, jadi peta mungkin mengelirukannya. Pastikan kedua-duanya ada tag nombor."},
 listTitle: {en:"Registered trees: {n}", zh:"已登记的树：{n} 棵", ms:"Pokok didaftar: {n}"},
 listEmpty: {en:"No trees registered yet.", zh:"还没有登记任何树。", ms:"Belum ada pokok didaftar."},
 mapTitle: {en:"Where the trees are. The ring round each tree is the 10 m area Verra counts as part of the project [13].", zh:"树的位置。每棵树外面的圈是 10 米范围，Verra 把它算作项目范围 [13]。", ms:"Lokasi pokok. Gelang di sekeliling setiap pokok ialah kawasan 10 m yang dikira Verra sebagai sebahagian projek [13]."},
 plantedIn: {en:"planted {y}", zh:"{y} 年种", ms:"ditanam {y}"},
 del: {en:"Delete", zh:"删除", ms:"Padam"},
 confirmDelTree: {en:"Delete {no}? Its check records are deleted too.", zh:"删除 {no}？它的检查记录也会一起删除。", ms:"Padam {no}? Rekod semakannya juga dipadam."},

 s3: {en:"3 · Check once a year", zh:"3 · 每年检查一次", ms:"3 · Semak sekali setahun"},
 s3Help: {en:"For each tree tap Alive, Dead or Can't find. A tree that can't be found counts as dead [13]. For live trees, measure the girth at 1.3 m; height is optional. Verra asks for a check at least every 5 years [13]; once a year is easier to remember.", zh:"每棵树点“活着”“死了”或“找不到”。找不到的树当作死了 [13]。活着的树量离地 1.3 米的周长，树高可不填。Verra 要求至少每 5 年检查一次 [13]，每年一次比较容易记得。", ms:"Untuk setiap pokok tekan Hidup, Mati atau Tiada. Pokok yang tidak dijumpai dikira mati [13]. Untuk pokok hidup, ukur lilitan pada 1.3 m; ketinggian adalah pilihan. Verra meminta semakan sekurang-kurangnya setiap 5 tahun [13]; sekali setahun lebih mudah diingat."},
 censusAll: {en:"You have up to 100 trees, so measure the girth of every live tree.", zh:"你登记的树不超过 100 棵，请量每一棵活树的周长。", ms:"Anda mempunyai sehingga 100 pokok, jadi ukur lilitan setiap pokok hidup."},
 censusSample: {en:"You have more than 100 trees. Mark every tree, then measure girths in the random order shown, as many as you can [13]. The more you measure, the smaller the deduction.", zh:"你登记了超过 100 棵树。每一棵都要点状态，周长则按下面的随机顺序量，能量多少就量多少 [13]。量得越多，扣除越少。", ms:"Anda mempunyai lebih 100 pokok. Tandakan setiap pokok, kemudian ukur lilitan mengikut susunan rawak yang ditunjukkan, sebanyak yang boleh [13]. Lebih banyak diukur, lebih kecil potongannya."},
 startCheck: {en:"Start this year's check", zh:"开始今年的检查", ms:"Mulakan semakan tahun ini"},
 checkOn: {en:"Check of {date}: {done} of {n} trees marked", zh:"{date} 的检查：已点 {done}/{n} 棵", ms:"Semakan {date}: {done} daripada {n} pokok ditanda"},
 alive: {en:"Alive", zh:"活着", ms:"Hidup"},
 dead: {en:"Dead", zh:"死了", ms:"Mati"},
 missing: {en:"Can't find", zh:"找不到", ms:"Tiada"},
 girthShort: {en:"Girth (cm)", zh:"周长（厘米）", ms:"Lilitan (cm)"},
 heightShort: {en:"Height (m)", zh:"树高（米）", ms:"Tinggi (m)"},
 nextDue: {en:"Next check due by {date} at the latest.", zh:"下一次检查最迟在 {date} 之前。", ms:"Semakan seterusnya selewat-lewatnya {date}."},
 overdue: {en:"The last check was on {date}, more than 5 years ago. Verra asks for a check at least every 5 years [13].", zh:"上一次检查是 {date}，已经超过 5 年。Verra 要求至少每 5 年检查一次 [13]。", ms:"Semakan terakhir pada {date}, lebih 5 tahun lalu. Verra meminta semakan sekurang-kurangnya setiap 5 tahun [13]."},
 pastChecks: {en:"Checks done", zh:"做过的检查", ms:"Semakan yang dibuat"},
 checkLine: {en:"{date}: {alive} alive, {dead} dead or not found, {m} girths measured", zh:"{date}：活 {alive} 棵，死或找不到 {dead} 棵，量了 {m} 棵周长", ms:"{date}: {alive} hidup, {dead} mati atau tiada, {m} lilitan diukur"},
 needTreesFirst: {en:"Register your trees first.", zh:"请先登记树木。", ms:"Daftar pokok anda dahulu."},

 s4: {en:"4 · Estimate following Verra's steps", zh:"4 · 按 Verra 的步骤估算", ms:"4 · Anggaran mengikut langkah Verra"},
 resNeed: {en:"This needs a finished check: every tree marked, and the girth of at least 2 live trees measured.", zh:"需要一次完成的检查：每棵树都点过状态，并且至少量了 2 棵活树的周长。", ms:"Ini memerlukan semakan yang lengkap: setiap pokok ditanda, dan lilitan sekurang-kurangnya 2 pokok hidup diukur."},
 resFirst: {en:"This first finished check is the starting point. VM0047 counts growth after the first measurement [13], so the next check will show how much the trees have added and the most credits that could give.", zh:"这第一次完成的检查是起点。VM0047 只算第一次测量之后的增长 [13]，所以下一次检查后，才看得出树增加了多少，以及最多可能有多少碳信用。", ms:"Semakan lengkap pertama ini ialah titik mula. VM0047 mengira pertumbuhan selepas ukuran pertama [13], jadi semakan seterusnya akan menunjukkan berapa banyak pokok bertambah dan kredit paling banyak yang mungkin."},
 rN: {en:"Trees registered (N)", zh:"登记的树（N）", ms:"Pokok didaftar (N)"},
 rM: {en:"Dead or not found (M)", zh:"死了或找不到（M）", ms:"Mati atau tiada (M)"},
 rMean: {en:"Average CO₂ per live tree, from {n} measured", zh:"每棵活树平均二氧化碳（量了 {n} 棵）", ms:"Purata CO₂ setiap pokok hidup, daripada {n} diukur"},
 rStock: {en:"All trees now: N × (1 − M) × average", zh:"现在全部的树：N ×（1 − M）× 平均", ms:"Semua pokok kini: N × (1 − M) × purata"},
 rStart: {en:"All trees at the first check ({date})", zh:"第一次检查时全部的树（{date}）", ms:"Semua pokok pada semakan pertama ({date})"},
 rDelta: {en:"Growth since the first check", zh:"第一次检查以来的增长", ms:"Pertumbuhan sejak semakan pertama"},
 rUnc: {en:"Uncertainty deduction: the part of the 90% error band above 10% ({u}%)", zh:"不确定性扣除：90% 误差范围超出 10% 的部分（{u}%）", ms:"Potongan ketidakpastian: bahagian julat ralat 90% melebihi 10% ({u}%)"},
 rBuffer: {en:"Buffer pool, at least 12% [9]", zh:"缓冲池，至少 12% [9]", ms:"Kumpulan penampan, sekurang-kurangnya 12% [9]"},
 rMax: {en:"Most that could be issued", zh:"最多可能签发", ms:"Paling banyak boleh dikeluarkan"},
 bigMax: {en:"At most about", zh:"最多约", ms:"Paling banyak kira-kira"},
 tco2e: {en:"tCO₂e (upper estimate)", zh:"吨二氧化碳当量（上限估算）", ms:"tCO₂e (anggaran had atas)"},
 perYearMax: {en:"About {x} a year over {y} years.", zh:"约每年 {x}，共 {y} 年。", ms:"Kira-kira {x} setahun dalam {y} tahun."},
 resWide: {en:"The 90% error band is wider than the estimate itself, so VM0047 gives no credits this time [13]. Measuring more trees narrows it.", zh:"90% 误差范围比估算值本身还大，按 VM0047 这次不能算碳信用 [13]。多量几棵树可以缩小误差。", ms:"Julat ralat 90% lebih besar daripada anggaran itu sendiri, jadi VM0047 tidak memberi kredit kali ini [13]. Mengukur lebih banyak pokok mengecilkannya."},
 resNoGrowth: {en:"The trees hold less now than at the first check (dead trees, or a measuring slip). No growth means no credits.", zh:"现在的储存比第一次检查时少（有树死了，或量错了）。没有增长，就没有碳信用。", ms:"Pokok kini menyimpan kurang daripada semakan pertama (pokok mati, atau silap ukur). Tiada pertumbuhan bermakna tiada kredit."},
 resNotFit: {en:"Your answers in step 1 show this planting does not fit the census route, so this number is for reference only.", zh:"第 1 步的回答显示这片种植不符合逐棵清点路线，所以这个数字只供参考。", ms:"Jawapan anda dalam langkah 1 menunjukkan penanaman ini tidak layak untuk laluan bancian, jadi angka ini hanya sebagai rujukan."},
 resNote: {en:"This is an upper estimate. It does not yet take off emissions from fertiliser or fire, or any project costs. Only figures worked out under Verra's method and checked by an auditor count.", zh:"这是上限估算，还没扣除施肥和火烧造成的排放，也没算项目费用。只有按 Verra 方法计算、并经审核机构核查的数字才算数。", ms:"Ini anggaran had atas. Ia belum menolak pelepasan daripada baja atau kebakaran, atau kos projek. Hanya angka yang dikira mengikut kaedah Verra dan disemak juruaudit yang diterima."},
 small5: {en:"Trees under 5 cm across at 1.3 m count as zero, the size limit of the equations [1].", zh:"离地 1.3 米处直径不到 5 厘米的树算作 0，这是公式的大小下限 [1]。", ms:"Pokok berdiameter bawah 5 cm pada 1.3 m dikira sifar, had saiz persamaan [1]."},

 outTitle: {en:"What stays outside this app", zh:"软件以外要做的事", ms:"Perkara di luar aplikasi ini"},
 out1: {en:"Writing the project description and registering the project with Verra.", zh:"写项目说明书，并在 Verra 登记项目。", ms:"Menulis huraian projek dan mendaftar projek dengan Verra."},
 out2: {en:"Proving additionality: a legal check, an investment analysis, and a common-practice test showing under 15% of similar landowners already do this without carbon money [13].", zh:"证明额外性：法规检查、投资分析，以及“普遍做法”测试，要证明没有碳收入时，做同样事情的同类地主不到 15% [13]。", ms:"Membuktikan ketambahan: semakan undang-undang, analisis pelaburan, dan ujian amalan biasa yang menunjukkan kurang 15% pemilik tanah serupa sudah melakukannya tanpa wang karbon [13]."},
 out3: {en:"Validation and verification by an independent auditor approved by Verra [8].", zh:"由 Verra 认可的独立审核机构审定和核查 [8]。", ms:"Pengesahan dan verifikasi oleh juruaudit bebas yang diluluskan Verra [8]."},
 out4: {en:"Setting the buffer share with Verra's risk tool; 12% is only the minimum [9].", zh:"用 Verra 的风险工具定出缓冲池比例；12% 只是最低值 [9]。", ms:"Menetapkan bahagian penampan dengan alat risiko Verra; 12% hanya minimum [9]."},
 out5: {en:"Emissions from fertiliser and fire, which are taken off the credits [13].", zh:"施肥和火烧造成的排放，要从碳信用里扣掉 [13]。", ms:"Pelepasan daripada baja dan kebakaran, yang ditolak daripada kredit [13]."},
 out6: {en:"Registry accounts and selling the credits.", zh:"登记处账户和出售碳信用。", ms:"Akaun daftar dan menjual kredit."},
 dataTitle2: {en:"Your register on this phone", zh:"手机里的登记资料", ms:"Daftar anda di telefon ini"},
 dataHelp2: {en:"The register stays only on this phone. Save a backup file now and then, and send the CSV file to a project developer if you work with one.", zh:"登记资料只存在这部手机里。请不时保存备份文件；如果有合作的项目开发商，可以把 CSV 文件交给他们。", ms:"Daftar hanya disimpan di telefon ini. Simpan fail sandaran dari semasa ke semasa, dan hantar fail CSV kepada pemaju projek jika anda bekerjasama dengannya."},
 backup: {en:"Save backup file", zh:"保存备份文件", ms:"Simpan fail sandaran"},
 exportCsv: {en:"Export CSV", zh:"导出 CSV", ms:"Eksport CSV"},
 restore: {en:"Restore from backup", zh:"从备份恢复", ms:"Pulihkan daripada sandaran"},
 wipe: {en:"Delete the whole register", zh:"删除全部登记", ms:"Padam seluruh daftar"},
 confirmWipe: {en:"Delete every tree and check on this phone? Save a backup first if you may need them.", zh:"删除这部手机里所有的树和检查记录？如果以后可能还要用，请先保存备份。", ms:"Padam semua pokok dan semakan di telefon ini? Simpan sandaran dahulu jika mungkin diperlukan."},
 restored: {en:"Register restored: {n} trees.", zh:"已恢复登记：{n} 棵树。", ms:"Daftar dipulihkan: {n} pokok."},
 restoreFail: {en:"That file is not a register backup from this app. Nothing was changed.", zh:"这个文件不是本软件的登记备份，没有更改任何资料。", ms:"Fail itu bukan sandaran daftar daripada aplikasi ini. Tiada apa-apa diubah."},
 saveFail: {en:"Could not save on this phone. The phone storage may be full or blocked.", zh:"无法保存到手机，可能是储存空间满了或被阻止。", ms:"Tidak dapat menyimpan di telefon ini. Storan mungkin penuh atau disekat."},
 regLoadFail: {en:"The saved register could not be read. Restore it from a backup file.", zh:"读不到已保存的登记资料，请从备份文件恢复。", ms:"Daftar yang disimpan tidak dapat dibaca. Pulihkan daripada fail sandaran."},
 artTagged: {en:"number tag", zh:"编号牌", ms:"tag nombor"},
 artFits: {en:"≤ 20 per acre", zh:"每英亩 ≤ 20 棵", ms:"≤ 20 seekar"},
 artDense: {en:"dense orchard", zh:"密植果园", ms:"dusun padat"}
};

/* Two-sided 90% Student's t values (df → t at 0.95), standard tables; interpolated between rows. */
const T90 = [[1,6.314],[2,2.920],[3,2.353],[4,2.132],[5,2.015],[6,1.943],[7,1.895],[8,1.860],[9,1.833],[10,1.812],[11,1.796],[12,1.782],[13,1.771],[14,1.761],[15,1.753],[16,1.746],[17,1.740],[18,1.734],[19,1.729],[20,1.725],[21,1.721],[22,1.717],[23,1.714],[24,1.711],[25,1.708],[26,1.706],[27,1.703],[28,1.701],[29,1.699],[30,1.697],[40,1.684],[60,1.671],[120,1.658]];
function t90(df) { if (df >= 120) return 1.645 + 0.013 * 120 / df; for (let i = 0; i < T90.length - 1; i++) { const [a, ta] = T90[i], [b, tb] = T90[i + 1]; if (df <= a) return ta; if (df < b) return ta + (tb - ta) * (df - a) / (b - a); } return 1.645; }

const KEY = 'carboncredit-register-v1';
const QS = [['q1', ['a','b','c'], ['c']], ['q2', ['a','b'], ['b']], ['q3', ['a','b'], ['b']], ['q4', ['a','b'], ['b']], ['q5', ['a','b'], ['b']], ['q6', ['a','b'], ['b']]];
let api = null, reg = {elig: {}, trees: [], checks: [], next: 1}, loadFailed = false, draft = {type: null, year: '', pos: null}, gpsState = '', gpsWarn = '';
try { const raw = localStorage.getItem(KEY); if (raw) { const p = JSON.parse(raw); if (!valid(p)) throw Error('bad'); reg = p; } } catch { loadFailed = true; }

function valid(p) {
 return p && typeof p === 'object' && p.elig && typeof p.elig === 'object' && Array.isArray(p.trees) && Array.isArray(p.checks) && Number.isInteger(p.next)
  && p.trees.every(t => t && typeof t.id === 'string' && typeof t.no === 'string' && typeof t.type === 'string' && Number.isFinite(t.year) && (t.lat === null || (Number.isFinite(t.lat) && Number.isFinite(t.lon))))
  && p.checks.every(c => c && typeof c.id === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(c.date) && c.entries && typeof c.entries === 'object');
}
function persist() { try { localStorage.setItem(KEY, JSON.stringify(reg)); return true; } catch { api.toast(api.tx('saveFail')); return false; } }

const $ = s => document.querySelector(s);
const pad = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const addYears = (iso, y) => `${Number(iso.slice(0, 4)) + y}${iso.slice(4)}`;
const yearsBetween = (a, b) => (Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / (365.25 * 86400000);
function distM(a, b) { const R = 6371000, toR = Math.PI / 180, dLat = (b.lat - a.lat) * toR, dLon = (b.lon - a.lon) * toR; const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * toR) * Math.cos(b.lat * toR) * Math.sin(dLon / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
/* Same seeded shuffle every time for one check, so the random order does not jump around. */
function shuffled(arr, seed) { let s = 0; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0; const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { s = (s * 1664525 + 1013904223) >>> 0; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- step 1: eligibility ---------- */
function eligibility() {
 const reasons = []; let answered = 0;
 for (const [q, , bad] of QS) { const v = reg.elig[q]; if (v) answered++; if (bad.includes(v)) reasons.push(q + 'No'); }
 if (reasons.length) return {state: 'no', reasons};
 return {state: answered === QS.length ? 'ok' : 'pending'};
}
function renderElig() {
 const tx = api.tx;
 $('#eligQs').innerHTML = QS.map(([q, opts]) => `<div class="elig-q"><span class="field-title" id="${q}T">${tx(q)}</span><div class="choices ${opts.length === 3 ? 'three' : ''}" role="group" aria-labelledby="${q}T">${opts.map(o => `<button type="button" class="choice" data-q="${q}" data-v="${o}" aria-pressed="${reg.elig[q] === o}"><span>${tx(q + o)}</span></button>`).join('')}</div></div>`).join('');
 const e = eligibility(), box = $('#eligResult');
 box.dataset.tone = e.state === 'ok' ? 'ok' : e.state === 'no' ? 'error' : 'none';
 box.innerHTML = e.state === 'pending' ? `<p class="pending">${tx('eligPending')}</p>`
  : e.state === 'ok' ? `<h3>✓ ${tx('eligOkT')}</h3><p>${tx('eligOk')}</p>`
  : `<h3>✗ ${tx('eligNoT')}</h3><ul class="errs">${e.reasons.map(r => `<li>${tx(r)}</li>`).join('')}</ul><p>${tx('eligNoHelp')}</p>`;
}

/* ---------- step 2: register ---------- */
function renderRegForm() {
 const tx = api.tx, D = window.CC;
 $('#regTypes').innerHTML = D.trees.filter(t => t.wd).map(t => `<button type="button" class="choice tree-choice" data-rtype="${t.id}" aria-pressed="${draft.type === t.id}"><span class="tc-name">${api.esc(api.pick(t.name))}</span></button>`).join('');
 if ($('#regYear').value !== draft.year) $('#regYear').value = draft.year;
 const g = $('#gpsStatus');
 g.className = 'help gps-status' + (gpsState === 'error' ? ' bad' : gpsWarn ? ' warnline' : '');
 g.textContent = gpsState === 'wait' ? tx('gpsWait') : gpsState === 'error' ? tx('gpsNone')
  : draft.pos ? api.fill('gpsGot', {lat: draft.pos.lat.toFixed(6), lon: draft.pos.lon.toFixed(6), acc: Math.round(draft.pos.acc)}) + (gpsWarn ? ' ' + gpsWarn : '') : '';
 $('#gpsBtn').disabled = gpsState === 'wait';
}
function treeName(t) { const tt = window.CC.trees.find(x => x.id === t.type); return tt ? api.pick(tt.name) : t.type; }
function renderList() {
 const tx = api.tx;
 $('#regCount').textContent = api.fill('listTitle', {n: reg.trees.length});
 $('#regList').innerHTML = reg.trees.length ? reg.trees.map(t => `<li><b class="tree-no">${api.esc(t.no)}</b><span>${api.esc(treeName(t))} · ${api.fill('plantedIn', {y: t.year})}<br><small>${t.lat === null ? tx('noPos') : `${t.lat.toFixed(6)}, ${t.lon.toFixed(6)} ± ${Math.round(t.acc || 0)} m`}</small></span><button type="button" class="delete" data-deltree="${t.id}" aria-label="${tx('del')} ${api.esc(t.no)}" title="${tx('del')}">×</button></li>`).join('') : `<li class="pending">${tx('listEmpty')}</li>`;
 $('#regMap').innerHTML = mapSvg();
 $('#regMapWrap').hidden = !reg.trees.some(t => t.lat !== null);
}
function mapSvg() {
 const located = reg.trees.filter(t => t.lat !== null);
 if (!located.length) return '';
 const lat0 = located.reduce((s, t) => s + t.lat, 0) / located.length, lon0 = located.reduce((s, t) => s + t.lon, 0) / located.length;
 const k = Math.cos(lat0 * Math.PI / 180);
 const pts = located.map(t => ({t, x: (t.lon - lon0) * 111320 * k, y: -(t.lat - lat0) * 110540}));
 const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
 let minX = Math.min(...xs) - 14, maxX = Math.max(...xs) + 14, minY = Math.min(...ys) - 14, maxY = Math.max(...ys) + 14;
 const span = Math.max(maxX - minX, maxY - minY, 40);
 const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2; minX = cx - span / 2; minY = cy - span / 2;
 const W = 320, s = W / span, P = p => [((p.x - minX) * s).toFixed(1), ((p.y - minY) * s).toFixed(1)];
 const bar = [10, 20, 50, 100, 200, 500, 1000, 2000].find(v => v * s >= 50) || 2000;
 const labels = located.length <= 40;
 return `<svg class="art reg-map" viewBox="0 0 ${W} ${W + 26}" role="img" aria-label="${api.esc(api.tx('mapTitle'))}"><rect width="${W}" height="${W}" rx="10" fill="#eef3e6"/>`
  + pts.map(p => { const [x, y] = P(p); return `<circle cx="${x}" cy="${y}" r="${(10 * s).toFixed(1)}" fill="#4f9a5822" stroke="#4f9a58" stroke-width="1.2" stroke-dasharray="3 3"/>`; }).join('')
  + pts.map(p => { const [x, y] = P(p); return `<circle cx="${x}" cy="${y}" r="5" fill="#1d4d2e"/>${labels ? `<text x="${x}" y="${(+y - 8).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#17252b">${api.esc(p.t.no)}</text>` : ''}`; }).join('')
  + `<path d="M${W - 24} 36 V14 M${W - 30} 22 L${W - 24} 12 L${W - 18} 22" stroke="#17252b" stroke-width="2.5" fill="none"/><text x="${W - 24}" y="50" text-anchor="middle" font-size="12" font-weight="800" fill="#17252b">N</text>`
  + `<path d="M10 ${W + 14} h${(bar * s).toFixed(1)}" stroke="#17252b" stroke-width="4"/><text x="${(14 + bar * s).toFixed(1)}" y="${W + 19}" font-size="13" font-weight="700" fill="#17252b">${bar} m</text></svg>`;
}

/* ---------- step 3: yearly check ---------- */
const latestCheck = () => reg.checks[reg.checks.length - 1] || null;
function openCheck() { const c = latestCheck(); return c && c.date.slice(0, 4) === today().slice(0, 4) ? c : null; }
function renderCheck() {
 const tx = api.tx, n = reg.trees.length, c = openCheck(), last = latestCheck();
 $('#censusNote').textContent = n > 100 ? tx('censusSample') : tx('censusAll');
 $('#censusNote').hidden = !n;
 $('#startCheck').hidden = !n || !!c;
 $('#needTrees').hidden = !!n;
 const due = $('#dueLine');
 if (last) { const over = yearsBetween(last.date, today()) > 5; due.className = 'help' + (over ? ' warnline' : ''); due.textContent = over ? api.fill('overdue', {date: last.date}) : api.fill('nextDue', {date: addYears(last.date, 5)}); due.hidden = false; } else due.hidden = true;
 const rows = $('#checkRows');
 if (!c || !n) { rows.innerHTML = ''; $('#checkHead').hidden = true; }
 else {
  const done = reg.trees.filter(t => c.entries[t.id] && c.entries[t.id].s).length;
  $('#checkHead').hidden = false;
  $('#checkHead').textContent = api.fill('checkOn', {date: c.date, done, n});
  const order = n > 100 ? shuffled(reg.trees, c.id) : reg.trees;
  rows.innerHTML = order.map(t => { const e = c.entries[t.id] || {}; return `<li class="check-row" data-tree="${t.id}"><div class="cr-head"><b class="tree-no">${api.esc(t.no)}</b><span>${api.esc(treeName(t))}</span></div><div class="choices three">${['alive','dead','missing'].map(s => `<button type="button" class="choice st-${s}" data-status="${s}" aria-pressed="${e.s === s}"><span>${tx(s)}</span></button>`).join('')}</div>${e.s === 'alive' ? `<div class="cr-fields"><label>${tx('girthShort')}<input type="text" inputmode="decimal" maxlength="7" data-f="g" value="${api.esc(e.g || '')}"></label><label>${tx('heightShort')}<input type="text" inputmode="decimal" maxlength="5" data-f="h" value="${api.esc(e.h || '')}"></label></div>` : ''}</li>`; }).join('');
 }
 $('#pastChecks').innerHTML = reg.checks.map(ch => { const s = summary(ch); return `<li>${api.fill('checkLine', {date: ch.date, alive: s.alive, dead: s.dead, m: s.measured})}</li>`; }).join('');
 $('#pastWrap').hidden = !reg.checks.length;
}
function treeCo2(t, e) {
 const g = api.parseNum(e.g), h = api.parseNum(e.h);
 if (g == null || Number.isNaN(g) || g <= 0) return null;
 const d = g / Math.PI;
 if (d < 5) return 0;                        // fixed size limit: live units below it count as zero
 const wd = (window.CC.trees.find(x => x.id === t.type) || {}).wd || 0.57;
 const useH = h != null && !Number.isNaN(h) && h > 0 && h <= 90;
 return api.treeCalc(wd, d, useH ? h : null).co2 / 1000;   // t CO2 per tree
}
function summary(c) {
 const N = reg.trees.length; let alive = 0, dead = 0, marked = 0; const vals = [];
 for (const t of reg.trees) { const e = c.entries[t.id]; if (!e || !e.s) continue; marked++; if (e.s === 'alive') { alive++; const v = treeCo2(t, e); if (v != null) vals.push(v); } else dead++; }
 const n = vals.length, mean = n ? vals.reduce((a, b) => a + b, 0) / n : 0;
 const sd = n > 1 ? Math.sqrt(vals.reduce((a, v) => a + (v - mean) ** 2, 0) / (n - 1)) : 0;
 const M = N ? dead / N : 0, stock = N * (1 - M) * mean;
 const half = n > 1 && mean > 0 ? t90(n - 1) * sd / Math.sqrt(n) / mean : Infinity;   // relative 90% half-width of the mean
 const unc = Math.min(1, Math.max(0, half - 0.10));
 return {N, alive, dead, marked, measured: n, mean, M, stock, half, unc, complete: N > 0 && marked === N && n >= 2};
}

/* ---------- step 4: result ---------- */
function renderResult() {
 const tx = api.tx, box = $('#regResult'), done = reg.checks.map(c => ({c, s: summary(c)})).filter(x => x.s.complete);
 const e = eligibility(); const fitNote = e.state === 'no' ? `<p class="warn">${tx('resNotFit')}</p>` : '';
 if (!done.length) { box.dataset.tone = 'none'; box.innerHTML = `<p class="pending">${tx('resNeed')}</p>`; return; }
 const first = done[0], now = done[done.length - 1], mt = kg => api.massText(kg * 1000);
 const row = (label, val, cls = '') => `<li class="${cls}"><span class="chain-label">${label}</span><span class="chain-val">${val}</span></li>`;
 let rows = row(tx('rN'), api.nf(now.s.N, 0)) + row(tx('rM'), `${api.nf(now.s.dead, 0)} (${api.nf(now.s.M * 100, 1)}%)`)
  + row(api.fill('rMean', {n: now.s.measured}), mt(now.s.mean)) + row(tx('rStock'), mt(now.s.stock));
 if (done.length === 1) { box.dataset.tone = 'none'; box.innerHTML = `${fitNote}<ol class="chain reg-chain">${rows}</ol><p class="help">${tx('resFirst')}</p><p class="help">${tx('small5')}</p>`; return; }
 const delta = now.s.stock - first.s.stock;
 rows += row(api.fill('rStart', {date: first.c.date}), mt(first.s.stock)) + row(tx('rDelta'), mt(Math.max(0, delta)));
 let big = 0, msg = '';
 if (delta <= 0) msg = `<p class="warn">${tx('resNoGrowth')}</p>`;
 else if (now.s.half > 1) msg = `<p class="warn">${tx('resWide')}</p>`;
 else {
  const afterUnc = delta * (1 - now.s.unc), buffer = afterUnc * 0.12; big = afterUnc - buffer;
  rows += row(api.fill('rUnc', {u: api.nf(now.s.unc * 100, 1)}), '− ' + mt(delta * now.s.unc)) + row(tx('rBuffer'), '− ' + mt(buffer)) + row(tx('rMax'), mt(big), 'total');
 }
 const yrs = yearsBetween(first.c.date, now.c.date);
 box.dataset.tone = big > 0 ? (e.state === 'no' ? 'warn' : 'ok') : 'warn';
 box.innerHTML = `${fitNote}${big > 0 ? `<p class="big-lead">${tx('bigMax')}</p><p class="big-num">${api.nf(big, big >= 10 ? 1 : 2)} <small>${tx('tco2e')}</small></p>${yrs >= 1 ? `<p class="big-sub">${api.fill('perYearMax', {x: mt(big / yrs), y: api.nf(yrs, 1)})}</p>` : ''}` : ''}${msg}<ol class="chain reg-chain">${rows}</ol><p class="help">${tx('resNote')}</p><p class="help">${tx('small5')}</p>`;
}

function render() {
 if (!api) return;
 const tx = api.tx;
 $('#artDensity').innerHTML = window.CCArt.density(tx);
 $('#artTag').innerHTML = window.CCArt.tag(tx);
 renderElig(); renderRegForm(); renderList(); renderCheck(); renderResult();
 $('#outList').innerHTML = ['out1','out2','out3','out4','out5','out6'].map(k => `<li>${tx(k)}</li>`).join('');
}

/* ---------- events ---------- */
function bind() {
 const tx = api.tx;
 $('#eligQs').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; reg.elig[b.dataset.q] = b.dataset.v; persist(); renderElig(); renderResult(); });
 $('#regTypes').addEventListener('click', e => { const b = e.target.closest('[data-rtype]'); if (!b) return; draft.type = b.dataset.rtype; renderRegForm(); });
 $('#regYear').addEventListener('input', e => { draft.year = e.target.value; });
 $('#gpsBtn').addEventListener('click', () => {
  if (!navigator.geolocation) { gpsState = 'error'; renderRegForm(); return; }
  gpsState = 'wait'; gpsWarn = ''; renderRegForm();
  const dog = setTimeout(() => { if (gpsState === 'wait') { gpsState = 'error'; renderRegForm(); } }, 45000);
  navigator.geolocation.getCurrentPosition(p => {
   clearTimeout(dog);
   draft.pos = {lat: p.coords.latitude, lon: p.coords.longitude, acc: p.coords.accuracy || 0};
   gpsState = ''; gpsWarn = draft.pos.acc > 10 ? api.fill('gpsWeak', {acc: Math.round(draft.pos.acc)}) : ''; renderRegForm();
  }, () => { clearTimeout(dog); gpsState = 'error'; renderRegForm(); }, {enableHighAccuracy: true, timeout: 30000, maximumAge: 0});
 });
 $('#addTree').addEventListener('click', () => {
  const y = api.parseNum(draft.year), thisYear = Number(today().slice(0, 4)), errs = [];
  if (!draft.type) errs.push(tx('regNeedType'));
  if (y == null || Number.isNaN(y) || !Number.isInteger(y) || y < 1950 || y > thisYear) errs.push(tx('regNeedYear'));
   const out = $('#regErrs');
  if (errs.length) { out.innerHTML = errs.map(x => `<li>${x}</li>`).join(''); out.hidden = false; return; }
  out.hidden = true;
  const no = 'T-' + String(reg.next).padStart(3, '0');
  const p = draft.pos, t = {id: 't' + Date.now().toString(36) + reg.next, no, type: draft.type, year: y, lat: p ? p.lat : null, lon: p ? p.lon : null, acc: p ? p.acc : null, added: today()};
  const near = p ? reg.trees.find(o => o.lat !== null && distM(o, t) < Math.max(o.acc || 0, t.acc || 0)) : null;
  reg.trees.push(t); reg.next++;
  if (!persist()) { reg.trees.pop(); reg.next--; return; }
  draft = {type: draft.type, year: draft.year, pos: null}; gpsWarn = '';
  api.toast(p ? api.fill('treeSaved', {no}) + (near ? ' ' + api.fill('tooClose', {a: near.no, b: no}) : '') : api.fill('noGpsSaved', {no}));
  renderRegForm(); renderList(); renderCheck(); renderResult();
 });
 $('#regList').addEventListener('click', e => {
  const b = e.target.closest('[data-deltree]'); if (!b) return;
  const t = reg.trees.find(x => x.id === b.dataset.deltree); if (!t || !confirm(api.fill('confirmDelTree', {no: t.no}))) return;
  reg.trees = reg.trees.filter(x => x !== t); reg.checks.forEach(c => { delete c.entries[t.id]; });
  persist(); renderList(); renderCheck(); renderResult();
 });
 $('#startCheck').addEventListener('click', () => { reg.checks.push({id: 'c' + Date.now().toString(36), date: today(), entries: {}}); persist(); renderCheck(); });
 $('#checkRows').addEventListener('click', e => {
  const b = e.target.closest('[data-status]'); if (!b) return;
  const c = openCheck(), id = b.closest('[data-tree]').dataset.tree; if (!c) return;
  c.entries[id] = Object.assign(c.entries[id] || {}, {s: b.dataset.status}); persist(); renderCheck(); renderResult();
  if (b.dataset.status === 'alive') { const g = document.querySelector(`.check-row[data-tree="${id}"] [data-f="g"]`); if (g && !g.value) g.focus(); }
 });
 $('#checkRows').addEventListener('input', e => {
  const f = e.target.dataset.f; if (!f) return;
  const c = openCheck(), id = e.target.closest('[data-tree]').dataset.tree; if (!c) return;
  c.entries[id] = Object.assign(c.entries[id] || {}, {[f]: e.target.value}); persist(); renderResult();
  const s = summary(c); $('#checkHead').textContent = api.fill('checkOn', {date: c.date, done: s.marked, n: s.N});
 });
 $('#regBackup').addEventListener('click', () => download(`carbon-credit-register-${today()}.json`, JSON.stringify(reg, null, 1), 'application/json'));
 $('#regCsv').addEventListener('click', () => {
  const head = ['tree_no', 'species', 'year_planted', 'latitude', 'longitude', 'gps_accuracy_m'].concat(reg.checks.flatMap(c => [`${c.date}_status`, `${c.date}_girth_cm`, `${c.date}_height_m`]));
  const sci = t => (window.CC.trees.find(x => x.id === t.type) || {}).sci || t.type;
  const q = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
  const lines = reg.trees.map(t => [t.no, sci(t), t.year, t.lat === null ? '' : t.lat.toFixed(6), t.lat === null ? '' : t.lon.toFixed(6), t.lat === null ? '' : Math.round(t.acc || 0)].concat(reg.checks.flatMap(c => { const e = c.entries[t.id] || {}; return [e.s || '', e.s === 'alive' ? (e.g || '') : '', e.s === 'alive' ? (e.h || '') : '']; })).map(q).join(','));
  download(`carbon-credit-register-${today()}.csv`, [head.join(',')].concat(lines).join('\n'), 'text/csv');
 });
 $('#regImport').addEventListener('change', async e => {
  const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
  try { const p = JSON.parse(await f.text()); if (!valid(p)) throw Error('bad'); reg = p; persist(); render(); api.toast(api.fill('restored', {n: reg.trees.length})); }
  catch { api.toast(tx('restoreFail')); }
 });
 $('#regWipe').addEventListener('click', () => { if (!confirm(tx('confirmWipe'))) return; reg = {elig: {}, trees: [], checks: [], next: 1}; persist(); render(); });
}
function download(name, text, type) {
 const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type})); a.download = name; document.body.append(a); a.click(); a.remove();
 setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

window.CCRegister = {
 strings: S,
 init(a) { api = a; bind(); if (loadFailed) setTimeout(() => api.toast(api.tx('regLoadFail')), 400); },
 render,
 get data() { return reg; },
 summary, t90, eligibility
};
Object.assign(window.CC.str, S);
})();
