# ウズベク語(uz-UZ)の合成音声の候補と利用条件

確認日: 2026-12-29(以下の出典はすべてこの日に確認)。対象: Issue #3。

音声は1つも生成・ダウンロードしておらず、発音の良し悪しは評価していない。規約の読み取りは法的助言ではない。どの声を使うかは、試聴のチケットで決める。

## 結論

- **公式にウズベク語に対応し、生成音声の利用条件も読めるもの**: Azure Speech(有料のS0)、ElevenLabs(有料プラン)、Gemini API、VoiceLab / Aisha AI(ウズベキスタン)。Yandex SpeechKitも対応するが、音声ファイルの配布条件が読み切れない。
- **非対応、または一覧にないもの**: Amazon Polly、Google Cloud Text-to-Speech、OpenAI。
- **Azureは無料枠(F0)に注意**。音声の利用を認める条項は「有料枠の顧客のみ」が対象。S0で作っても、約20フレーズなら数円から数十円。
- **ElevenLabsの無料プランは非商用限定で、公開時にクレジット表記が必要**。有料プランで作った音声は、解約後も使える。
- **公開モデルで条件が緩いもの**: Gapiring v2(CC BY 4.0、表記が必要)、Silero `v5_cis_base`(MIT)。Meta MMSはCC BY-NC 4.0で、文字もキリル文字のみ。
- **端末内蔵の読み上げは前提にできない**。AppleのiOS読み上げ機能の対応言語にも、AndroidのTalkBackの対応言語にも、ウズベク語はない。
- **既存の録音素材で約20フレーズをそろえるのは難しい**。CC0の録音はあるが、見つかったものは単語中心か、多数の話者による読み上げデータだった。

## 比較表

費用は1フレーズ約30文字、20フレーズで約600文字、作り直しを含めて12,000文字と仮定した試算。

| 候補 | ウズベク語 | 声 | 速さの調整 | 文字 | 保存・公開 | 12,000文字の費用 |
|---|---|---|---|---|---|---|
| Azure Speech S0 | 対応(uz-UZ) | Madina(女)、Sardor(男) | SSMLで0.5〜2倍 | ラテン文字 | 有料枠は商用も含め利用可。再配布への直接の言及はない | 約$0.18 |
| Azure Speech F0 | 同上 | 同上 | 同上 | 同上 | **利用を認める条項の対象外** | $0(月50万文字まで) |
| ElevenLabs(有料) | v3、v4系が対応 | 多数 | 0.7〜1.2倍(v4での可否は未確認) | 記載なし | 商用可。解約後も継続可 | $6/月のStarter、または約$0.96(API単価) |
| ElevenLabs(無料) | 同上 | 同上 | 同上 | 記載なし | 非商用のみ、クレジット必須 | $0(月1万クレジット) |
| Gemini API(3.8 Flash TTS) | 対応(Northern Uzbekと明記) | 標準の声+拡張ライブラリ | 指示文でペースを指定 | 記載なし | Googleは所有権を主張しない。利用者の責任で使う | 数円(下記) |
| VoiceLab / Aisha AI | 対応 | Aisha APIはGulnozaの1種 | 0.5〜2.0 | 例文はラテン文字 | 標準の声は個人・商用とも可 | 12,000 UZS |
| Yandex SpeechKit | 対応(uz-UZ) | nigora、zamira、yulduz(すべて女) | 未確認 | 記載なし | 規約の範囲で利用可。配布条項の解釈に不明点 | 約$0.13(v1) |
| Gapiring v2(公開モデル) | 対応 | f1(女)、m1(男) | slow / fast | ラテン文字。キリル文字は変換 | CC BY 4.0。商用可、表記が必要 | $0(手元で実行) |
| Silero `v5_cis_base`(公開モデル) | 対応 | uzb_saida | SSML対応 | ラテン文字とキリル文字 | MIT | $0(手元で実行) |
| Meta MMS(公開モデル) | 対応 | 1種 | 未確認 | **キリル文字のみ** | **CC BY-NC 4.0** | $0(手元で実行) |
| Amazon Polly | 非対応 | - | - | - | - | - |
| Google Cloud TTS | 一覧になし | - | - | - | - | - |
| OpenAI | 一覧になし | - | - | - | - | - |

## 商用サービス

### Azure Speech

- uz-UZは「Uzbek (Latin, Uzbekistan)」として載り、声は `uz-UZ-MadinaNeural` と `uz-UZ-SardorNeural` の2種。どちらも**音素指定と独自辞書は使えない**ため、誤読しても発音記号では直せない。[対応言語](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts)
- 速さはSSMLの `prosody` で元の0.5〜2倍の範囲。[SSMLの声の設定](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-synthesis-markup-voice)
- 製品条項は、標準の声の出力を商用も含めて使えると定めるが、対象は有料枠の顧客だけ。出力を競合製品の開発や学習に使うことは禁止。音声ファイル単体の再配布と、解約後の扱いには触れていない。[製品条項](https://www.microsoft.com/licensing/terms/productoffering/MicrosoftAzure/MCA)
- Microsoft Q&Aには、S0で一度生成してアプリに同梱する使い方は対象になるという回答がある。ただし回答者はコミュニティのモデレーターで、公式の確約ではないと自ら断っている。[Q&A](https://learn.microsoft.com/en-us/answers/questions/6092934/confirmation-request-distributing-generated-audio)
- 別のQ&Aでは、F0で作った音声は後からS0に上げても対象にならないと説明されている(これもコミュニティの回答)。[Q&A](https://learn.microsoft.com/en-us/answers/questions/6085784/commercial-use-of-azure-ai-speech-free-tier-f0-neu)
- 行動規範は、合成音声であることを利用者に開示するよう求める。[行動規範](https://learn.microsoft.com/en-us/legal/ai-code-of-conduct)
- 料金は東日本リージョンのS1 Neuralで100万文字$15([価格API](https://prices.azure.com/api/retail/prices?$filter=serviceName%20eq%20'Foundry%20Tools'%20and%20armRegionName%20eq%20'japaneast'%20and%20skuName%20eq%20'S1'))。F0は月50万文字まで無料([料金表](https://azure.microsoft.com/en-us/pricing/details/speech/))。

### ElevenLabs

- ウズベク語はEleven v3、v3 Conversational、v4、v4 Turboの対応一覧にある。Multilingual v2とFlash v2.5にはない。[モデル一覧](https://elevenlabs.io/docs/overview/models)
- 無料利用者は非商用に限られる。出力の権利は利用者に残る。[利用規約(2026-10-09更新)](https://elevenlabs.io/terms-of-use)
- 無料プランの音声を公開するときは、タイトルに「elevenlabs.io」などの表記が必要。有料期間中に作った音声は期限なく商用利用できる。ただしベータ版の機能で作った音声は、商用にも本番環境にも使えない。[ヘルプ](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform)
- 速さは0.7〜1.2の範囲。[ベストプラクティス](https://elevenlabs.io/docs/overview/capabilities/text-to-speech/best-practices)
- 無料プランは月1万クレジット、Starterは月$6(初月$1の表示あり)。[料金](https://elevenlabs.io/pricing) APIの単価はv3とv4が1,000文字$0.08。[API料金](https://elevenlabs.io/pricing/api)

### Google

- **Gemini API**: Gemini 3.8 Flash TTSと3.8 Flash-Lite TTSの対応表に「Northern Uzbek」がある。言語は自動で判定され、話し方やペースは指示文で変える。[音声生成](https://ai.google.dev/gemini-api/docs/speech-generation)
- 生成物についてGoogleは所有権を主張しない。利用の責任は利用者にある。無料枠では入力と出力がサービス改善に使われる。[追加規約](https://ai.google.dev/gemini-api/terms)
- 3.8 Flash TTSは無料枠あり。有料は音声10秒あたり$0.00225、2027-01-01からは$0.0045。20フレーズを各3秒として60秒なら、2027年の単価でも約$0.03。[料金](https://ai.google.dev/gemini-api/docs/pricing)
- **Google Cloud Text-to-Speech**: 声の一覧にも、Cloud版Gemini-TTSとChirp 3 HDの言語一覧にも、uz-UZはない。[声の一覧](https://docs.cloud.google.com/text-to-speech/docs/list-voices-and-types)、[Gemini-TTS](https://docs.cloud.google.com/text-to-speech/docs/gemini-tts)、[Chirp 3 HD](https://docs.cloud.google.com/text-to-speech/docs/chirp3-hd)

### VoiceLab / Aisha AI(ウズベキスタン)

- Aisha AIはタシケントの会社で、サイトには「by voicelab」とあり、アプリの入口はVoiceLabになっている。[Aisha](https://aisha.group/en/tts-uzbek)
- Aisha APIのウズベク語の標準の声は `Gulnoza` の1種。速さは0.5〜2.0、雰囲気は4種。[APIの説明](https://aisha.group/en/api-documentation/text-to-speech) 製品ページには男女を選べるともあり、APIの説明と食い違う。
- 1文字1 UZSの従量課金。[料金](https://aisha.group/en/pricing)
- VoiceLabの規約(2026-12-21更新)は、標準の声で作った音声を個人でも商用でも使えると明記する。購入分は原則返金されない。[利用規約](https://voicelab.uz/terms) この規約がAisha APIで作った音声にも及ぶかは未確認。

### Yandex SpeechKit

- uz-UZの声はnigora、zamira、yulduzの3種で、すべて女性。[声の一覧](https://aistudio.yandex.ru/docs/en/speechkit/tts/voices.html)
- ウズベク語でも音素指定が使える。Azureにはない、誤読を直す手段になる。[音素一覧](https://yandex.cloud/en/docs/speechkit/tts/markup/tts-supported-phonemes)(検索結果の抜粋で確認。本文は開いていない)
- 規約は、生成物を規約と法令の範囲で使えるとする。一方、サービスの複製や配布には事前の同意を求めており、音声ファイルの配布がこれに当たるかは明記がない。[規約](https://yandex.ru/legal/cloud_terms_speechkit/en/)
- v1は100万文字あたり約$11(税別)。[料金](https://aistudio.yandex.ru/docs/en/speechkit/pricing.html)

### 非対応のもの

- **Amazon Polly**: 対応言語の一覧にウズベク語はない。[対応言語](https://docs.aws.amazon.com/polly/latest/dg/supported-languages.html)
- **OpenAI**: 音声合成の対応言語の一覧にウズベク語はない。[音声合成ガイド](https://developers.openai.com/api/docs/guides/text-to-speech)

## 公開モデル

| モデル | ライセンス | 要点 |
|---|---|---|
| [Gapiring v2](https://huggingface.co/islomov/gapi-uz-gapiring-v2) | モデルと声はCC BY 4.0、コードはMIT | 商用可と明記。CPUやブラウザで動く。`pace="slow"` がある |
| [Silero `v5_cis_base`](https://github.com/snakers4/silero-models) | [MIT](https://github.com/snakers4/silero-models/blob/master/LICENSE_CIS) | 声は `uzb_saida`。アクセント位置を手で付ける版と不要な版がある |
| Silero `v5_cis_ext`(同上) | **非商用(CC BY-NC)** | 声は `uzb_anora` と `uzb_dilnavoz` |
| [Lison Navoiy TTS](https://huggingface.co/aisha-org/navoiy-tts) | Apache-2.0 | Aisha AIが公開。CosyVoice2の実行環境が別に必要 |
| [Uzbek TTS Chatterbox LoRA](https://huggingface.co/UAzimov/Uzbek-tts-chatterbox) | MIT | ラテン文字。アポストロフィはASCIIの `'` にそろえる必要がある |
| [MMS-TTS](https://huggingface.co/facebook/mms-tts-uzb-script_cyrillic) | **CC BY-NC 4.0** | キリル文字のみ |
| [F5-TTS Uzbek](https://huggingface.co/mrmuminov/f5-tts-uzbek) | **CC BY-NC 4.0** | 音の抜けや置き換わりがあると自ら記載 |
| [MMSの追加学習版](https://huggingface.co/MuzaffarSharofitdinov/mms-tts-uzbek-girl-voice_cyrillic) | CC BY 4.0と表示 | **元のMMSがCC BY-NC**なので、表示どおり使えるか疑わしい |

- Sileroのリポジトリ全体の表示はCC BY-NC 4.0で、MITなのは `v5_cis_base` 系。ウズベク語の声 `uzb_0` を含む `v5_turkic` は、個別のライセンス表示を見つけられなかった。
- 無料の非営利アプリなら非商用ライセンスでも使える余地はある。ただし「非商用」の範囲や、モデルのライセンスが生成音声に及ぶかは解釈が分かれる。
- 声の複製(ボイスクローン)型のモデルでは、参照する声の持ち主の許可も別に必要になる。

## 端末内蔵の読み上げ(Web Speech API)

- 使える声はブラウザと端末しだいで、仕様は特定の言語を保証しない。[Web Speech API](https://webaudio.github.io/web-speech-api/)
- iOS: VoiceOver、Live Speech、読み上げの対応言語にウズベク語はない(カザフ語はある)。[iOSの機能別対応状況](https://www.apple.com/ios/feature-availability/)
- Android: TalkBackの対応言語にウズベク語はない。[TalkBackの対応言語](https://support.google.com/accessibility/android/answer/11101402?hl=en) Google製の読み上げエンジン自体の公式な言語一覧は見つからなかった。

## ウズベク語話者の録音素材

| 素材 | ライセンス | 約20フレーズへの向き不向き |
|---|---|---|
| [Lingua Libre(Wikimedia Commons)](https://commons.wikimedia.org/wiki/Category:Lingua_Libre_pronunciation-uzb) | 298件すべてCC0 | 話者は2人。ほぼ単語で、`yaxshi` などはあるが会話フレーズはない |
| [Common Voice 28.0 Uzbek](https://mozilladatacollective.com/datasets?q=uzbek) | CC0 1.0 | 5.28 GB。多数の話者による文の読み上げ。目的の文があるかは未確認 |
| [Uzbek Speech Corpus](https://issai.nu.edu.kz/uzbek-asr/) | CC BY 4.0 | 話者958人。音声認識用 |
| [FLEURS](https://huggingface.co/datasets/google/fleurs) | CC BY 4.0 | uz_uzあり。音声認識用の文の読み上げ |
| [Tatoeba](https://tatoeba.org/en/audio/index/uzb) | - | ウズベク語の音声は0件 |

## アカウントなしで試聴できる公式ページ

ページと再生ボタンの有無だけを確認した。再生はしていない。

- **Azure**: [音声ギャラリー](https://speech.microsoft.com/portal/voicegallery)。言語で「ウズベク語 (ウズベキスタン)」を選ぶと、サインインなしでMadinaとSardorが再生ボタン付きで出る。聞けるのは用意された見本。
- **ElevenLabs**: [ウズベク語のページ](https://elevenlabs.io/text-to-speech/uzbek)。DavronbekやMirzaevなどの声が並び、再生ボタンがある。
- **Gapiring v2**: [デモ](https://huggingface.co/spaces/islomov/gapi-uz-gapiring-v2)。ブラウザに117 MBのモデルを読み込んで、任意の文を試す形。[モデルのページ](https://huggingface.co/islomov/gapi-uz-gapiring-v2)に見本もある。
- **Navoiy TTS**: [見本の音声ファイル](https://huggingface.co/aisha-org/navoiy-tts/tree/main/demo)。
- **Chatterbox LoRA**: [モデルのページ](https://huggingface.co/UAzimov/Uzbek-tts-chatterbox)に「Assalomu alaykum」を含む見本がある。

## 選ぶときの論点

- **誤読を直せるか**: Azureのウズベク語は音素指定も独自辞書も使えない。Yandexは音素指定に対応する。ほかは、綴りの工夫や作り直しで対応することになる。
- **条件の明確さ**: 保存と公開について最も直接に書いているのは、ElevenLabsの有料プランとVoiceLab。Azureは利用可と書くが、再配布には触れていない。
- **表記の要否**: Gapiring v2はクレジット表記が必要。AzureとOpenAIは合成音声であることの開示を求め、ElevenLabsとVoiceLabも誤解を招く場合の開示を求める。アプリに「合成音声です」と書いておけば、どれを選んでも対応しやすい。
- **正しさの確認**: どの提供元も発音の正しさは保証しない。ウズベク語話者に確認してもらう方法は、別に決める必要がある。

## 未確認の点

- 各候補の発音の質。
- Azure: 音声ファイル単体の再配布と、解約後の継続利用。条項に明記がない。キリル文字を入力できるか。
- ElevenLabs: v4がベータ版の扱いかどうか(モデル一覧にベータの表示は見当たらない)。v4で速さの設定が効くか。
- Gemini、ElevenLabs、Yandex: ラテン文字とキリル文字の両方を入力できるか。
- VoiceLabの規約がAisha APIの音声にも及ぶか。日本から支払えるか。
- Yandex: 静的ファイルとしての配布の可否、日本からの契約と支払い。文書サイトの一部は自動アクセスを拒否したため、要約取得で確認した。
- [Muxlisa AI](https://uzinfocom.uz/projects/muxlisa-ai-uz-latin-3)(UZINFOCOM): 公式サイトmuxlisa.uzに接続できず、音声合成の声、料金、規約を確認できなかった。
- [UzbekVoice](https://uzbekvoice.ai/): ページから本文を取得できず、提供内容を確認できなかった。
- Android: Google製エンジンや端末メーカー製エンジンの対応。実機で `speechSynthesis.getVoices()` を見れば分かる。
- 公開モデル: 学習データの権利処理と、声の持ち主の許可。モデルの説明だけでは確かめられない。
