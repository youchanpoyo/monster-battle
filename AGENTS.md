# もんすたーばとる — Codex開発入口
この非公開リポジトリは CODEX-HANDOVER-01 の検証済み引き継ぎパッケージです。ゲーム本体は未実装です。
1. 最初にリポジトリルートで `python3 bootstrap.py` を実行し、全56分割のSHA-256検証・展開・素材整合性検証を行う。外部通信も追加依存も不要。
2. `monster-battle/` に移動し、そこにある AGENTS.md、README.md、HANDOVER.md、SPECIFICATION.md 全文、TASKS.md、docs/DECISIONS.md、docs/KNOWN_ISSUES.md、licenses/ を読む。以降その階層が開発ルート。
3. TASKS.md の P0 受け入れ監査を行い、検品レンダラーの実ブラウザ動作を確認。結果と未検証事項、次の実装計画を日本語で報告。ゲーム実装はユーザー承認後。
4. 初回の非公開リポジトリ登録のみ承認済み。一般公開・GitHub Pages・新規画像生成・ゲーム実装・追加リモートpushは別途明示承認が必要。過去の完全ZIP原本は変更しない。
5. 既存の展開済みフォルダを上書きしない。作業中の変更を保持する。復元時の件数・テスト結果を報告する。
