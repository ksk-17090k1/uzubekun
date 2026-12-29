---
name: code-diff-visualization
description: Visualize code diffs in a horizontal tree structure
disable-model-invocation: true
---

現在checkoutしているブランチを確認してください。
確認したブランチでのcommit内容とstagedとworking directoryの差分を元に以下を行って

エントリーポイントからusecase層で呼ばれるAPIのうち、どの部分に変更が入ったかをhtmlで横向きの木構造で可視化して
usecase層で呼ばれるAPIより深いAPIは対象外として
before/afterが分かるように木は2つ縦向きに並べて。削除されたAPIは赤、追加されたAPIは青、変更されたAPIは緑で表示して
afterはnodeにホバーすると変更/作成内容が表示されるようにして
