# Cloudflareの料金と、課金を止める仕組み

確認日: 2026-12-29(以下の出典はすべてこの日に確認)。金額は米ドル。
対象: 静的なWebアプリと約20件の小さな音声ファイルを、ログインなしで公開する場合。
「推論」「試算」と書いた箇所は、出典の記述から導いたもので、Cloudflareの明言ではない。

## 結論

- **静的配信だけなら、アクセス数を理由に課金されることはない。** Workers Static AssetsもPagesも、静的ファイルへのリクエストは無料かつ無制限で、転送量の課金もない。約20件の音声も静的ファイルとして同梱できる。
- **例外が2つある。** Workers Cachingを有効にすると静的ファイルへのリクエストもWorkersのリクエストとして数えられる。`run_worker_first` を使うと、対象パスは必ずWorkerを起動する。
- **Workersの無料プランは、超過すると止まる。課金はされない。** 1日10万リクエストを超えるとWorkerの処理がエラーになる。Workerを通らない静的配信はこの枠を使わない。
- **R2は、無料枠を超えると止まらずに課金される。** 使うには購入手続きでR2のサブスクリプションを追加する必要がある。支払い方法は事実上必要と読めるが、公式の記述に食い違いがある([R2](#r2)を参照)。R2の利用額を止める上限機能は、まだない。
- **有料のWorkersには、2026年11月から利用額の上限を設定できる。** 達すると実際に止まるが、即時ではなく、請求額の上限を保証するものでもない。Budget alertsは通知だけで止まらない。
- **費用以外の注意**: Workers Static AssetsもPagesも、Rangeリクエストに部分応答(206)を返さない。iPhoneのSafariで音声を再生できるか、実機での確認が要る。

## 上限に達したとき: 止まるか、課金されるか

| 使うもの | 無料の範囲 | 超えたとき |
| --- | --- | --- |
| 静的ファイル(Workers Static Assets / Pages) | リクエスト無制限 | リクエスト数の上限がない |
| Workers / Pages Functions(無料プラン) | 合算で1日10万リクエスト | **止まる**(エラー)。UTC 0時に戻る |
| Workers / Pages Functions(有料プラン) | 月1,000万リクエスト、CPU 3,000万ミリ秒(月額$5に含む) | **課金される**。上限を設定すれば止められる |
| R2 | 月10GB、書き込み系100万回、読み取り系1,000万回 | **課金される**。止める上限機能はない |
| Containers | 無料プランでは使えない | **課金される** |

出典は以下の各節に示す。

## 静的配信

### 料金

- Workers Static Assetsでは、静的ファイルへのリクエストは無料かつ無制限。保存にも追加料金はない。
  出典: https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
- Pagesも、無料・有料プランの両方で、Functionsを起動しない静的ファイルへのリクエストは無料かつ無制限。
  出典: https://developers.cloudflare.com/pages/functions/pricing/
- Workersには、転送量や帯域への追加課金がない。
  出典: https://developers.cloudflare.com/workers/platform/pricing/

### 無料プランの大きさの制限

| | Workers Static Assets | Pages |
| --- | --- | --- |
| ファイル数 | 1バージョン20,000件 | 1サイト20,000件 |
| 1ファイルの大きさ | 25 MiB | 25 MiB |
| ビルド | 今回は未調査 | 月500回 |

出典: https://developers.cloudflare.com/workers/platform/limits/ 、 https://developers.cloudflare.com/pages/platform/limits/

約20件の短い音声なら、どちらの制限にも余裕がある(推論)。

### 静的配信が無料でなくなる設定

- **Workers Caching**: 有効にすると、通常は無料の静的ファイルへのリクエストも、Workersの標準単価で数えられる。無料プランで有効にした場合は1日10万回の枠を消費すると読めるが、明記は見つからなかった。
  出典: https://developers.cloudflare.com/workers/cache/
- **`run_worker_first`**: 対象パスは必ずWorkerを起動する。無料枠を超えると静的配信に切り替わらず、429を返す。
  出典: https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/

### WorkersとPagesの違い

- Cloudflareは、新しい静的サイトにはPagesでなくWorkersを案内している。
  出典: https://developers.cloudflare.com/pages/llms.txt
- 静的配信の費用の考え方は同じ。
  出典: https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/

### 音声の配信での注意

- Workers Static Assetsは、`Range` ヘッダー付きのリクエストにも206でなく、ファイル全体を200で返す。公式文書は、Safariの動画再生など、Range対応を必要とするクライアントがあると注意している。
  回避策として案内されているのは、`run_worker_first` で対象パスをWorkerに通し、206を組み立てる方法。この場合、音声の取得は1日10万回の枠を使う。
  出典: https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
- PagesもRangeリクエストに200を返す。
  出典: https://developers.cloudflare.com/pages/configuration/serving-pages/
- アプリが音声全体を先に取得し、端末内のデータとして再生すれば、配信側のRange対応に頼らずに済む可能性がある。オフライン対応とも相性がよい(推論。実機では未確認)。
- 規約上、Enterprise以外の利用者が、所定の有料サービスを使わずにCDNで動画や、不釣り合いに多い画像・音声などを配信すると、利用を制限されることがある。定められているのは制限であり、追加請求ではない。
  出典: https://www.cloudflare.com/service-specific-terms-application-services/
- 開発者向けサービス(Workersなど)の規約にも、ネットワークに過度の負担がかかる場合、リクエスト数や保存量を一時的に制限できるとある。「無制限」でも、制限される余地は残る。
  出典: https://www.cloudflare.com/service-specific-terms-developer-platform/

## Workers

| | 無料プラン | 有料プラン |
| --- | --- | --- |
| 月額 | $0 | 最低$5(アカウント単位) |
| リクエスト | 1日10万回 | 月1,000万回を含む。超過は100万回ごとに$0.30 |
| CPU時間 | 1回10ミリ秒まで | 月3,000万ミリ秒を含む。超過は100万ミリ秒ごとに$0.02 |

出典: https://developers.cloudflare.com/workers/platform/pricing/

- 無料プランで1日の上限を超えると、エラー1027になる。ルートの設定しだいで、Workerを通さずに続ける動作(fail open)も選べる。UTC 0時(日本時間9時)に戻る。
  出典: https://developers.cloudflare.com/workers/platform/limits/
- Pages Functionsも同じ1日10万回の枠を共有する。
  出典: https://developers.cloudflare.com/pages/functions/pricing/

## R2

### 料金

| | 無料枠(月) | 超過時の単価 |
| --- | --- | --- |
| 保存(Standard) | 10 GB | $0.0185 / GB(下記の改定後) |
| 書き込み・一覧など(Class A) | 100万回 | $4.50 / 100万回 |
| 読み取りなど(Class B) | 1,000万回 | $0.36 / 100万回 |
| インターネットへの転送 | 無料 | 無料 |

- 端数は次の課金単位に切り上げられる。
- 無料枠の対象はStandardだけで、Infrequent Accessは対象外。
- 保存単価は$0.015から$0.0185に上がる。2027-01-01以降の新規契約は最初から新単価、それより前からの契約は2027-03-15から新単価。

出典: https://developers.cloudflare.com/r2/pricing/

### 大量アクセスでの試算

読み取りがすべてR2に届き、キャッシュが効かない場合の、公式単価による試算。

| 月間の読み取り | 計算 | 超過料金 |
| --- | --- | --- |
| 1,000万回 | 無料枠内 | $0 |
| 1億回 | 9,000万回 × $0.36 / 100万回 | $32.40 |
| 約26億回(毎秒1,000回が30日続く) | 25億8,200万回 × $0.36 / 100万回 | 約$930 |

転送量は無料なので、費用を押し上げるのは読み取り回数。公式の料金ページにも、1日1,000万回の読み取りで月$104.40になる例がある。
出典: https://developers.cloudflare.com/r2/pricing/

### 支払い方法は必要か

- 使い始めるには、ダッシュボードの購入手続きでR2のサブスクリプションをアカウントに追加する。利用分は毎月請求される。
  出典: https://developers.cloudflare.com/r2/get-started/
- Cloudflareの製品やサービスの購入には、主たる支払い方法の登録が必要。
  出典: https://developers.cloudflare.com/billing/get-started/create-billing-profile/
- この2点から、**無料枠だけの利用でも支払い方法が必要と読める**(推論)。公式コミュニティにも、カード登録を求められたという利用者の投稿がある(検索結果で確認。本文は開けなかった)。
  出典: https://community.cloudflare.com/t/why-using-r2-free-tier-involves-giving-card-info/945179
- 一方、R2の製品ページには、クレジットカードなしで無料で始められるという宣伝文がある。同じ文は全体の料金ページにもあり、R2に限った説明ではなさそう(推論)。
  出典: https://www.cloudflare.com/products/r2/ 、 https://www.cloudflare.com/plans/

### 公開方法

- `r2.dev` のURLは試験用で、本番向けではない。毎秒数百回を超えると一時的に429を返す。
  出典: https://developers.cloudflare.com/r2/platform/limits/
- キャッシュやWAFを使うには独自ドメインが必要。`r2.dev` では使えない。
  出典: https://developers.cloudflare.com/r2/buckets/public-buckets/

## 費用を0円に抑えられるか

- **R2などの従量課金サービスを契約せず、Workersの無料プランと静的配信だけを使う限り、アクセス増で課金される経路は見つからなかった**(推論)。静的配信は無制限で無料、Workerは超過すると止まるため。
- 無料枠の超過で有料プランへ自動的に切り替わる、という記述も見つからなかった。制限の文書では、一部の制限についてダッシュボードが有料化を促すとされている。
  出典: https://developers.cloudflare.com/workers/platform/limits/
- 費用を0円に保つ決め手は、支払い方法の有無よりも、**従量課金サービスを契約していないこと**(推論)。ドメイン購入などで支払い方法を登録しても、Workersの無料プランが超過時に止まる点は変わらないと読める。
- 支払い方法の登録が必要なR2では、支払いの失敗は上限の代わりにならない。カードの事前承認に失敗するとR2へのアクセスが止まり、30日以内に更新しないとデータが消されることがある。
  出典: https://developers.cloudflare.com/billing/understand/billing-policy/

## 有料の場合、利用額に上限をかけられるか

| 仕組み | 対象 | 達したとき |
| --- | --- | --- |
| Spending limit | WorkersとDurable Objects(それぞれアカウント全体) | **実際に止まる** |
| 製品別のEmail alert | WorkersとDurable Objects | 通知だけ |
| Budget alerts | アカウント全体の従量課金 | 通知だけ |

出典: https://developers.cloudflare.com/billing/manage/spend-management/

### Spending limit

- 2026-11-13に発表された。公式ブログではベータ版とされ、対象は従量課金(Pay-as-you-go)の利用者。
  出典: https://developers.cloudflare.com/changelog/post/2026-11-13-spend-management/ 、 https://blog.cloudflare.com/spend-management/
- R2、Workers KVなどの料金には効かない。対応製品は今後増える予定。月額$5も上限の計算に含まれない。
- 集計と停止に時間がかかるため、設定額を超えることがある。請求額の上限は保証されない。
  出典: https://developers.cloudflare.com/billing/manage/spend-management/
- Workersの上限に達すると、訪問者にはエラー1103が返る。Workerを通らない静的ファイルの配信は続く。拒否されたリクエストは課金されない。次の請求期間が始まるか、上限を上げるか外すと再開する。
  出典: https://developers.cloudflare.com/workers/platform/spend-management/

### Budget alerts

- 利用を止めず、メールで知らせるだけ。
  出典: https://developers.cloudflare.com/billing/manage/budget-alerts/
- 対象の従量課金アカウントには、$10の通知が標準で順次設定されている。集計は1日1回で、通知は到達の翌日になる。
  出典: https://developers.cloudflare.com/changelog/post/2026-06-15-budget-alerts-default-on/

## 無料で使える防御

| 機能 | 無料プランの内容 | 出典 |
| --- | --- | --- |
| DDoS対策 | 全プランで利用でき、使用量による課金なし。攻撃の通信は利用量から自動で除かれる | https://developers.cloudflare.com/ddos-protection/ 、 https://developers.cloudflare.com/ddos-protection/frequently-asked-questions/ |
| レート制限ルール | 1件。IP単位、集計10秒、遮断10秒 | https://developers.cloudflare.com/waf/rate-limiting-rules/ |
| WAFカスタムルール | 5件 | https://developers.cloudflare.com/waf/custom-rules/ |
| WAFの無料マネージドルール | 利用できる | https://developers.cloudflare.com/waf/managed-rules/ |
| Bot Fight Mode | 利用できる。ドメイン全体に効き、例外を設定できない | https://developers.cloudflare.com/bots/get-started/bot-fight-mode/ |
| Turnstile | 利用できる。1アカウント20ウィジェットまで | https://developers.cloudflare.com/turnstile/plans/ |

- WAFなどで遮断されたリクエストは、Workerの起動回数に数えられない。
  出典: https://developers.cloudflare.com/workers/observability/metrics-and-analytics/
- レート制限の集計には最大数秒の遅れがあり、正確な回数で止める仕組みではない。
  出典: https://developers.cloudflare.com/waf/rate-limiting-rules/
- 自分で設定するルールは、自分のドメイン(zone)に対するもの。`workers.dev` はCloudflareが管理するzoneなので、自分のルールは効かないと読める(推論)。**独自ドメインなしでは、レート制限ルールやBot Fight Modeを使えない**ことになる。
  出典: https://developers.cloudflare.com/workers/configuration/routing/workers-dev/
- `workers.dev` は個人や趣味の用途向けとされ、本番には独自ドメインかルートが推奨されている。
  出典: 同上
- 静的配信だけなら、これらの防御がなくても課金にはつながらない。防御が費用に効くのは、有料のWorkersやR2を使う場合(推論)。

## 参考: Goのbackendが必要になった場合

| | WorkersでGoをWasmとして動かす | Containers |
| --- | --- | --- |
| 最低料金 | $0(無料プランの範囲) | 月$5(Workers有料プランが必須) |
| 超過時 | 無料プランなら止まる | 課金される |
| 主な制約 | CPU 1回10ミリ秒(無料)、メモリ128 MB、本体64 MiB、起動処理1秒以内、スレッドなし | WorkersとDurable Objectsの利用料も別にかかる |

- WorkersはWasmにコンパイルしたGoを動かせる。ただし、直接サポートされる言語として挙げられているのはJavaScript、TypeScript、Python、Rustで、Goは含まれない。
  出典: https://developers.cloudflare.com/workers/languages/ 、 https://developers.cloudflare.com/workers/runtime-apis/webassembly/ 、 https://developers.cloudflare.com/workers/platform/limits/
- Containersの月額に含まれる量と、超過時の単価は次のとおり。停止中は課金されない。
  - メモリ: 25 GiB時。超過は1 GiB秒あたり$0.0000025
  - CPU: 375 vCPU分。超過は1 vCPU秒あたり$0.000020
  - ディスク: 200 GB時。超過は1 GB秒あたり$0.00000007
  - 転送量: 北米・欧州は1 TBまで。超過は1 GBあたり$0.025(ほかの地域は500 GBまで、$0.04〜0.05)

  出典: https://developers.cloudflare.com/containers/pricing/
- 最小構成(lite: 256 MiB、2 GB)を30日間動かし続けると、メモリとディスクの超過は約$1.7。月額$5と合わせて約$6.7に、CPU、Durable Objectsなどの超過分が加わる(試算)。
- Spending limitの対象一覧に、Containersのメモリ、CPU、ディスク、転送量は載っていない。
  出典: https://developers.cloudflare.com/billing/manage/spend-management/

## 未確認の点

- **R2の購入手続きで、支払い方法なしに進めるか。** 実際の画面はログインが必要なため見ていない。
- **iPhoneのSafariで、206が返らない短い音声を再生できるか。** 公式文書が例に挙げるのは動画で、音声は実機での確認が要る。
- **無料プランで超過したときのエラー番号。** 制限の文書は1027、静的配信の文書は `run_worker_first` で429としている。どちらも課金ではなく停止。
- **Workers Cachingを無料プランで有効にしたとき**、静的配信が1日10万回の枠を消費して止まるか。
- **規約の「不釣り合いに多い音声」の基準**と、無料プランのWorkersが規約でいう有料サービスにあたるか。
- **Spending limitの反映の遅れや、超過額の目安。** 公式は数値を示していない。
- **WAFで遮断したリクエストの請求。** 起動回数に数えないことは確認したが、請求の文書での明記は見つけていない。
