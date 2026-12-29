## Agent skills

### Issue tracker

Issues and specs are tracked in GitHub Issues (`ksk-17090k1/uzubekun`) via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Git workflow

Commit and push directly to `main`. Feature branches and pull requests are not required.

## プロジェクト概要

- README.md を参照

## コード編集時のルール

- 実装を終えたら関係するCI(.github/配下)を実行すること
- git push, git commitは明示的に指示されない限り禁止

## コード規約

- レイヤードアーキテクチャ+DDDを採用(Golangは対象外)
- コメントは読めば分かることは書かず、なぜそうしているのかを書く
- コメントを5行以上書かないようにする。コードで表現するか文をシンプルにまとめる
- 典型的なOOPではなく程よく関数型の良い部分を取り入れる
- 振る舞いは関数名か中間変数により切り出す。名前の無い式を連ねて可読性が落ちることは避ける
- 設計や命名は驚き最小の原則(Principle of least astonishment)を重視する
- 値はimmutableにする. mutableにしてよいのは関数内で作り関数の外から変更が観測されない値だけ
- コードの可読性やシンプルさを上げられる場合は少しの重複は問題ない
- CQRSを上手く活用する。readとwriteは同じドメインモデルでなくても良い
- Optional型や欠損値とのunionは型が複雑になるので避けられる場合は避ける. デフォルト値で回避できるならそうする
- publicな関数/メソッドは実装詳細ではなくふるまいを定義する
- ディレクトリ名が提供する文脈をファイル名で繰り返さない
- docString, jsdoc, doc commentは処理概要(実装詳細ではなく振る舞い)を簡潔に書く
  - 処理概要は1~2行で簡潔に書く。長くなる場合や処理内容が複雑な場合は日本語で書く
- エラー内容は英語で書く。コメントは10文字程度なら英語で、それ以上なら日本語で書く
- ifよりEnumとmatchを積極的に使う。defaultはNever型で検知し例外を発生させる
  - 単独のifでmatchを使うと他が全てpassになるケースはifを使って良い

## レイヤ別規約

### ドメイン層

#### ディレクトリ構造

以下はレイヤードアーキテクチャを採用した場合。Go等はフラットな構造を採用する場合は適宜読み替える

- サブドメイン(`registration`, `order`など)でディレクトリやファイルを切る
  - サブドメインはドメインの語彙でありかつ同時に変更する箇所が密集しやすい命名を採用する
  - ただし同時に変更する箇所を密集させすぎてドメインオブジェクトがサブドメインごとに散らばることは避ける

悪い例：

```text
registration/user.py
email_change/user.py
suspension/user.py
```

- 以下のようなサブドメインでの分割とドメインロジックの共通化の折衷案となるディレクトリ構成を意識する

```text
user/
├── user.py
├── email.py
├── status.py
│
└── registration/
    ├── rules.py
    └── register.py
```

### ユースケース層

- usecaseには単独でも業務的に意味のある処理を並べる（読み込み→判定→保存→通知など）

## ロギング

- 構造化ログを使用する
- Observability 2.0のwide eventsの考え方を重視する
- INFOログはAPIサーバであれば1リクエスト1ログ、バッチであれば1処理1ログを基本とする
- ロジックの深い箇所からwide eventsに値を渡すにはGoのContextのような実装を用いる
- ログにはTrace IDを含める。加えてAPIサーバであればリクエストID、バッチであればExecution IDを含める
- ログレベルはlocal環境はDEBUG、stgとprdはINFOとする
- 機密情報はログに含めない

## TypeScript/JavaScriptの書き方

- Anyは使用禁止
- as const, readonlyを積極的に使う
- アロー演算子を積極的に使う
- TypeScript Programmerらしい書き方にする。Javaのように書かない

## テストコードの書き方

### 全般

- 書籍「Unit Testing Principles, Practices, and Patterns」の考え方に従う
- テストの関数やメソッドの命名は`delivery_with_a_past_date_is_valid()`のように自然な英語で書く
  - docString, jsdoc, doc commentに命名の和訳を日本語で書く
- テストコードはシンプルにする
  - Object Mother(`a_user()`など)は組み立てが複雑なオブジェクトに使う。複雑でない場合は可読性の高いリテラルで書く
- テストは少なくする
  - 複雑さもドメイン上の重要さも低いコードはテストしない。退行を防ぐ価値が保守コストに見合わないため
    - テストしないことは理由とともに実装コード側にコメントで残す
  - 何の退行も防がないテストは書かない
  - ログのテストは原則不要。ドメインとして重要な場合のみ検証する
  - 下流のテストで検証している項目は上流のテストでは検証しない
    - controller層を最上流とし、usecase -> infrastructure -> domainの順に下流とする
- 外部依存の扱い
  - 管理下にある依存とはファイルシステムやRDBなど、ローカルで再現できる外部システムのことをいう
    - この依存は実物でテストする
  - 管理下に無い依存とは外部APIや通知システムなど、ローカルで再現できないか意図せず変更されうる外部システムのことをいう
    - この依存はInMemoryのクラスに置き換えてテストする
    - 可能であれば実物を使ったテストも書く
      - このテストはCIには加えず環境変数(例: `RUN_CLOUD_INTEGRATION_TESTS`)などでON/OFFを切り替えられるようにする
      - 数は極力少なくする
- domain層のテスト
  - テスト対象は原則usecase層から呼ばれるAPIに限定する
  - usecase層から呼ばれていなくても直接テスト可能な例外は以下。例外に該当するテストを書く場合はテストコード側にコメントを残す
    - Objの不変条件
    - Rule, Policy, Specificationなどドメインルールを独立した単位に切り出したAPI
    - usecase層からテストすると過度に複雑になるため、その部分を仕様の安定した抽象に切り出したAPI
  - 網羅的に書く
  - パラメータ化テストは積極利用すべきだが検証する振る舞いは1つに限定する
- usecase層のテスト
  - controller層から呼ばれるAPIのみテスト対象とする
  - 理想的なusecaseはdomainを組み立てるだけなので疎通のみを確認すれば良い
    - happy pathを組み合わせて極力少ないテストケースで管理下にある依存と管理下にない依存の全ての疎通を検証する
    - 通知系は疎通のみ、DBへの永続化したデータの確認まで行うこと
  - 残念ながら複雑なロジックをもつ場合は、検証するテストケースはhappy pathのケースとは分離する
- infrastructure層のテスト
  - usecase層のテストで検証するので基本的に作らない
  - 複雑なクエリなど、infra層にusecase層のテストで検証すると過度に複雑になるロジックがある場合は例外的に以下の方針で作成する
    - 依存が管理下にある依存であればusecase層から呼ばれるAPIのテストを作る
    - 依存が管理下にない依存であれば依存の最小部分をInMemoryで実装することでロジックと分離しusecase層から呼ばれるAPIをテストする
      - ロジックが分離出来ない場合は実物を使ったテストを可能なら書く
    - 例外に該当することをテストコード側にコメントを残す
- controller層のテスト
  - エントリーポイントから呼ばれるAPIのみテスト対象とする
  - 理想的なcontrollerは入力validationとusecaseを組み立てるだけなのでテストは少数で良い
  - レスポンスのstatus codeの種類ごとに1ケースを基本とする
    - 認証やリクエストの変換などcontroller層が判定するものは、controller層のテストで検証する

## フロントエンドの書き方

- CSSはHeydon PickeringとAndy Bellの「EVERY LAYOUT」の考え方に従う
