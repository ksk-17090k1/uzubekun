---
name: pr-review
description: Review a pull request
disable-model-invocation: true
---

レビューすべき観点は以下です。

- 機能にバグが無いか
- セキュリティ上の問題がないか
- パフォーマンス上の問題がないか
- 新たに発生するコストが現在もしくは10年後を見据えて妥当か
- 他のコードのスタイルと一貫性があるか
- README.mdなどのdocsに更新が必要か
- AGENTS.mdのルールに従っているかは別セッションでレビューするのでこのセッションではスコープ外とします

Skillツールで `pr-review-base` を呼び出し、その手順に従ってレビューしてください。
