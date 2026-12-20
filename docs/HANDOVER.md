# 引き継ぎ資料(Prescriptions for Peace of Mind・エージェント版)

この文書が引き継ぎの正本です(docs/SUSTAINABILITY.md の手順4)。新しい作業の回は、ここから読み始めます。作業の終わりに、この文書を更新する PR を出します。

最終更新:2026-12-20

## 1. 基本情報
- リポジトリ:`orkmx30282/prescription-agent`(main は GitHub で確認する)
- サイト:https://prescriptions-peace-of-mind.netlify.app(main からの zip を大宮さんが手で反映する。12/20 16:00 ごろに 2689f36 を反映済み)
- Devpost:https://devpost.com/software/prescriptions-for-peace-of-mind(アプリ版ページ …-gjldcf は触らない)
- 締切:日本時間 2027-01-12 01:00。KB の凍結は 1月5日ごろ。
- KB:104分類、テスト事例 357件。台本テスト(実モデルなし)169/169。

## 2. 作業の決まり(継続)
- **役割(12/20 に決定):** 大宮さんは実地テスト(公開サイトでの実際の事例と、手元での実モデルテスト)と、他の AI への品質チェックの依頼を行い、その結果を Claude に渡す。Claude は結果を「すでにある/採らない/提案する」に仕分け、提案はまとめて1回で確認を取る。仕分けの記録は docs/EXTERNAL_REVIEWS.md に残す(詳しくは docs/SUSTAINABILITY.md)。
- 回答は日本語で書く。
- マージは、下の「進め方」の範囲なら自動点検の合格後に Claude が行い、事後に報告する。範囲の外は大宮さんの承認を得てから。本番 zip `prescriptions-peace-of-mind-site.zip` は main から `git archive` で作る。Netlify へは大宮さんが Deploys の「Drop files to deploy」で上げる。
- **実モデルテストの方法と結果の置き場所は変えない。**
  1. 最新の zip を「ダウンロード」フォルダに保存する。
  2. PowerShell でキーを設定する:`$env:OPENROUTER_API_KEY = Read-Host "OpenRouter key"`
  3. 展開して実行する:`Expand-Archive -Force "$env:USERPROFILE\Downloads\prescriptions-peace-of-mind-site.zip" C:\work\pa; cd C:\work\pa; node tools/run_kb_tests.mjs --only <ids>`
  4. 結果は `C:\work\pa\tools\out` の kb_test_results.md、kb_test_details.txt、kb_test_prescriptions.txt に出る。
  - 一時フォルダやコミット番号でダウンロードする形は使わない。
  - **注意(12/20 に発生):** 同じ名前の zip がすでにあると、ブラウザが「…site (1).zip」で保存し、古い zip が展開される。展開の前に、次の1行でいちばん新しい zip を決まった名前に置き換え、版を確かめる(最後に True と出れば新しい版。確認する文字列は、その回の変更に合わせて変える):
    `$z = Get-ChildItem "$env:USERPROFILE\Downloads\prescriptions-peace-of-mind-site*.zip" | Sort-Object LastWriteTime | Select-Object -Last 1; if ($z.Name -ne "prescriptions-peace-of-mind-site.zip") { Move-Item -Force $z.FullName "$env:USERPROFILE\Downloads\prescriptions-peace-of-mind-site.zip" }; Expand-Archive -Force "$env:USERPROFILE\Downloads\prescriptions-peace-of-mind-site.zip" C:\work\pa; Select-String -Path C:\work\pa\js\app.js -Pattern "came again" -Quiet`
- 台本テストの合格数を、盾の位置や中身が正しい根拠として示さない。実モデルの合格も分類が合っているというだけ。
- 盾の位置は定義の言葉だけで説明する:「関門は脅威。盾はその脅威の発現を防ぐ策なので、当該関門に書く」。
- 盾の規則:
  1. 働いたときに、その関門の脅威を断つかで判断する。
  2. 失敗例を並べない。新しい限界は書かない(既存の限界は残す)。
  3. 働いても脅威が起こり得るものは盾ではない。その場合、関門は空欄にする。
  - 盾は一度の設定の後、人の注意なしに働くもの。通知型の盾には「最終判断は受け取った人」と書く。本物の盾がなければ関門は空欄にする。
- 数字は生成されたファイルから取る。誇張しない。**API キーはチャットに貼らない。** 公開する操作(YouTube、Devpost の保存)は、下書きを見せて承認を得てから行う。
- 言葉の使い方:日本語の説明は、人の判断に頼るように聞こえる書き方を避ける(例:「ブラウザが自動で拒否する」と書く)。
- **進め方(12/20 に決定。事前の確認から事後の報告へ):**
  - 今ある規則(盾の規則1〜3、定義、人の注意に頼らない、など)で答えが決まる変更は、Claude が決めて PR にし、GitHub の自動点検(checks)に通ったらマージする。何をなぜ変えたかを1回の報告にまとめ、本番 zip を渡す。
  - 大宮さんに先に聞くのは、規則で決まらないことだけ:連鎖の形や最悪の場合を変えること、新しい規則や定義、公開(Devpost・YouTube の保存)。
  - 公開サイトへの反映は大宮さんの手で行うので、そこが目を通す場になる。実地テストで問題が見つかったら、Claude が元に戻す。

## 3. 直近の作業(12/20)
### マージした PR
- #189 2回目の `["all"]`:1回目は一覧を返す(従来どおり)。2回目は一覧なしで「言葉にある原因の id だけを送る」よう差し戻す。3回目は通常の始点(default_starts)で描き、恐れる被害の点検は行う。
- #190 KB:
  - business_disaster:重複していた盾「For a key part or supplier, a long-term supply agreement…」を外した(「Long-term supply agreements…」を残す)。Structure checks は 39 → 38(外した盾の警告が消えた分)。
  - business_disaster:「いま起きている場合」を始点ごとに書き分けた(新しい項目 `structure.if_happening_now_by_entry`。rules.js の ifHappeningNow が読む)。A1 揺れ、A2 洪水・高潮・竜巻(竜巻は最下階の窓のない部屋へ)、A6 津波、A7 土砂の兆し。A3/A4/A5/A8 は出さない(従来どおり)。新しい4つの文は SOURCE_CHECKS の対象外で、出典は未確認。
  - storm_wind の「直面する状況」を「A major storm brings damaging wind to the area」に、storm_flood を「The river rises or heavy rain overwhelms drains near the home」に直した(関門 A の言葉に合わせた)。
- #191 docs/SUSTAINABILITY.md(締切後も保つための計画)を追加した。
- #192 その計画の「締切まで」の3つ:PR ごとの自動点検(.github/workflows/checks.yml)、KB の点検日が見直しの周期を過ぎたときの注意(処方箋の「Knowledge base checked」の横に出る)、この引き継ぎ資料をリポジトリに置くこと。
- 方針の決定:storm_flood の最悪の場合 E(盾なしで見出しだけ出る)はそのまま。storm_wind と home_lifeline_outage の重なりは両方正解のまま。

### 実モデルテスト(gemma-4-31b-it、12/20 16:07、新しい版で実行)
- 対象 35件(下記の --only)。結果は 33/35。
- #190 の反映は処方箋の本文で確認済み(重複の盾なし、始点ごとの「いま起きている場合」、新しい「直面する状況」)。
- #189:1-7 個人と vcdb-defacement は、Gemma が `["all"]` を3回送り、3回目で全部の始点で描かれた(この2分類には default_starts がないため)。差し戻しの文では選び直さなかった。sns-vanish-1 は1回目の差し戻しの後に A2 を選び直した。
- 再テスト用の --only:
  `1-1,1-2,1-3,1-4,1-7,10-1,10-3,10-4,panama-drought,red-sea,change-hc,blackout,kojima-toyota,nagoya-port,yamato-outage,kyushu-rain,us-hurricane-flood,us-tornado,us-tornado-factory,us-key-bridge,vf-dealer,noaa-hail,geo-sanctions,geo-export-control,vcdb-defacement,flood-home-ruined-1,wind-power-cut-1,sns-vanish-1`

### Devpost
- 12/20 夜:冒頭に「適合している open agentic website」の2行と、「How this meets the judging criteria」(4つの審査基準と同じ見出し)を入れ、本文の古い数字12か所と「all」の手順の文を直して保存した。審査ではルール上「AI による自動分析」を使うことがあるため。保存前の本文は内蔵ブラウザの localStorage(pfpm_description_backup_20261220、…b)に控えた。
- 「How one prescription is made」の手順3の「"all starting points" … is shown that list once」は、#189 で動きが変わったので、1月5日に直す。
- カバー率の節の「In short」の「four databases」は「新しい標本で」と分かる言葉を足すと読みやすい(冒頭の「six」と数え方が違うだけで、どちらも正しい)。

## 4. 未対応の課題(12/20 は直さず、記録だけ残すと決めた)
1. **vcdb-defacement の始点の入れすぎ**:#189 の後も A1+A2+A3 になる。案は (1) website_compromise の default_starts を A1 にする、(2) 2回目の差し戻しの文を変える、(3) このまま(ページで外せる)。12/20 は (3)。
2. **10-3 個人**:「停電で水道が止まった」に A1+A2 が選ばれる。正しくは A2 だけ(A2 の文に「ポンプ場の停電」がある)。1月5日の全件テストで再び出るかを見て決める。
3. **change-hc**:請求代行会社のランサムウェア停止が payment_outage になる(期待は it_vendor_risk か business_disaster)。比較の段階で it_vendor_risk も候補に入っている。1月5日の全件テストで再び出るかを見て決める。
4. **storm_flood の関門 A の言葉**:川と排水だけで、高潮(us-hurricane-flood)と土砂(関門 B にはある)を含まない。根本原因より狭い。関門の言葉の変更なので大宮さんが決める。
5. business_disaster の新しい「いま起きている場合」の4つの文の出典確認。

## 5. 残りの作業
- 1月5日:
  - 全件の実モデルテストを行う。先に API キーの残高と上限を確かめる。壊れた呼び出しは「Model」「Refusal」の行で調べる。
  - Devpost の数字を、その日の生成ファイルから取り直す(12/20 に一度更新済み:104分類、始点275、盾1,263、いま起きている場合39分類、組み合わせ3,622、台本テスト171、事例359。カタログ72は変わらず)。KB が変わっていなければ直す必要はない。下書きを見せてから保存する。
- それ以降:
  - 未登録の下書きの構造の質(風力発電の NDT の位置)。
  - 未確認の出典 約718行。
  - it_vendor_risk の D2 が業者でない利用者にも出る件(低優先)。
  - リモートブランチ try-broken-and-log を消す(403 で消せなかったので、大宮さんに頼む)。

## 6. 技術メモ
- PR ごとに GitHub Actions(checks)が、KB の構築と点検、生成ファイルが最新かどうか、台本テストを確かめる。落ちた PR はマージしない。
- KB の古さの判定(90日/365日、法令・制度・製品の語)は js/rules.js の PrescriptionRules.reviewState が正本。tools/check_kb.mjs もこれを使う。
- KB を変えた後の手順:
  1. `node tools/build_kb.mjs`
  2. `node tools/check_kb.mjs`(Structure checks は 38。減った・増えた場合は理由を確かめる)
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
