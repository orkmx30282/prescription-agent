# 引き継ぎ資料(Prescriptions for Peace of Mind・エージェント版)

この文書が引き継ぎの正本です(docs/SUSTAINABILITY.md の手順4)。新しい作業の回は、ここから読み始めます。作業の終わりに、この文書を更新する PR を出します。

最終更新:2026-12-22

## 1. 基本情報
- リポジトリ:`orkmx30282/prescription-agent`(main は GitHub で確認する)
- サイト:https://prescriptions-peace-of-mind.netlify.app(main からの zip を大宮さんが手で反映する。12/22 に公開サイトのファイルを読んで確かめたところ、#203(64e6d62)の版。#204 の地震の修正(ea546b1)はまだ入っていない)
- Devpost:https://devpost.com/software/prescriptions-for-peace-of-mind(アプリ版ページ …-gjldcf は触らない)
- 締切:日本時間 2027-01-12 01:00。KB の凍結は 1月5日ごろ。
- KB:104分類、テスト事例 361件。台本テスト(実モデルなし)173/173。

## 2. 作業の決まり(継続)
- **役割(12/20 に決定):** 大宮さんは実地テスト(公開サイトでの実際の事例と、手元での実モデルテスト)と、他の AI への品質チェックの依頼を行い、その結果を Claude に渡す。Claude は結果を「すでにある/採らない/提案する」に仕分け、提案はまとめて1回で確認を取る。仕分けの記録は docs/EXTERNAL_REVIEWS.md に残す(詳しくは docs/SUSTAINABILITY.md)。
- 回答は日本語で書く。
- マージは、大宮さんの承認を得て、自動点検に合格した後に Claude が行う。規則で決まる変更も同じ。本番 zip `prescriptions-peace-of-mind-site.zip` は main から `git archive` で作る。Netlify へは大宮さんが Deploys の「Drop files to deploy」で上げる。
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
  - Devpost への保存とリポジトリへの反映は、まとめて1回で行う。

## 3. 直近の作業(12/20〜12/21)
### マージした PR
- #189 2回目の `["all"]`:1回目は一覧を返す(従来どおり)。2回目は一覧なしで「言葉にある原因の id だけを送る」よう差し戻す。3回目は通常の始点(default_starts)で描き、恐れる被害の点検は行う。
- #190 KB:
  - business_disaster:重複していた盾「For a key part or supplier, a long-term supply agreement…」を外した(「Long-term supply agreements…」を残す)。Structure checks は 39 → 38(外した盾の警告が消えた分)。
  - business_disaster:「いま起きている場合」を始点ごとに書き分けた(新しい項目 `structure.if_happening_now_by_entry`。rules.js の ifHappeningNow が読む)。A1 揺れ、A2 洪水・高潮・竜巻(竜巻は最下階の窓のない部屋へ)、A6 津波、A7 土砂の兆し。A3/A4/A5/A8 は出さない(従来どおり)。新しい4つの文は SOURCE_CHECKS の対象外で、出典は未確認。
  - storm_wind の「直面する状況」を「A major storm brings damaging wind to the area」に、storm_flood を「The river rises or heavy rain overwhelms drains near the home」に直した(関門 A の言葉に合わせた)。
- #191 docs/SUSTAINABILITY.md(締切後も保つための計画)を追加した。
- #192 その計画の「締切まで」の3つ:PR ごとの自動点検(.github/workflows/checks.yml)、KB の点検日が見直しの周期を過ぎたときの注意(処方箋の「Knowledge base checked」の横に出る)、この引き継ぎ資料をリポジトリに置くこと。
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
- Devpost の応募文は全15節を書き直して確定した。確定した文は一字も変えずに使う。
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

### Devpost
- 12/20 夜:冒頭に「適合している open agentic website」の2行と、「How this meets the judging criteria」(4つの審査基準と同じ見出し)を入れ、本文の古い数字12か所と「all」の手順の文を直して保存した。審査ではルール上「AI による自動分析」を使うことがあるため。保存前の本文は内蔵ブラウザの localStorage(pfpm_description_backup_20261220、…b)に控えた。
- 12/20 夜〜12/21(すべて大宮さんの承認を得て保存。公開ページで確認済み):
  - 「How one prescription is made」の手順3の「all」の文を、#189 の動きに合わせて直した。
  - 「At a glance」の3つの段階に担い手を明記:1. KB の構築は Claude Opus 5.5(Anthropic)、作者が承認、自動テストは「code, not AI」。2. 回答は訪問者のモデル(Gemma 4 31B で検証)のコーディネーター・エージェント、約3〜7秒。3. 点検は同じモデルのレビュアー・エージェント、作者の実モデルテストと実地テスト、Claude がテストの処方箋を最後まで読む。
  - カバー率の文:「92–100% on six of the seven, and 84% on the remaining one, US storm events (NOAA), because storms that hit people on the road or at the beach (trees falling on cars, trucks blown over, rip currents) are not yet covered.」
  - キルチェーンの段落を外し、「Threat dominoes」の段落に替えた(大宮さんの「脅威のドミノ」の考え方)。要点:ドミノはいくつかの場所から倒れ始め、枝分かれ・合流し、いくつかの最悪の事態に行き着く。リスクは「ドミノを押すもの(攻撃者、嵐、リードが外れること)と防御者のせめぎあい」。盾はそのドミノを倒れさせないので、後ろへの連鎖が断たれる。審査基準の節(Quality of the Idea)の項目も同じ考えに合わせた。ページに「kill chain」の語は残っていない。
  - 提出フォームの「Additional info」の「作った道具」の説明を、4つの道具(ブリッジ、KB の点検ツールと古さの注意、PR ごとの自動点検、SOURCE_CHECKS.csv と SHIELD_PLACEMENT.csv)に更新。URL はリポジトリの入口。
  - タグラインは今のまま(大宮さんの判断)。
  - 保存前の本文は内蔵ブラウザの localStorage に控えた(pfpm_description_backup_20261220〜…j、…20261221a、pfpm_additional_backup_20261220)。
- 他の AI にレビューを頼むときは、Devpost の公開ページをその時点でコピーして渡す(12/20 の Gemini は、キルチェーンの段落を外す前の本文を読んでいた)。
- 審査のルール:審査は 2027-01-11〜18(太平洋時間)、発表は 1/19 ごろ。審査には「AI による自動分析」を使うことがある。第1段階は適合の合否、第2段階は4つの基準(Technological Implementation、Design、Potential Impact、Quality of the Idea)を同じ重みで評価。審査員は作品を試さず、説明文・画像・動画だけで判断してよく、動画は2分を超えて見なくてよい。

### 実地テスト(12/20、公開サイト)
- 顔用クリームで湿疹+解約料:医療として断られた → #196 で修正。
- 白髪染めシャンプー(お試しが定期購入、解約で違約金)と、ダイエットサプリ(初回500円、解約の電話がつながらずメールにも返答なし):どちらも subscription_trap に正しく振り分けられた → #198 で「いま起きている場合」を補強。
- 返答が、選べる始点がないのに「開始地点を変更できます」と言った → #199 で修正。
- カバー率の節の「In short」の「four databases」は「新しい標本で」と分かる言葉を足すと読みやすい(冒頭の「six」と数え方が違うだけで、どちらも正しい)。

## 4. 未対応の課題(12/20 は直さず、記録だけ残すと決めた)
1. **vcdb-defacement の始点の入れすぎ**:#189 の後も A1+A2+A3 になる。案は (1) website_compromise の default_starts を A1 にする、(2) 2回目の差し戻しの文を変える、(3) このまま(ページで外せる)。12/20 は (3)。
2. **10-3 個人**:「停電で水道が止まった」に A1+A2 が選ばれる。正しくは A2 だけ(A2 の文に「ポンプ場の停電」がある)。1月5日の全件テストで再び出るかを見て決める。
3. **change-hc**:請求代行会社のランサムウェア停止が payment_outage になる(期待は it_vendor_risk か business_disaster)。比較の段階で it_vendor_risk も候補に入っている。1月5日の全件テストで再び出るかを見て決める。
4. **storm_flood の関門 A の言葉**:川と排水だけで、高潮(us-hurricane-flood)と土砂(関門 B にはある)を含まない。根本原因より狭い。関門の言葉の変更なので大宮さんが決める。
5. business_disaster の新しい「いま起きている場合」の4つの文の出典確認。
6. **道路や海辺にいる人を襲う嵐**(NOAA の2回目の標本で KB に当てはまらなかった7件:車への倒木・電線4件、強風でのトラック横転2件、離岸流1件)。KB を広げる候補。新しい連鎖を作ることになるので、連鎖の形は大宮さんが決める。
7. **Devpost の数字が少し古くなった**:審査基準の節と本文は台本テスト171・事例359のまま。今は173・361。1月5日にまとめて取り直す。
8. **最初の関門が「制御できない」と表示される件(12/21 の点検で判明。連鎖の形なので大宮さんが決める)**:ページは、前に関門のない関門(最初の関門)すべてに「This comes straight from the root cause and is outside your control.」と出し、盾を載せない(js/app.js の gateNote)。詐欺メールの送信や嵐の接近なら正しいが、自己で制御できる脅威が最初の関門になっている分類では、12/21 の STOP ルールの範囲と食い違う。Claude が関門の言葉を読んで選んだ候補は21分類。地震の4分類は #204 で直した。残りは17分類で、地震の実地テストの後に決める:home_fire、vehicle_fire、vehicle_flood、traffic_accident、fleet_accident、home_accident、belongings_theft、data_leak_org、sns_leakage、workplace_fire、care_safety、industrial_major_accident、service_outage、home_water_leak、building_equipment、lost_pet、child_social_media。案は、制御できない関門(例「地面が強く揺れる」)を先頭に足し、今の最初の関門を1段後ろへ送って、盾をその脅威の関門に書くこと。

## 5. 残りの作業
- 1月5日:
  - 全件の実モデルテストを行う。先に API キーの残高と上限を確かめる。壊れた呼び出しは「Model」「Refusal」の行で調べる。
  - Devpost の数字を、その日の生成ファイルから取り直す(12/20 に一度更新済み:104分類、始点275、盾1,263、いま起きている場合39分類、組み合わせ3,622、台本テスト171、事例359。カタログ72は変わらず)。12/22 の時点では、始点270、盾1,260、組み合わせ3,606、台本テスト173、事例361。直す場所は、確定した Devpost 全15節のうち、該当する数値を記載した箇所すべて。数値を再集計し、変更前後の文章を大宮さんに提示して承認を得てから保存する。
- それ以降:
  - 未登録の下書きの構造の質(風力発電の NDT の位置)。
  - 未確認の出典 710行(SOURCE_CHECKS.csv の836行のうち)。
  - it_vendor_risk の D2 が業者でない利用者にも出る件(低優先)。
  - リモートブランチ try-broken-and-log を消す(403 で消せなかったので、大宮さんに頼む)。

## 6. 技術メモ
- PR ごとに GitHub Actions(checks)が、KB の構築と点検、生成ファイルが最新かどうか、台本テストを確かめる。落ちた PR はマージしない。
- KB の古さの判定(90日/365日、法令・制度・製品の語)は js/rules.js の PrescriptionRules.reviewState が正本。tools/check_kb.mjs もこれを使う。
- KB を変えた後の手順:
  1. `node tools/build_kb.mjs`
  2. `node tools/check_kb.mjs`(Structure checks は 35。減った・増えた場合は理由を確かめる)
  3. `git checkout -- data/kb_review.md`
  4. `node tools/list_source_checks.mjs`
  5. `node tools/list_shield_placement.mjs`
  6. `node tools/coverage_summary.mjs`
  7. `node --test tests/*.test.mjs`
  8. `data/KB_CHANGELOG.md` に記録する。
- JSON の書き方:`json.dumps(..., ensure_ascii=False, indent=1)`。knowledge_base_en.json は末尾改行なし、kb_test_cases.json は末尾改行あり。
- threat_chain は隣り合う段だけをつなぐ。段を飛ばすときは兄弟の関門を足す(例:C→C1 に改名して C2 を加える)。改名したら、ラベルと盾の文の「Gate X」も直す。
- 盾は、文中の「breaks the chain to Gate X」の関門 X に表示される。最悪の場合の盾は「(via Gate X) …」と書く。
- 注記の文を変えると、SOURCE_CHECKS.csv のその行が「needs recheck」になる。構造だけの注記なら、result を「nothing to check」に、checked_on をその日付に、note を「Structure rules only: …」に戻す。
- 関門の盾を全部外しても、key_shields のその関門の見出し(空の配列)は残す。消すと関門の言葉がなくなり、地図が描けなくなる。
- 同じファイルを変える PR が2つあるとき:先の PR をマージした後、後の PR は main から作り直して、編集スクリプトを当て直す(rebase は生成ファイルが衝突する)。
- PR の作成とマージには gh REST API を使う。push は `git -c push.negotiate=true push`。
- テスト事例の entries:始点が2つ以上ある分類には必須。「?」は、あってもなくてもよい始点。
- 「all」の回数は app.js の `askedAll`(分類ごとに数える)。描画(draw)で 0 に戻る。
- 「いま起きている場合」は、`if_happening_now_by_entry` があれば描いた始点の文をつなげて出し、なければ `if_happening_now` を使う(`if_happening_now_for` の絞り込みは先に働く)。
