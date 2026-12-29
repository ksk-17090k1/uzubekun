# スマホブラウザでの録音・再生・オフラインの制約

- 対象: iOS Safari(タブ、ホーム画面に追加したWebアプリ)、Android Chrome
- 確認日: 2026-12-29。以下の出典はすべてこの日に確認した
- 確認日の現行版: iOS Safari 27.3(2026-12-14)、Chrome for Android 159(2026-12-08)([MDN互換性データ 8.1.14](https://unpkg.com/@mdn/browser-compat-data@8.1.14/data.json))
- 実機では何も試していない。文書、ソースコード、不具合報告だけを調べた結果である

各項目の根拠の種類:

- **[文書]** 仕様、Apple・WebKit・Google・Cloudflareの公式文書、リリースノート、MDN互換性データ
- **[ソース]** WebKitまたはChromiumの`main`(2026-12-29時点)。出荷版と一致するとは限らない
- **[報告]** WebKit Bugzillaの不具合報告。報告者の環境での結果で、全端末で起きるとは限らない
- **[推論]** 上記からこの調査で導いたもの。実機での確認が必要

## 結論

**iOSのホーム画面Webアプリで「録音して聞き返す」ことは、必要なAPIがそろっており、現行の27.3なら成立する見込みが高い。ただし「どのiOSでも確実」とは言えない。** 録音も、端末内の音声の再生も通信を必要としないので、オフライン自体が妨げになるという情報は見つからなかった。不安定さの原因は、マイクの許可とiOSの音声出力の切り替えにある。

1. **マイクの許可は、アプリを起動し直すたびに求められる。** 26.6.2と27.0.1で報告があり、未解決。利用者が恒久的に許可する設定もない。
2. **マイクを開いたままお手本や録音を再生すると、音量、音質、出力先が変わる。** 長年の未解決問題。録音のたびにマイクを止め、止めてから再生するのが最も無難。
3. **アプリ内から外部リンクを開くと、以後マイクが使えなくなることがある。** 27.2.1で報告があり、未解決。アプリを終了するまで直らない。
4. **OSの版による差が大きい。** 26.0〜26.1は、録音の後半が消える不具合と、ホーム画面アプリを開き直すと音が出ない不具合があり、26.2で修正された。27.0〜27.1にも音声の不具合があり、27.2で修正または解消の報告がある。
5. **オフライン用のデータは、Safariとホーム画面アプリで別々。** ホーム画面から一度オンラインで開き、音声の保存が終わるまではオフラインで使えないと考えておく。

### 設計で避けること

| 避けること | 理由 | 代わりにできること |
| --- | --- | --- |
| マイクを開いたままの再生 | 音量低下、受話口への切り替え、雑音(2.3) | 録音ごとに全トラックを`stop()`し、その後に再生する |
| 起動直後やページ表示時の`getUserMedia()` | 許可は起動ごとに必要で、操作なしの呼び出しは再確認の条件も厳しい(1.2) | 録音ボタンのタップで呼ぶ |
| 許可が一度で済む前提の画面や説明 | 起動ごとに確認が出る(1.2) | 再確認と拒否を通常の状態として扱う |
| ホーム画面アプリ内での外部リンク、`window.open()` | マイクが無言で拒否され続ける(1.3) | リンクを置かない、または拒否時に「アプリを終了して開き直す」と案内する |
| 録音形式の決め打ち | iOSとAndroidで既定の形式が違う(2.1) | `isTypeSupported()`で選び、`mimeType`も一緒に持つ |
| お手本音声のOgg形式だけでの配信、消音中のWeb Audio単独再生 | 古いiOSで再生不可、消音スイッチで無音(2.4) | MP3またはAAC(M4A)を`<audio>`で再生する |
| 録音後の自動再生に依存する流れ | タップを起点としない再生は拒否されうる(2.2) | 再生ボタンを必ず用意し、`play()`の失敗を処理する |
| 再生時に初めて音声をキャッシュする作り | 部分応答(206)は保存できない(3.2) | 事前にファイル全体を取得して保存する |
| 端末内の保存が永久に残る前提 | 削除されうる(4) | 消えても使える作りにする |

## 1. マイクの許可

### 1.1 基本

- `getUserMedia()`はiOS Safari 11、Chrome for Android 53から使える。[文書: [MDN互換性データ](https://unpkg.com/@mdn/browser-compat-data@8.1.14/data.json)] HTTPSなどの安全なコンテキストが必要。[文書: [Media Capture and Streams](https://www.w3.org/TR/mediacapture-streams/)]
- iOS 26以降は、ホーム画面に追加したサイトが既定でWebアプリとして開く。追加時に「Webアプリとして開く」を切ることもできる。[文書: [Safari 26.0の新機能](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/)] つまり、利用者によってタブとWebアプリのどちらで開くかが分かれる。

### 1.2 許可が求められる頻度

| 環境 | 挙動 | 根拠 |
| --- | --- | --- |
| iOS Safariのタブ | 既定は確認あり。サイトごとの設定で「許可」にすると、以後は確認されない | [報告: [327237](https://bugs.webkit.org/show_bug.cgi?id=327237)、[215884](https://bugs.webkit.org/show_bug.cgi?id=215884)のWebKit開発者の説明] |
| iOSのホーム画面Webアプリ | **起動し直すたびに確認される。** Safariで「許可」にしていても引き継がれず、恒久的に許可する設定もない | [報告: [327237](https://bugs.webkit.org/show_bug.cgi?id=327237)。iPhone 14のiOS 26.6.2、iPhone 15のiOS 27.0.1(マイクのみ)。2026-12-28時点で未解決] |
| Android Chrome | 「サイトの使用中は許可」「今回のみ許可」「許可しない」から選ぶ。最初の選択肢なら保存される | [文書: [Chromeヘルプ](https://support.google.com/chrome/answer/2693767?hl=en&co=GENIE.Platform%3DAndroid)] |

起動中の再確認について:

- WebKit開発者の説明では、録音していない状態が1分続くと再確認の対象になる。録音中は24時間まで再確認しない(2021年の説明)。[報告: [215884 コメント15](https://bugs.webkit.org/show_bug.cgi?id=215884#c15)] 2023年にも、録音していなくても1分間は許可が保たれると説明している。[報告: [236219 コメント14](https://bugs.webkit.org/show_bug.cgi?id=236219#c14)]
- 現在のソースでは、iOSの1分の制限は**タップなどの操作を伴わない**呼び出しに適用される。それとは別に、録音していない状態が10分続いたときのタイマーがある。[ソース: [UserMediaPermissionRequestManagerProxy.cpp](https://github.com/WebKit/WebKit/blob/main/Source/WebKit/UIProcess/UserMediaPermissionRequestManagerProxy.cpp)、[UnifiedWebPreferences.yaml](https://github.com/WebKit/WebKit/blob/main/Source/WTF/Scripts/Preferences/UnifiedWebPreferences.yaml)、[WebPreferencesDefaultValues.cpp](https://github.com/WebKit/WebKit/blob/main/Source/WebKit/Shared/WebPreferencesDefaultValues.cpp)] これらの値はブラウザ側で変えられるため、ホーム画面アプリでの実際の時間は未確認。
- URLのハッシュが変わるだけで許可が消える問題は、WebKit側では解決済みとされている。[報告: [215884](https://bugs.webkit.org/show_bug.cgi?id=215884)] 画面遷移で許可が保たれるかは実機で見る。

### 1.3 許可が無言で拒否される不具合

- **外部リンクの後(未解決):** ホーム画面アプリで`target="_blank"`のリンクを開いて閉じると、その後の`getUserMedia()`が確認画面なしで`NotAllowedError`になる。アプリを終了するまで直らない。再現手順はカメラだが、報告者は、マイクも許可の期限が切れた後に同じ状態になると述べている。[報告: [332895](https://bugs.webkit.org/show_bug.cgi?id=332895)(iOS 27.2.1)]
- `window.open()`でも同じ報告がある。このとき`permissions.query()`は`denied`ではなく`prompt`を返すため、事前の確認では見分けられない。[報告: [329593](https://bugs.webkit.org/show_bug.cgi?id=329593)(未解決)]
- **システムの音声機能がリセットされた後(修正済み):** マイクの取得が`NotAllowedError`で失敗し続ける問題は、27.2で修正された。[文書: [Safari 27.2リリースノート](https://developer.apple.com/documentation/safari-release-notes/safari-27_2-release-notes)、報告: [319706](https://bugs.webkit.org/show_bug.cgi?id=319706)]
- **録音が途中で止まる(未解決):** iOS 26.0/26.0.1のホーム画面アプリで、マイクのトラックが約2秒で終了するという報告がある。削除して追加し直すと一時的に直るとされる。[報告: [299948](https://bugs.webkit.org/show_bug.cgi?id=299948)] 26.2以降で直ったかは確認できなかった。

`NotAllowedError`は「利用者が拒否した」とは限らない。案内文で利用者の拒否と決めつけないほうがよい。[推論]

## 2. 録音と再生

### 2.1 MediaRecorderと音声形式

| | iOS Safari | Android Chrome |
| --- | --- | --- |
| MediaRecorder | 14以降 | 47以降 |
| MP4(AAC) | 対応。形式を指定しないときの既定 | 126以降で対応。AACは端末のエンコーダーに左右される |
| WebM(Opus) | 18.4以降 | 対応。既定 |
| その他 | 26.0以降はALAC、PCMも可 | WebMのPCM、MP4のOpusも可 |

出典: [文書: [MDN互換性データ](https://unpkg.com/@mdn/browser-compat-data@8.1.14/data.json)、[WebKitのMediaRecorder解説](https://webkit.org/blog/11353/mediarecorder-api/)、[Safari 18.4](https://webkit.org/blog/16574/webkit-features-in-safari-18-4/)、[Safari 26リリースノート](https://developer.apple.com/documentation/safari-release-notes/safari-26-release-notes)、[Chrome Platform Status: MP4](https://chromestatus.com/feature/5163469011943424)]、[ソース: [WebKitの既定値](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/platform/mediarecorder/MediaRecorderPrivateEncoder.cpp)、[Chromiumのmedia_recorder_handler.cc](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/modules/mediarecorder/media_recorder_handler.cc)]

- 録音したその端末で再生するだけなら、端末の既定の形式で足りる。形式をそろえる必要があるのは、端末間で共有する場合である。[推論]
- WebKitは、断片を1つのBlobにまとめ、録音器の`mimeType`を付けて`URL.createObjectURL()`で再生する方法を示している。[文書: [WebKitのMediaRecorder解説](https://webkit.org/blog/11353/mediarecorder-api/)]
- ChromeのWebM録音には長さの情報がなく、シークもできない。Chromiumは形式上の仕様と説明している。[ソース: [Chromium MediaRecorder README](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/modules/mediarecorder/README.md)] 再生バーや秒数を出すなら、録音時間を自分で測るなどの対応が要る。[推論]

録音データの不具合:

- **26.0〜26.1:** MP4の録音で後半が欠ける。WebMでは起きないと報告された。WebKit開発者は26.2で修正したと述べている。26.4でも続くという報告が1件あるが、WebKit側では再現していない。[報告: [299164](https://bugs.webkit.org/show_bug.cgi?id=299164)]
- **26.x〜27.0:** MP4の**動画**が途中で固まる問題は未解決だが、音声は最後まで残ると報告されている。`start(1000)`のように区切って記録すると避けられるという。[報告: [315091](https://bugs.webkit.org/show_bug.cgi?id=315091)] 音声だけの録音で区切りが必要かは未確認。

### 2.2 自動再生

- iOSは、音の出る再生に利用者の操作を求める。`play()`は`touchend`、`click`、`keydown`などの処理から直接呼ぶ必要がある。[文書: [iOSのメディア再生ポリシー](https://webkit.org/blog/6784/new-video-policies-for-ios/)(iOS 10の記事)] 現在のソースでも、iOSの音声再生は操作を必要とする設定になっている。[ソース: [UnifiedWebPreferences.yaml](https://github.com/WebKit/WebKit/blob/main/Source/WTF/Scripts/Preferences/UnifiedWebPreferences.yaml)]
- Android Chromeは、サイトを操作した後か、ホーム画面に追加した後なら、音の出る自動再生を許す。[文書: [Chromeの自動再生ポリシー](https://developer.chrome.com/blog/autoplay/)]
- 「録音停止をタップ → `stop`イベントを待つ → 自動で聞き返し再生」の流れは、再生がタップの処理から外れるので、iOSで拒否される可能性がある。[推論・要実機確認]

### 2.3 音量と出力先の変化(iOS)

- マイクを開くと、iOSの音声の扱いが「再生と録音」用に切り替わり、音量も通話用の水準になる。WebKit開発者がそう説明している。[報告: [236219 コメント6](https://bugs.webkit.org/show_bug.cgi?id=236219#c6)] この音量低下の問題は2022年から未解決で、26.4でも再現が報告されている。[報告: [236219 コメント25](https://bugs.webkit.org/show_bug.cgi?id=236219#c25)]
- マイクを止めた後も、再生中だった音が受話口から出続けるという報告がある(Safari 18)。[報告: [295889](https://bugs.webkit.org/show_bug.cgi?id=295889)(未解決)]
- ソースもこの報告と合う。録音中は「再生と録音」になり、**音が鳴り続けている間は、録音が終わってもその状態が続く。**[ソース: [MediaSessionManagerCocoa.mm](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/platform/audio/cocoa/MediaSessionManagerCocoa.mm)] 録音前に再生を止め、録音停止後に新しく再生を始めれば、通常の再生に戻りやすいと考えられる。[推論・要実機確認]
- 録音中は音質も落ちる(サンプルレート低下、モノラル化)。27のベータ版でも続くと報告された。[報告: [311451](https://bugs.webkit.org/show_bug.cgi?id=311451)(未解決)]
- 27.0/27.0.1では、エコー除去を有効にしてマイクを開いている間、再生に雑音が入る。27.2で消えたという報告が1件あるが、不具合票は開いたままで、27.2のリリースノートにも該当する記載は見つからなかった。[報告: [326286](https://bugs.webkit.org/show_bug.cgi?id=326286)]
- `echoCancellation: false`にすると、出力が受話口に移って小さくなるという報告がある([326286](https://bugs.webkit.org/show_bug.cgi?id=326286))。一方、音量低下が直ったという報告もあり([218012 コメント48](https://bugs.webkit.org/show_bug.cgi?id=218012#c48))、直らないという報告もある([同 コメント49](https://bugs.webkit.org/show_bug.cgi?id=218012#c49))。確実な対策とは言えない。

出力を制御するAPI:

- `navigator.audioSession.type`はiOS Safari 16.4以降にあり、Chromeにはない。[文書: [MDN互換性データ](https://unpkg.com/@mdn/browser-compat-data@8.1.14/data.json)] 仕様はまだ作業草案である。[文書: [Audio Session](https://www.w3.org/TR/audio-session/)]
- 録音前に`play-and-record`、録音後に`playback`を指定すると音量が戻ったという報告がある([218012 コメント37](https://bugs.webkit.org/show_bug.cgi?id=218012#c37))。効かない場合があるという報告もある([同 コメント43](https://bugs.webkit.org/show_bug.cgi?id=218012#c43))。補助として試す価値はあるが、これだけに頼れない。
- 仕様では、`auto`と`play-and-record`以外を指定するとマイクのトラックが終了する。録音前に`playback`のままにしない。[文書: [Audio Session 6.3](https://www.w3.org/TR/audio-session/)]
- iOSでは`HTMLMediaElement.volume`を変えても音量は変わらない。[文書: [MDN互換性データ](https://unpkg.com/@mdn/browser-compat-data@8.1.14/data.json)] `setSinkId()`は18.4以降にあるが、27.2.1で切り替え後にマイクの選択が崩れる報告がある。[報告: [330888](https://bugs.webkit.org/show_bug.cgi?id=330888)]

**毎回マイクを止めることの代償:** 開き直しに時間がかかり、話し始めが欠けることがある。2023年の報告者は、カウントダウンを挟む案を挙げている。[報告: [236219 コメント11](https://bugs.webkit.org/show_bug.cgi?id=236219#c11)] 別の報告では、取り直しに約0.5〜0.9秒かかった(27.0.1、通話アプリでの測定)。[報告: [326286 コメント7](https://bugs.webkit.org/show_bug.cgi?id=326286#c7)] 実際に録音が始まってから「話してください」と示す必要がある。[推論]

**Android Chrome:** エコー除去などの音声処理が有効なマイクを開くと、端末が通話モードになり、全部のマイクを閉じると元に戻る。処理をすべて切るか、端末が新しい方式に対応していれば、通話モードにはならない。[ソース: [audio_manager_android.cc](https://github.com/chromium/chromium/blob/main/media/audio/android/audio_manager_android.cc)] Androidでも、録音を止めてから再生するほうが無難である。[推論] 機種ごとの音量差については信頼できる資料を見つけられなかった。

### 2.4 消音スイッチ

- `<audio>`は消音スイッチがオンでも鳴る。Web Audioは既定では消える。WebKit開発者は意図した設計だと説明している。[報告: [252746](https://bugs.webkit.org/show_bug.cgi?id=252746)、[237322](https://bugs.webkit.org/show_bug.cgi?id=237322)]
- Web Audioを使う場合は、`audioSession.type = "playback"`で消音の影響を避けられるとされる。[報告: [237322 コメント6](https://bugs.webkit.org/show_bug.cgi?id=237322#c6)]
- 裏返すと、`<audio>`のお手本は消音にしていても外で鳴る。[推論]
- 27.0〜27.1には、正常なM4AをWeb Audioの`decodeAudioData()`で読めないことがある不具合があり、27.2で修正された。[文書: [Safari 27.2リリースノート](https://developer.apple.com/documentation/safari-release-notes/safari-27_2-release-notes)、報告: [320198](https://bugs.webkit.org/show_bug.cgi?id=320198)] `<audio>`での再生なら、この処理を通らない。
- Ogg(Opus、Vorbis)は、iOSでは18.4から対応した。[文書: [Safari 18.4](https://webkit.org/blog/16574/webkit-features-in-safari-18-4/)]

### 2.5 画面を離れたとき、開き直したとき

- iOSでは、ページが隠れるとマイクの音声を中断する設定が有効になっている。[ソース: [UnifiedWebPreferences.yaml](https://github.com/WebKit/WebKit/blob/main/Source/WTF/Scripts/Preferences/UnifiedWebPreferences.yaml)] 画面ロック、着信、アプリ切り替えの間の録音は続かないものとして扱う。[推論]
- 26.0〜26.1では、ホーム画面アプリを閉じて開き直すと`<audio>`が無音になった。`play()`は成功を返すので、コードからは分からない。26.2で修正された。[文書: [Safari 26.2リリースノート](https://developer.apple.com/documentation/safari-release-notes/safari-26_2-release-notes)、報告: [295518](https://bugs.webkit.org/show_bug.cgi?id=295518)]
- Web Audioも、復帰後に無音になる不具合が報告された。26.2 Beta 3で直ったという報告はあるが、不具合票は開いたままである。[報告: [291892](https://bugs.webkit.org/show_bug.cgi?id=291892)]

## 3. オフラインと音声ファイル

### 3.1 Service Workerとキャッシュ

- Service WorkerとCache APIは、iOS Safari 11.3、Chrome for Android 40から使える。[文書: [MDN互換性データ](https://unpkg.com/@mdn/browser-compat-data@8.1.14/data.json)]
- ホーム画面Webアプリのデータは、Safariのデータと分離されている。[文書: [WebKitのトラッキング防止](https://webkit.org/tracking-prevention/)] そのため、Safariのタブで保存した音声がホーム画面アプリでも使えるとは考えない。**追加後に、ホーム画面から一度オンラインで開いて保存を終える必要がある。**[推論・要実機確認]
- 旅行前に準備を終えられるよう、「オフラインの準備完了」を画面で確かめられると安全である。[推論]
- 録音も音声の再生も、通信を必要とするという記述は見つからなかった。ただし「機内モードのホーム画面アプリで録音できる」と明記した公式文書もなかった。[要実機確認]

### 3.2 Range request

- Appleは、iOS向けの音声・動画を配るサーバーにRange requestへの対応を求めている。[文書: [Safari Web Content Guide](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/CreatingVideoforSafarioniPhone/CreatingVideoforSafarioniPhone.html)(更新が止まった古い文書)]
- WebKitは最初に先頭2バイトだけを要求し、206の応答を期待する。Service Workerが間に入る場合は、Service WorkerがRangeを処理する必要がある。[報告: [184447 コメント2](https://bugs.webkit.org/show_bug.cgi?id=184447#c2)(2018年)]
- 現在のWebKitには、サーバーが200で全体を返したときに部分応答を内部で作る処理がある。[ソース: [RangeResponseGenerator.mm](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/platform/network/cocoa/RangeResponseGenerator.mm)] 200でも再生できる場合があるということだが、Service Worker経由も含めて常に動くとは確認できていない。
- **Cloudflare Pagesは、Range requestにも200を返すと明記している。**[文書: [Cloudflare Pages: Serving Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/)] Appleの要件とは合わない。Workersの静的アセットについては、対応を明記した文書を見つけられなかった。
- Cloudflareのキャッシュを通したMP4がSafariで再生できない場合があることも、Cloudflareが説明している。[文書: [MP4 videos on iOS and Safari](https://developers.cloudflare.com/cache/troubleshooting/mp4-videos-on-ios-and-safari/)]

取りうる方法は次のとおり。

| 方法 | 利点 | 注意 |
| --- | --- | --- |
| Service WorkerでRangeに206を返す(Workboxの`workbox-range-requests`など) | `<audio src>`をそのまま使える | 事前に全体をキャッシュする。再生しながらのキャッシュはできない。`crossorigin`属性も必要とされる [文書: [Workbox](https://developer.chrome.com/docs/workbox/serving-cached-audio-and-video)] |
| `fetch()`で全体を取得し、Blob URLで再生する | サーバーのRange対応に左右されない。録音の再生と同じ仕組みになる | タップ前に読み込みを終えておく。メモリを使う。[推論・要実機確認] |

短いフレーズが約20個なら全体の容量は小さいので、どちらでも事前にすべて保存できる。[推論]

## 4. 録音を端末内に残す場合

残すかどうかは別のチケットで決める。ここでは条件だけをまとめる。

| | iOS | Android Chrome |
| --- | --- | --- |
| 容量の上限(1サイト) | 17以降、ブラウザではディスク全体の最大60%。ホーム画面Webアプリも同じ [文書: [WebKitの保存ポリシー](https://webkit.org/blog/14403/updates-to-storage-policy/)] | ディスク全体の最大60% [文書: [web.dev](https://web.dev/articles/storage-for-the-web)] |
| 使わない期間による削除 | **Safariのタブ:** 7日間操作がないと、IndexedDB、Service Workerとそのキャッシュなどが削除される。**ホーム画面Webアプリ:** 対象外 [文書: [WebKitのトラッキング防止](https://webkit.org/tracking-prevention/)] | 期間による削除の記載は見つからなかった |
| 容量不足による削除 | 使われていない順に、サイト単位でまとめて削除される [文書: [WebKitの保存ポリシー](https://webkit.org/blog/14403/updates-to-storage-policy/)] | 同じく、使われていない順にサイト単位で削除される [文書: [web.dev](https://web.dev/articles/storage-for-the-web)] |
| `navigator.storage.persist()` | 15.2以降。ホーム画面Webアプリかどうかなどで自動判定 [文書: 同上、[MDN互換性データ](https://unpkg.com/@mdn/browser-compat-data@8.1.14/data.json)] | 55以降。サイトの利用度、インストールの有無、通知の許可などで自動判定 [文書: [web.dev](https://web.dev/articles/persistent-storage)] |

- 7日の削除は、録音だけでなく**お手本のオフライン用キャッシュにも及ぶ**。タブで使う人は、出発前に準備しても、7日空くと現地で使えないおそれがある。[推論]
- ホーム画面Webアプリの除外には、`display`が`standalone`か`fullscreen`である必要があると、2021年にWebKit開発者が答えている。[報告: [232302](https://bugs.webkit.org/show_bug.cgi?id=232302)] iOS 26の「すべてWebアプリとして開く」方式での扱いは確認できなかった。
- 利用者がアプリやサイトのデータを削除すれば、録音も消える。書き込みは`QuotaExceededError`で失敗しうる。[推論、後半は文書: [WebKitの保存ポリシー](https://webkit.org/blog/14403/updates-to-storage-policy/)]
- iOS 27.3より前には、IndexedDBの`put()`が一意制約で失敗すると、元のレコードまで消える不具合があった。[文書: [Safari 27.3リリースノート](https://developer.apple.com/documentation/safari-release-notes/safari-27_3-release-notes)]

選択肢ごとの違い:

- **メモリだけに置く:** 容量、削除、保存した録音の管理を考えなくてよい。アプリを閉じると消え、OSに終了させられたときも消える。
- **IndexedDBなどに残す:** 後で聞き比べられる。削除の手段、容量不足の処理、消えることがあるという説明が必要になる。

## 5. 確認できなかったこと

- 上記の挙動すべての、実機での再現性と発生頻度
- 27.3での、起動ごとの許可確認、外部リンク後の拒否、録音後の音量と出力先。不具合票は開いたままだが、27.3での再検証は載っていなかった
- 27.2で雑音が解消したことの、Apple側の裏付け
- 26.2以降で、マイクのトラックが約2秒で終わる問題が続いているか
- ホーム画面アプリを追加した時点で、Safariのキャッシュが引き継がれないこと(分離の記述からの推論)
- Workersの静的アセットのRange対応
- LINEやInstagramなどのアプリ内ブラウザでの録音。今回は調べていない
- Apple Developer Forumsの関連スレッド([797987](https://developer.apple.com/forums/thread/797987)、[844826](https://developer.apple.com/forums/thread/844826))。自動アクセスが拒まれ、本文を読めなかった

## 6. 実機で確かめること

対象の目安: iOS 27.3、手に入れば26.x、Android Chromeの現行版。iOSでは、ホーム画面アプリとSafariのタブの両方で行う。WebKitのiOS 26.0シミュレーターではマイクのトラックがすぐ終了する報告があるため([299948](https://bugs.webkit.org/show_bug.cgi?id=299948))、シミュレーターで代用しない。

最優先(ホーム画面アプリ):

- [ ] 機内モードで起動し、お手本 → 録音 → 停止 → 聞き返しを10回続けて行える
- [ ] アプリを終了して開き直しても、同じ操作ができる
- [ ] 録音の前後で、お手本の音量と出力先(スピーカー、受話口)が変わらない
- [ ] 録音の頭と終わりが欠けない(5秒、30秒)
- [ ] 許可の確認が出る時点を記録する(再起動後、1分後、10分以上後、画面遷移後)

次に確認:

- [ ] 許可を拒否した後に、復帰できる
- [ ] 外部リンクを開いて戻り、1分以上と10分以上おいてから録音できる
- [ ] 録音停止直後の自動再生が許されるか
- [ ] 消音スイッチがオンのとき、お手本と録音が聞こえるか
- [ ] `audioSession.type`の指定あり・なしで、音量と出力先が変わるか
- [ ] Bluetoothイヤホン、有線イヤホンでの録音と再生
- [ ] 録音中の画面ロック、着信、アプリ切り替えからの復帰
- [ ] 追加直後にオフラインで開いたときの表示
- [ ] 公開先のCloudflareから、`curl --range 0-1`で音声が206と200のどちらで返るか。オンラインで初めて再生できるか
- [ ] `navigator.storage.persist()`の結果
- [ ] Androidで、録音後の再生音量と、録音の長さの表示
