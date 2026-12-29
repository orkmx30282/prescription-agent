# 引き継ぎ資料(Prescriptions for Peace of Mind・エージェント版)

この文書が引き継ぎの正本です(docs/SUSTAINABILITY.md の手順4)。新しい作業の回は、ここから読み始めます。作業の終わりに、この文書を更新する PR を出します。

最終更新:2026-12-28

## 0. 今の作業状況(2026-12-28 22:15 の時点)
新しい作業の回は、ここを最初に読む。作業が進んだら、この節を書き直す。

### 反映の状態
| 場所 | 版 |
|---|---|
| GitHub の main | #291 まで |
| 公開サイト | #290 まで(12/28 21:22 に反映し、確かめた) |
| まだ公開していないもの | #291(AI の下書き:防げる出来事が A にある時と、1つの関門に脅威が2つある時の聞き返し) |
| 枝 `prescription-as-text`(push 済み、PR なし) | 案C(他のサイトに完成した処方箋を文章で渡す)、「職場のけが」の注記、この資料。main #291 から作った |
| 枝 `find-your-worry`(push 済み、PR なし) | 入口の画面(無料の検索)と有料の案内(案G)。#290 から作ったので、main と合わせる必要がある |
| 大宮さんの PC の C:\work\pa | 枝 `prescription-as-text` の試験用の版(main の版ではない) |
| Devpost | 12/28 22:03 に「At a Glance」の先頭へ「Free to use, with no sign-up …」の2段落を保存した |

**どちらの枝も、マージと公開の承認はまだない。**

### 次の作業(この順)
1. **案C の仕上げ(枝 `prescription-as-text`)。** 橋渡しの4つ目の読み取り `get_prescription`(bridge/bridge-actions.js)が、画面の「Copy as text」と同じ文章(js/prescription-text.js)を返す。
   - 手元の2サイトと本物のブラウザ(AI は台本)では、一字も変わらずに届いた。相手のキーと秘密の情報は、こちらに届かない。
   - 実モデル(`--other-site`)の結果は、下の表のとおり。**最後の回は9件中5件が合格。残りの4件は:**
     - 9-2 個人:空の `[]` を12回送り続け、処方箋を受け取れなかった。**これが一番の問題。** 説明の「id が分からなければ [] を送る」が原因と見られる。案:2回目からは、よくある原因(usualStarts)で組み立てて返す。または get_category を先に読ませ、[] を勧めない。
     - 8-2a 個人、9-2 組織:1行だけ違った。「e.g.」が「e.g.,」に、「Association's」が「Association'」になっただけで、意味は同じ。Devpost に「一字も変わらず届く」とは書かない(道具が返す文章はいつも同じ、とは書ける)。
     - 10-3 個人:「停電で水道が止まった」に A1(停電)と A2(断水)が選ばれた。前からある課題(「4. 未対応の課題」の2)と同じ。
   - 直したら、大宮さんに `--other-site --only "8-2a,9-2,10-3,10-1,5-1,6-1"` をもう一度頼む。相手のサイトの AI が、その先で短くまとめることは止められない。
   - 合格したら、マージ、公開、Devpost の追記(下の文案)をまとめて承認を求める。
2. **KB にない不安の下書き。** #291 の後、描けた4枚では、防げる出来事が A にあるものが4/6から0/4に、1つの関門に脅威が2つが4/6から1/4に減った。ただし u-6(動物園)が3回中2回描けなかった(「職場のけが」に当てはめようとした)。「職場のけが」の注記に動物の1文を足した後(大宮さんが 12/28 に承認)は、3回中2回描け、「職場のけが」は選ばれなくなった。
   - 残る誤り:描けた2枚とも、聞き返しの後も「動物が囲いから出る」が A のまま。囲いで防げるので B が正しい。1枚は、聞き返しで「leaves its primary enclosure」と言い換えただけだった。
   - 3回目は、描く道具を呼ばずに文章で答えた。
3. **入口の画面(枝 `find-your-worry`)。** 公開してよいかは、このサイトを見ていない別の AI が作る「普通の人の不安」60件で決める(大宮さんが他の AI に頼む。まだ届いていない)。検索を変えずに一度だけ測り、選ぶべき不安が候補(最大5つ)に出るのが54件以上なら合格。KB にない不安は分けて数える。届かなければ、検索は入れず、KB の一覧のボタン(#289)だけにする。測る道具は「作業道具」の「検索の点検」にある。
   - 有料の案内と一覧の文は、大宮さんと決めた(12/28 21:27)。その後に承認を得て変えたもの:入力欄の文字「Write your worry here, then press Send.」、送信は「Send (paid)」ボタンだけ(Enter は改行)、オレンジの「PAID」の帯、最初の案内(バイオリンの例)、枠が文に合わせて伸びること、チャット欄を小さく始めること、OpenRouter を一覧で有料と示すこと。
   - main と合わせる時、js/app.js と tests/agentified.test.mjs が衝突する(`prescription-as-text` が、文章化の部品を js/prescription-text.js へ移したため)。
   - 「下書き」の印は残す(大宮さんは見本の説明文だけを不要とした)。印そのものを外すかは、確かめていない。
4. **公開の後に、有料の流れを通しで試す。** 大宮さんのアカウントで、「Connect with OpenRouter」を押し、処方箋が出るまでを一度。**今の公開サイトのボタンは無料のモデル(:free)につながり、混雑で使えない。** 大宮さんは「OpenRouterPaid」という設定で使っているので、公開までは今のボタンを押さないよう伝えてある。有料モデルが書いた文を学習に使うかは、まだ確かめていない。
5. **費用の確認。** サイトと Devpost に「処方箋1つにつき1〜2セント」と書いた。大宮さんに、テストの後の OpenRouter の Activity(https://openrouter.ai/activity)の合計金額と回数を頼んである。
6. **1つの関門に脅威が2つ残る KB の関門**(debt_spiral D1、job_loss D、client_nonpayment E、malware_infection D2、fake_job_scam D2、family_care D など)の一覧と、分ける案。debt_spiral の B の盾は日本の制度だけなので、米国・英国の制度も調べる。
7. **盾のない関門の一覧**(大宮さんに渡した CSV「盾なしの関門一覧」、#282 の版、291行)のうち、「手前の盾だけで支える(【回復】なし)」の32の関門に【回復】を置けるかを見る。CSV はリポジトリにない。
8. **記録の追記(大宮さんの承認がまだ)。** data/TEST_RUNS.csv に 12/27 20:37 と、12/28 の 13:33 から後のすべて(下の表)。docs/EXTERNAL_REVIEWS.md に、12/28 夜の他の AI の点検(英文、有料の手順、キーの案内、一覧の7グループ、Devpost の文)。

### Devpost の追記の文案(案C を公開した後。まだ保存していない)
「Open for others」の2番を、次の文に置き換える(12/28 22:20 に他の AI の点検を受けて直した案)。
> **2. A bridge for other agentic websites.**
> Other agentic websites can use four read-only actions (`list_categories`, `get_category`, `get_axioms` and `get_prescription`) through our bridge. This allows their agents to use the same risk management knowledge without rebuilding it from scratch.
> With `get_prescription`, they can also ask for a finished prescription. They name one of the 133 worry categories and say whether it is for an individual or an organization. Our program builds the prescription from our knowledge base and returns it as text; no AI model writes any of it.
>
> (他のエージェントのサイトは、橋渡しを通して4つの読み取り専用の道具を使えます。同じリスク管理の知識を、一から作り直さずに使えます。`get_prescription` では、完成した処方箋も受け取れます。133の不安の分類の1つと、個人か組織かを伝えると、こちらのプログラムが知識ベースから処方箋を組み立てて文章で返します。その文章を AI モデルが書くことはありません)

- 「reviewed knowledge base」とは書かない(同じ節に、まだ確かめていない項目があると書いてあるため)。
- 「three」の道具の名前が他の節(審査基準、成果など)にもあるので、保存の前に全部さがして4つにそろえる。
- 同じ節の「about 170 entries still have details to confirm」が、今の data/SOURCE_CHECKS.csv の数と合うかを、保存の前に確かめる。
- 実モデルの結果を1文加えて、もう一度見せる。
- 入口の画面を公開したら、「At a Glance」の「Choose your worry」を「不安を書くか、一覧から選ぶ」に直す案を出す。
- 数の書き方:**分類は133(「+」を付けない)、処方箋は400+**(分類・個人か組織か・原因1つごとに数えて406通り)。
- Devpost の編集は Claude in Chrome で https://devpost.com/software/prescriptions-for-peace-of-mind/edit を開き、「About the project」の欄の必要な所だけを変えて「Save」を押す。保存の後、公開ページを読んで確かめる。

### 公式仕様との照合(12/28)
- 仕様:https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md
- 必須の公開ファイル(agent-manifest.json、prescription_map.network.json、links.json)は、公開サイトにあり、別のサイト(example.com)から読めた。
- 公開サイトの橋渡しは3つの読み取り(list_categories、get_category、get_axioms)。example.com から実際に呼べた。公開していない draw_prescription は、断られた。
- このサイトから他のサイトを呼ぶことは、設定で止めている(peer_policy は closed)。
- ChatGPT などの一般の AI から MCP で直接呼ぶことはできない(静的なサイトのため。agent-manifest.json の agent_mcp は available: false)。
- 確かめていないこと:実在する他のサイトから実モデルで呼ぶこと、仕様の6節の点検を全部動かすこと。

### 大宮さんに確かめてもらうこと
- 応募の動画の説明が、大宮さんご自身の声になっているか(大会の要件:応募者本人の説明で、AI で作ったものは不可)。

### 期限
- 応募の締切は日本時間 2027-01-12 01:00。審査は 1/12 03:00〜1/19 10:00。締切の後は、作品ページ、サイト、リポジトリを変えない。審査が終わるまで、サイトを見られるままにする。
- 大宮さんの作業は 1/5 まで。KB の直しは1月4日ごろまでに終え、その後は危険な誤りが見つかった時だけ直す。
- 締切の前の直しを、大会に報告する義務はない。

### OpenRouter と Otari
- Otari は主催側の Mozilla の製品。大会の規則では任意。サイトの既定のルーターは Otari で、利用者は OpenRouter も選べる。実モデルテストは OpenRouter の有料モデル `google/gemma-4-31b-it` で行っている。
- OpenRouter の最低の入金は5ドル(手数料込みで約5.80ドル)。Otari も5ドルから。Otari の既定のモデル(Qwen 3.8 Flash)ではまだテストしていない。
- 使った金額は https://openrouter.ai/activity 、残高は https://openrouter.ai/settings/credits 。

### 作業道具(リポジトリの外)
大宮さんに渡した「引き継ぎ用の作業道具.zip」に入っている。新しいチャットに、この資料と一緒に添付してもらう。なくても作業は続けられる。中の台本は、枝の作業場所が /home/claude/trial にある前提。
- 「試用版を作る」:1つのファイルで動く試用版(検索の画面)を作る。枝 `find-your-worry` を開き、`npm install` の後に `npx esbuild e.js --bundle --format=iife --minify --charset=utf8 --outfile=o.js`、`python3 mk.py`、`python3 t.py`。
- 「他のサイトの試験」:手元の2サイトとブラウザで橋渡しを試す(srv2.py、exp.mjs)。チャット欄を台本の AI で動かす(turn_C.py)。
- 「検索の点検」:60件が届いたら、blind1.json と同じ形に直して `node run.mjs <ファイル>`。blind1・blind2 は、結果を見て検索を直したので、合格の根拠にしない。

### 12/27〜12/28 に済んだこと
- #260〜#263:EDR などの盾の位置と種類を、論文の定義に合わせた。偽通販の2つの盾(カードの限度額・利用通知)を外した。
- #264〜#268:この文書の「関門と最悪の事態の正しい理解」と、盾の一覧。#267 で KB の公理にも、最後の関門と最悪の事態の盾の置き方を入れた。
- #269:ページの「(final threat)」を「(last gate)」に変えた。
- #270、#271、#273〜#276:1つの関門に2つの脅威があったものを、すべて分けた。
- #277:額を抑えるだけの盾(限度額・通知)を、下の規則で見直した。
- #278:KB にない不安の下書き8件を data/CANDIDATE_WORRIES.csv に記録した。
- #279、#280:関門が1つずれていた盾を移した(鳥インフルエンザ、フィッシング、海外の危機、デジタル遺品など)。
- #281:偽の請求の D2(組織)に、事業者の信用情報への不正警告(米国)を足した。最初の点検は SOURCE_CHECKS.csv の863番の書き漏れで不合格になり、直してからマージした。
- #282:盾のなかった関門に9つの盾を足した。
- #283、#284:KB にない不安の下書きの盾の位置(下に説明)。
- #287、#288:盾の置き方の聞き返し(予備の装置、被害を小さくするだけの盾)。
- #289:キーなしで処方箋を描くボタンと、KB の一覧の盾の位置。
- #290:「災害・供給停止」の注記(自分で壊れる設備には使わない)と、断る時の例文。
- #291:A に防げる出来事がある時と、1つの関門に脅威が2つある時の聞き返し。

### 実モデルテストの結果(12/28)
| 時刻 | 版 | 件数 | 結果 |
|---|---|---|---|
| 13:33 | #270 | 16 | 15件が合格。u-4 は処方箋を描かず文章で答えた |
| 16:41 | #270(古い zip) | 17 | 17件が合格。古い版だったので、直した所の確認には使わない |
| 17:03 | #280 | 23 | 23件が合格。分けた関門と移した盾が、案のとおりに出た。u-4 も描けた |
| 17:30 | #283 | 13 | 12件が合格。KB にある5件は案のとおり。KB にない8件のうち、盾の位置の誤りは2件(u-3、4-3)。u-6 は同じ最悪の事態が2つ出て不合格 |
| 19:16 | #284 | 3 | 3件が合格。盾の位置を読むと、直ったのは u-6 だけ。u-3 の予備ヒーターは「温めなくなる」の関門のまま。4-3 は「折れる」は B になったが、「機械的に故障する」が A に残り、被害を小さくするだけの盾が1つあった |
| 19:28 | #287 | 5 | 5件が合格。u-3・u-9・u-10 の盾の位置は正しい。4-3 は聞き返しが正しい盾(立入制限区域)を消した(#288 で直した)。4-3 の「折れる」と u-6 の「逃げ出す」が、また A に戻った |
| 20:07 | #289 | 2 | 2件とも不合格。4-3 は「災害・供給停止」の処方箋が出た。u-6 は「襲う、またはけがをさせる」を3回送り、描けなかった(どちらも #290 で直した) |
| 21:11〜21:13 | #290 | 2件を3回 | 6回のうち5回が合格。4-3 は3回とも下書きになり、立入制限区域も残った。u-6 も3回とも描けた。処方箋を読むと、防げる出来事が A にあるものが4回、1つの関門に脅威が2つあるものが4回。完全に正しいものはなかった |
| 21:57〜21:58 | 案C の最初の版(#291 を含む) | 2件を3回 | 4-3 は3回とも合格。u-6 は1回だけ合格(2回は「職場のけが」に ["all"] を送り続けて描けなかった)。描けた4枚のうち、羽根の破損などが A にあるものは0枚、1つの関門に脅威が2つあるものは1枚 |
| 21:59 | 案C の最初の版 | 他のサイトの形 5 | 0件。分類は5件とも正しく、処方箋も受け取ったが、3〜5行に縮めた |
| 22:03 | 案C の2つ目の版 | 他のサイトの形 5 | 3件が合格。5件とも全文が一字も変わらず届いた。10-3 の2件は ["all"] を送り、余分な原因が入った |
| 22:05〜22:06 | 案C の3つ目の版(動物の注記を含む) | u-6 を3回 | 2回が合格。2枚とも「囲いから出る」が A。3回目は描かずに文章で答えた |
| 22:07〜22:08 | 案C の3つ目の版 | 他のサイトの形 9 | 5件が合格。上の「次の作業」の1に、残りの4件の理由 |

- 合格は、分類が合い、形が整っているという意味。盾の位置は、処方箋を1つずつ読んで確かめる。
- 時間の目安:KB にある不安は1件3〜4秒、KB にない不安は10〜46秒。

### KB にない不安の下書きの盾の位置(#283、#284、#287)
- 【抑止】は、AI が置いた関門の盾として扱う(B 以降)。【防備】が先の関門を指している時や、関門を書いていない時は、どちらの脅威を防ぐのかを AI に一度だけ聞く。【検知】【回復】は変えない。種類が書かれていない盾は、文から読み取った種類で扱う。
- A は外から来る原因そのもの。装置・設定・契約で防げる出来事は B にする、という文を公理、点検役の AI への指示、差し戻しの文に入れた。#284 で、予備の装置の置き方の1文を足した。
- 同じ言葉に縮まった最悪の事態は、1つにまとめる(盾は合わせる)。
- #287:予備の装置が「元の装置が止まる」の関門にある時と、説明が「被害を小さくする」だけの盾がある時も、同じ聞き返しに入れた(聞き返しは1つの下書きに1回だけ)。横に並ぶ関門(C1 と C2)では、同じ盾を両方に残す。
- 残る弱点:AI が【抑止】を1つ手前の関門に置き、正しい関門を指していた時は、手前の関門に出る。記録した下書きには、この例はなかった。出た時は、【抑止】も聞き返す案を出す。
- prescription_map.hocon を変えた時は、prescription_map.network.json の同じ文も直す(#283、#284 は手で合わせた)。

### KB の一覧の盾の位置(#289)
- 「Browse the knowledge base」は、盾を1つ手前の関門に並べていた(133分類のうち122で A に盾が出ていた)。処方箋と同じ関門に並べるように直した。データの記録の場所は変えていない。

### 関門を分ける時
threat_chain、gates_without_shields、words_by_audience、final_gates、max_depth、worst_case_shields の「(via Gate X)」、note、entry_routes を合わせて直し、処方箋を組み立てて並びと盾を読んで確かめる。関門の段(A、B、C…)は飛ばしてつなげない。1つの処方箋の中で、2つの関門に同じ言葉は使えない。

### 額を抑えるだけの盾(12/28 に決めたこと、#277)
次の関門の脅威が「お金を失う」なら、限度額や支払いの通知は防げないので盾にしない。「破産」「貯蓄を失う」「残高を空にされる」「お金が戻らない」なら、防げるので盾にする。大きな送金そのものを止める限度額も盾にする。

### 別の PC で再開する手順
作業に必要なファイルは、すべて GitHub の `orkmx30282/prescription-agent` にある。元の PC のファイルがなくても再開できる。
1. 新しい PC に、Chrome、Claude のデスクトップアプリ、Chrome の Claude 拡張機能、Node.js(22)を入れる。
2. Claude に、いつもと同じアカウントでサインインする。前のチャットも、そのまま開ける。
3. 前のチャットを続けるか、新しいチャットにこの資料(HANDOVER.md)と「引き継ぎ用の作業道具.zip」を添付して「続きから始めてください」と書く。資料が手元になければ「GitHub の orkmx30282/prescription-agent の docs/HANDOVER.md を読んで」と書く(枝 `prescription-as-text` をマージするまでは、その枝の資料が新しい)。
4. Claude が GitHub の書き込みの許可(add_repo)を求めたら、許可する。
5. 公開サイトへの反映の時は、Chrome で Netlify に「Continue with Google」でサインインする。
6. 実モデルテストの時は、Claude が zip を作り直して渡す。「2. 作業の決まり」の手順で `C:\work\pa` に展開する。フォルダがなければ、展開の時に作られる。OpenRouter のキーが手元になければ、OpenRouter のサイトで新しく作る。
- 元の PC にしかないもの:実モデルテストの結果(`C:\work\pa\tools\out`)。なくても再開できる。
- キー、パスワード、2段階認証の復旧コードは、この文書にもチャットにも書かない。大宮さんが PC の外で保管する。

## 1. 基本情報
- リポジトリ:`orkmx30282/prescription-agent`(main は GitHub で確認する)
- サイト:https://prescriptions-peace-of-mind.netlify.app(main からの zip を、大宮さんの承認の後に Claude が Chrome で反映する。Netlify のサインインは大宮さんが行う。今の版は、公開サイトのファイルを main と比べて確かめる。手順は「7. 公開の手順」)
- Devpost:https://devpost.com/software/prescriptions-for-peace-of-mind(アプリ版ページ …-gjldcf は触らない)
- KB:133分類、処方箋 406通り(原因1つごと)、テスト事例 416件。台本テスト(実モデルなし)は main で190件、枝 `prescription-as-text` で191件(12/28 の時点)。

### AI の提供元を試した記録(公開サイトの有料の欄。試すたびに1行足す)
| 日 | 提供元とモデル | 結果 |
|---|---|---|
| 12/1 | OpenRouter の無料 `google/gemma-4-31b-it:free` | 混雑(429)で止まることが多い |
| 12/1 | OpenRouter の有料 `google/gemma-4-31b-it` | 最後まで描けた。以後のテストの標準 |
| 12/1 | Google AI Studio の無料枠 `models/gemini-3.8-flash` | 混雑(503) |
| 12/1 | 同 `models/gemini-2.5-flash` | 新しい利用者には提供していない(404) |
| 12/1 | 同 `models/gemini-3.5-flash-lite` | 設定したが、結果を確かめないまま有料の Gemma に決めた |
| 12/29 | 同 `models/gemini-3.8-flash`、`models/gemma-4-31b-it` | 混雑(503) |
| 12/29 | 同 `models/gemini-3.5-flash-lite` | **すぐ描けた**(電話の詐欺。中身は知識ベースと一致)。一覧にない不安は、まだ試していない |

- Groq の無料枠は1分に約8,000トークンで、不安の一覧(約15,000トークン)を読めないので使えない見込み。
- Google の新しいキー(`AQ.` で始まる)は、サイトが見分けられず Otari に送ってしまう。Provider URL に `https://generativelanguage.googleapis.com/v1beta/openai` を手で入れる。
- 12/16 から、一覧にある不安では AI は選ぶだけになった。それより前の「軽いモデルは使えない」という結論は、そのまま信じずに試し直す。

## 2. 作業の決まり(継続)
- **役割(12/20 に決定):** 大宮さんは実地テスト(公開サイトでの実際の事例と、手元での実モデルテスト)と、他の AI への品質チェックの依頼を行い、その結果を Claude に渡す。Claude は結果を「すでにある/採らない/提案する」に仕分け、提案はまとめて1回で確認を取る。仕分けの記録は docs/EXTERNAL_REVIEWS.md に残す(詳しくは docs/SUSTAINABILITY.md)。
- 回答は日本語で書く。
- PR は、大宮さんの承認を得た後に Claude が作る。マージは、大宮さんの承認があり、自動点検に合格した後に、Claude が行う。規則で決まる変更も同じ。本番 zip `prescriptions-peace-of-mind-site.zip` は main から `git archive` で作る。Netlify へは、大宮さんの承認の後に、Claude が Chrome で「7. 公開の手順」のとおりに反映し、公開サイトのファイルを読んで確かめる。
- **実モデルテストの方法と結果の置き場所は変えない。**
  1. 最新の zip を「ダウンロード」フォルダに保存する。
  2. PowerShell でキーを設定する:`$env:OPENROUTER_API_KEY = Read-Host "OpenRouter key"`
  3. 展開して実行する:`Expand-Archive -Force "$env:USERPROFILE\Downloads\prescriptions-peace-of-mind-site.zip" C:\work\pa; cd C:\work\pa; node tools/run_kb_tests.mjs --only <ids>`
  4. 結果は `C:\work\pa\tools\out` の kb_test_results.md、kb_test_details.txt、kb_test_prescriptions.txt に出る。
  - 一時フォルダやコミット番号でダウンロードする形は使わない。
  - **注意(12/20 に発生):** 同じ名前の zip がすでにあると、ブラウザが「…site (1).zip」で保存し、古い zip が展開される。展開の前に、次の1行でいちばん新しい zip を決まった名前に置き換え、版を確かめる(最後に True と出れば新しい版。確認する文字列は、その回の変更に合わせて変える):
    `$z = Get-ChildItem "$env:USERPROFILE\Downloads\prescriptions-peace-of-mind-site*.zip" | Sort-Object LastWriteTime | Select-Object -Last 1; if ($z.Name -ne "prescriptions-peace-of-mind-site.zip") { Move-Item -Force $z.FullName "$env:USERPROFILE\Downloads\prescriptions-peace-of-mind-site.zip" }; Expand-Archive -Force "$env:USERPROFILE\Downloads\prescriptions-peace-of-mind-site.zip" C:\work\pa; Select-String -Path C:\work\pa\js\app.js -Pattern "came again" -Quiet`
  - 確かめる文字列とファイルは、その回の変更に合わせる。例:#199 なら `C:\work\pa\prescription_map.network.json` で `"can_change_on_the_page"`、#198 なら `C:\work\pa\js\kb-data.js` で `"consumer hotline 188"`。
  - 公開サイトに入ったかは、Claude が内蔵ブラウザでサイトの js/kb-data.js などを読んで確かめられる。
- 台本テストの合格数を、盾の位置や中身が正しい根拠として示さない。実モデルの合格も分類が合っているというだけ。
- 盾の位置は定義の言葉だけで説明する:「関門は脅威。盾はその脅威の発現を防ぐ策なので、当該関門に書く」。
- **関門と最悪の事態の正しい理解(2026-12-27 に大宮さんが確認):**
  1. 関門は脅威、盾はその脅威の発現を防ぐ策なので、盾は当該関門のところに書く。
  2. **最後の関門も関門である。** 盾を置けるし、置くべき場所である。
  3. 盾が効かず最後の関門が突破されると、最悪の事態に陥る。最悪の事態も関門であり、盾（【回復】）を置ける。両方とも関門なので、最後の関門と最悪の事態は厳密には区分できず、処方箋では同じ言葉で書く。
  4. 【回復】は、起きた被害を元の状態に戻す策である。戻すことで後の関門の脅威の発現を防げるものは、その関門のところに書く（例：バックアップから戻し、PCが使えなくなるのを防ぐ）。最後の関門が突破された後、元に戻すことで最悪の事態への連鎖を断ち切るものは、最悪の事態のところに書く（例：返金、補償）。
- **画面を変えて公開する時の決まり(2026-12-29。承認済みの入口の画面を外し、無料の使い方が見つからないサイトを公開した誤りから):**
  1. 大宮さんと決めた画面(試用版など)が正本。公開の前に試用版を開き、本番の画面と上から順に見比べる。違いは、小さくてもすべて表で見せる。
  2. 承認済みのものの一部だけを公開する時は、「入れないもの」と「そのために訪れた人ができなくなること」を先に書いて、承認を求める。
  3. 承認を求める時は、変えた欄だけでなく、ページ全体を上から写した画面を、今と直した後の両方で見せる。
  4. 初めて来た人のつもりで、ページの一番上から始めて、無料の処方箋まで行けるかを確かめる。「動く」だけでは確かめたことにしない。
  5. 誤りを指摘された時は、新しい案を作る前に、承認済みの版に戻せないかを先に見る。
- **大宮さんに操作やテストを頼む前に(2026-12-29):** 前に同じことを試していないかを、この資料と過去のチャットで調べる。試して途中で終わったものと、だめだったものも、理由と一緒にこの資料に残す。「できない」「有料しかない」と答える前に、設定欄にあるほかの選択肢も確かめる。
- 盾の規則:
  1. 働いたときに、その関門の脅威を断つかで判断する。
  2. 失敗例を並べない。新しい限界は書かない(既存の限界は残す)。
  3. 働いても脅威が起こり得るものは盾ではない。その場合、関門は空欄にする。
  - 盾は一度の設定の後、人の注意なしに働くもの。通知型の盾には「最終判断は受け取った人」と書く。本物の盾がなければ関門は空欄にする。
- 数字は生成されたファイルから取る。誇張しない。**API キーはチャットに貼らない。** 公開する操作(YouTube、Devpost の保存)は、下書きを見せて承認を得てから行う。
- 言葉の使い方:日本語の説明は、人の判断に頼るように聞こえる書き方を避ける(例:「ブラウザが自動で拒否する」と書く)。
- **進め方(12/21 に決定。12/20 の「事後の報告」を置き換え):**
  - いかなる変更も、反映・公開の前に大宮さんの承認を得る。KB・サイト・リポジトリ・Devpost のすべて。規則で決まる変更も同じ。
  - Claude は、調査・修正案の作成・点検まで行ってよい。今の文と直した文を並べて見せる。
  - 承認済みの文章を勝手に変えない。提案は文章とは別に示す。
  - Devpost への保存は、その都度、承認を得て行う(12/26 に決定。12/21 の「まとめて1回」を置き換え)。リポジトリへの反映は、まとめて行う。

## 3. 直近の作業(12/20〜12/21)
### マージした PR
- #189 2回目の `["all"]`:1回目は一覧を返す(従来どおり)。2回目は一覧なしで「言葉にある原因の id だけを送る」よう差し戻す。3回目は通常の始点(default_starts)で描き、恐れる被害の点検は行う。
- #190 KB:
  - business_disaster:重複していた盾「For a key part or supplier, a long-term supply agreement…」を外した(「Long-term supply agreements…」を残す)。Structure checks は 39 → 38(外した盾の警告が消えた分)。
  - business_disaster:「いま起きている場合」を始点ごとに書き分けた(新しい項目 `structure.if_happening_now_by_entry`。rules.js の ifHappeningNow が読む)。A1 揺れ、A2 洪水・高潮・竜巻(竜巻は最下階の窓のない部屋へ)、A6 津波、A7 土砂の兆し。A3/A4/A5/A8 は出さない(従来どおり)。新しい4つの文は SOURCE_CHECKS の対象外で、出典は未確認。
  - storm_wind の「直面する状況」を「A major storm brings damaging wind to the area」に、storm_flood を「The river rises or heavy rain overwhelms drains near the home」に直した(関門 A の言葉に合わせた)。
- #191 docs/SUSTAINABILITY.md(人の手が止まっても保つための計画)を追加した。
- #192 その計画のうち、実施した3つ:PR ごとの自動点検(.github/workflows/checks.yml)、KB の点検日が見直しの周期を過ぎたときの注意(処方箋の「Knowledge base checked」の横に出る)、この引き継ぎ資料をリポジトリに置くこと。
- #193 product_recall(Gemini のレビューから):個人向けの「いま起きている場合」(使用中止・電源を抜く・燃えるものから離す・メーカーに連絡)と、関門 C1 にアーク故障保護(AFCI/AFDD、home_fire と同じ文)。
- #194 subscription_trap(Gemini のレビューと、大宮さんの「最悪の状況は何か」という問いから):最終の関門 D「charges pile up until savings are drained or the card bill cannot be paid: personal bankruptcy」を加えた。C は最終でなくなった。利用上限の引き下げとカードの即時通知は D の盾。日本の特定商取引法の取消権(第15条の4)を最悪の場合に追加。個人向けの「いま起きている場合」を追加。注記の出典確認は「correct」のまま残した(変えたのは連鎖の文だけ)。
- #195 docs:確認を「事前」から「事後の報告」へ(作業の決まりに記載)。この事後報告の方針は、2026年12月21日に廃止した。以後は、すべての変更について、反映・公開の前に作者の承認を得る。
- #196 実地テスト(顔用クリームで湿疹、解約料に納得できない)が医療として断られた件:エージェントの指示に「契約・支払い・販売者の悩みは、症状の語を含んでも医療ではない。その悩みを描き(解約料なら subscription_trap)、症状は医師に相談するよう1行添える」を追加。テスト事例 teiki-rash-ja / teiki-rash-en。
- #197 docs:この引き継ぎ資料に Devpost の更新を記録。
- #198 subscription_trap の「いま起きている場合」に、電話とメールの記録を(返答がないものも)残すことと、日本の消費者ホットライン188を追加。実地テスト2件(白髪染めシャンプー、ダイエットサプリ)をテスト事例 teiki-shampoo-ja / teiki-supplement-ja に。
- #199 始点が1つで選べない分類(subscription_trap など)でも、返答が「開始地点はページで変えられます」と言っていた件:描画の結果に `can_change_on_the_page`(選べる始点が2つ以上なら "the starting points"、次に近い不安があれば "the worry")を付け、指示を「この項目があるときだけ、それを変えられると言う」に変えた。
- #200 docs/EXTERNAL_REVIEWS.md に Gemini のレビュー(ドミノの段落)を記録。
- #202 サイトの紹介文に、脅威のドミノと STOP ルールの説明を1段落加えた(12/21、文章は大宮さんが承認)。それまでは「the STOP Rule」という名前だけで説明がなかった。
- STOP ルールの範囲(12/21、大宮さん):STOP ルールはドミノの最初の方に置かれ、1枚とは限らない。例:地震では「1. 地震発生、2. 強い揺れ」が自己で制御できない STOP ルールで、「3. 自宅が揺れる、4. 家具が倒れる」以降が自己で制御できる脅威。
- #204 地震の4分類(揺れ・倒壊・火災・巨大地震)の先頭に、制御できない関門(地面が強く揺れる、津波が海岸に届く)を置き、今の関門を1段後ろへ送った(12/21、大宮さんが承認)。盾は防ぐ脅威の関門に移した(耐震補強は「建物が壊れる」、家具の固定は「家具が倒れる」)。earthquake_fire の STOP ルールは「地震の揺れ」に直した。Structure checks は 38 → 35(earthquake_shaking の重複3件を1つにした分)。始点の選択は、earthquake_shaking と earthquake_fire ではなくなり、mega_earthquake は揺れと津波の2つになった。実地テストはまだ。
- 方針の決定:storm_flood の最悪の場合 E(盾なしで見出しだけ出る)はそのまま。storm_wind と home_lifeline_outage の重なりは両方正解のまま。

### 12/22 に決めたこと
- 盾の実装手段は「technical, physical, or institutional」に統一する。機能の4分類(Deterrence / Defense / Detection / Recovery)とは別の分け方。
- 最悪の場合に置く Recovery の盾は、脅威を防ぐものではなく、起きた後に立て直すもの。別に載せる。
- 大きなモデルとの比較の記録はないので、比較したように読める書き方はしない。
- 綴りは MIT license、behavior、toward。
- 処方箋の作成時間は、12/16 の作り替えで平均約39秒から通常3〜7秒になった(登録済みの不安だけ)。
- 実モデルテストの記録を data/TEST_RUNS.csv に置いた。テストのたびに1行足す。12/22 の時点で、実モデルの実行は37回、判定対象は1,552件。別にモデルを使わない再実行(replay)が1回あり、37回には含めない。判定対象外(not_judged)の62件は合格率の分母に含めない。
- テストの結果ファイル(C:\work の pa\tools\out、kb-run6〜17、pa-test-*)は消さない。

### 実モデルテスト(gemma-4-31b-it、12/20 16:07、新しい版で実行)
- 対象 35件(下記の --only)。結果は 33/35。
- #190 の反映は処方箋の本文で確認済み(重複の盾なし、始点ごとの「いま起きている場合」、新しい「直面する状況」)。
- #189:1-7 個人と vcdb-defacement は、Gemma が `["all"]` を3回送り、3回目で全部の始点で描かれた(この2分類には default_starts がないため)。差し戻しの文では選び直さなかった。sns-vanish-1 は1回目の差し戻しの後に A2 を選び直した。
- 再テスト用の --only:
  `1-1,1-2,1-3,1-4,1-7,10-1,10-3,10-4,panama-drought,red-sea,change-hc,blackout,kojima-toyota,nagoya-port,yamato-outage,kyushu-rain,us-hurricane-flood,us-tornado,us-tornado-factory,us-key-bridge,vf-dealer,noaa-hail,geo-sanctions,geo-export-control,vcdb-defacement,flood-home-ruined-1,wind-power-cut-1,sns-vanish-1`

### 実地テスト(12/20、公開サイト)
- 顔用クリームで湿疹+解約料:医療として断られた → #196 で修正。
- 白髪染めシャンプー(お試しが定期購入、解約で違約金)と、ダイエットサプリ(初回500円、解約の電話がつながらずメールにも返答なし):どちらも subscription_trap に正しく振り分けられた → #198 で「いま起きている場合」を補強。
- 返答が、選べる始点がないのに「開始地点を変更できます」と言った → #199 で修正。

### 12/23〜12/26 に決めたこと
- KB の直しは1月4日ごろまでに終える。その後は、危険な誤りが見つかった時だけ直す。
- 毎月1日の自動の点検は止めている。2月から、作業の回で月に4分類を点検する予定。
- 点検の期限をすべて365日にする案は、1月の後半に決める。それまでは90日/365日のまま。
- 毎回の操作が要る盾(ハンドルロック、電波を遮るケース、銀行アプリの通話確認など)は残す。いじめの「重大事態」の申立ては足さない。学校への書面の申立てと、教育当局への申立ての2つは残す。
- 動画は 12/26 に差し替えた。URL は docs/WHERE_THINGS_ARE.md にある。

## 4. 未対応の課題(12/20 は直さず、記録だけ残すと決めた)
1. **vcdb-defacement の始点の入れすぎ**:#189 の後も A1+A2+A3 になる。案は (1) website_compromise の default_starts を A1 にする、(2) 2回目の差し戻しの文を変える、(3) このまま(ページで外せる)。12/20 は (3)。
2. **10-3 個人**:「停電で水道が止まった」に A1+A2 が選ばれる。正しくは A2 だけ(A2 の文に「ポンプ場の停電」がある)。次に実モデルのテストをした時に、再び出るかを見て決める。
3. **change-hc**:請求代行会社のランサムウェア停止が payment_outage になる(期待は it_vendor_risk か business_disaster)。比較の段階で it_vendor_risk も候補に入っている。次に実モデルのテストをした時に、再び出るかを見て決める。
4. **storm_flood の関門 A の言葉**:川と排水だけで、高潮(us-hurricane-flood)と土砂(関門 B にはある)を含まない。根本原因より狭い。関門の言葉の変更なので大宮さんが決める。
5. business_disaster の新しい「いま起きている場合」の4つの文の出典確認。
6. **道路や海辺にいる人を襲う嵐**(NOAA の2回目の標本で KB に当てはまらなかった7件:車への倒木・電線4件、強風でのトラック横転2件、離岸流1件)。KB を広げる候補。新しい連鎖を作ることになるので、連鎖の形は大宮さんが決める。
7. **最初の関門が「制御できない」と表示される件**:12/22 に17分類を見直し、15分類を直して済んだ(data/KB_CHANGELOG.md の 2026-12-22「first gates」)。

## 5. 残りの作業
- 未登録の下書きの構造の質(風力発電の NDT の位置)。
- 出典の原文をまだ確かめていない行(どの行かは data/SOURCE_CHECKS.csv にある)。
- it_vendor_risk の D2 が業者でない利用者にも出る件(低優先)。
- リモートブランチ try-broken-and-log を消す(403 で消せなかったので、大宮さんに頼む)。

## 6. 技術メモ
- PR ごとに GitHub Actions(checks)が、KB の構築と点検、生成ファイルが最新かどうか、台本テストを確かめる。落ちた PR はマージしない。
- KB の古さの判定(90日/365日、法令・制度・製品の語)は js/rules.js の PrescriptionRules.reviewState が正本。tools/check_kb.mjs もこれを使う。
- KB を変えた後の手順:
  1. `node tools/build_kb.mjs`
  2. `node tools/check_kb.mjs`(Structure checks は 12/26 の時点で 46。減った・増えた場合は理由を確かめる)
  3. `git checkout -- data/kb_review.md`
  4. `node tools/list_source_checks.mjs`
  5. `node tools/list_shield_placement.mjs`
  6. `node tools/coverage_summary.mjs`
  7. `node --test tests/*.test.mjs`
  8. `data/KB_CHANGELOG.md` に記録する。
- JSON の書き方:`json.dumps(..., ensure_ascii=False, indent=1)`。knowledge_base_en.json は末尾改行なし、kb_test_cases.json は末尾改行あり。
- threat_chain は隣り合う段だけをつなぐ。段を飛ばすときは兄弟の関門を足す(例:C→C1 に改名して C2 を加える)。改名したら、ラベルと盾の文の「Gate X」も直す。
- 盾は、文中の「breaks the chain to Gate X」の関門 X に表示される。最悪の場合の盾は「(via Gate X) …」と書く。
- 注記の文を変えると、SOURCE_CHECKS.csv のその行が「needs recheck」になる。構造だけの注記なら、result を「no product, law or figure」に、checked_on をその日付に、note を「Structure rules only: …」に戻す。
- 関門の盾を全部外しても、key_shields のその関門の見出し(空の配列)は残す。消すと関門の言葉がなくなり、地図が描けなくなる。
- 同じファイルを変える PR が2つあるとき:先の PR をマージした後、後の PR は main から作り直して、編集スクリプトを当て直す(rebase は生成ファイルが衝突する)。
- PR の作成とマージには gh REST API を使う。push は `git -c push.negotiate=true push`。
- テスト事例の entries:始点が2つ以上ある分類には必須。「?」は、あってもなくてもよい始点。
- 「all」の回数は app.js の `askedAll`(分類ごとに数える)。描画(draw)で 0 に戻る。
- 「いま起きている場合」は、`if_happening_now_by_entry` があれば描いた始点の文をつなげて出し、なければ `if_happening_now` を使う(`if_happening_now_for` の絞り込みは先に働く)。どの始点にも共通の文は `if_happening_now_end` に書く(最後に1回だけ出る。12/29)。
- 画面(12/29):どのアドレスで開いても左端のタブから始まる。Without AI はボタンを押すと一番近い処方箋をすぐ描き(候補の一覧は出さない)、ほかの候補は処方箋の一番上の「Not your worry?」から開く。始点の選択欄は処方箋の下。

## 7. 公開の手順(GitHub と Netlify。2026-12-26 から)

**分担**:大宮さんは承認とサインインだけ。PR、マージ、zip、サイトへの反映、反映の確認は、すべて Claude が行う。

### 1. 承認
1. Claude は main の写し(別の worktree)で案を試し、今の文と案と日本語の意味を並べて見せる。
2. 承認の質問は返事の最後に1つだけ置く。承認と数えるのは「OK」「はい」だけ。
3. サイトへの反映も、承認の質問に含める。

### 2. GitHub
1. 新しいチャットでは、最初に add_repo(owner `orkmx30282`、repo `prescription-agent`、access `push`)で書き込みの許可を得る。許可の前は、gh の API が 403 になる。
2. `git fetch` の後、`git checkout -B <名前> origin/main` で枝を作り、編集スクリプトを当てる。
3. `build_kb`・`list_source_checks`・`list_shield_placement` の `--check` と、`node --test tests/*.test.mjs` を実行する。data/KB_CHANGELOG.md に記録を足す。
4. commit(作者は Claude <noreply@anthropic.com>)→ push → `gh api` で PR を作る → checks の合格を待つ → squash でマージする。
5. `git archive --format=zip -o prescriptions-peace-of-mind-site.zip origin/main` で zip を作る。

### 3. Netlify(Claude in Chrome で行う)
1. 新しいタブで https://app.netlify.com/projects/prescriptions-peace-of-mind/deploys を開く。
2. ログインの画面が出たら、大宮さんに「Continue with Google」でのサインインを頼む。Claude は提供元のボタンを押さず、パスワードも入れない。サインインできたかは Claude が画面を見て確かめる。
3. ファイルの入力欄「Choose files for a new version」に file_upload で zip を入れる(find で探す。ボタンは押さない)。
4. 確認の画面で、zip の名前と「ウェブサイトが見つかりました」を確かめ、「新バージョンを公開」を押す。
5. 「Published just now」と出るのを確かめ、タブを閉じる。
- **使わないもの**:左の入力欄(Claude Code の agent run。AI がサイトを書き換え、クレジットを使う)と、チーム画面の「Drop files to deploy」(新しいサイトができる)。
- **クレジット**:1回の反映で約15。直しはまとめて反映する。命に関わる誤りは、すぐに承認を求める。
- **戻す時**:Netlify の Activity の画面から、前の版に戻せる。戻す前に大宮さんの承認を得る。

### 4. 反映の確認
1. 内蔵ブラウザで公開サイトを開き、js/kb-data.js、js/app.js、js/rules.js、data/、docs/ など約27ファイルを `cache: "no-store"` で読み、SHA-256 を main と比べる。
2. index.html と bridge/action-bridge.html は、Netlify が hud の1行を足すので値が合わない。その行を除いて比べる。
3. 変えた所を1つ、公開サイトの部品で実際に描いて確かめる。

### 5. サイトの反映が要らない時
文書と記録(docs/、README、data/TEST_RUNS.csv)だけの変更は、次の反映にまとめる。

### 6. 実モデルテストが要る時
案内役への指示、差し戻しの文、分類の定義・注記・検索の言葉を変えた時は、マージの後、サイトに反映する前に、関係する不安だけを大宮さんがテストする。結果は、Claude が `C:\work\pa\tools\out` を読んで、終わったかどうかも含めて確かめる。「終わりました」の連絡は求めない。
