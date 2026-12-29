---
name: pr-review-base
description: Base review for a pull request
disable-model-invocation: true
---

現在checkoutしているブランチを確認して
確認したブランチでのcommit内容とstagedとworking directoryの差分を元に実装レビューをして

レビューは与えられた観点をもとに行って

レビューする際には、以下の prefix(接頭辞)を付けましょう

- [🚨must] → かならず変更してね
- [💡imo] → 自分の意見だとこうだけど修正必須ではないよ(in my opinion)
- [🔍nits] → ささいな指摘(nitpick)
- [❓ask] → 質問
- [📝fyi] → 参考情報

レビュー項目は後の議論がしやすいように数字の連番をつけましょう
