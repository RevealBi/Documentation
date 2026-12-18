import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# リリース ノート

## プレビュー

### 新機能

- **データ グリッドの列で、値を画像として表示できるようになりました**。値が絶対 `http`/`https` URL または `data:image` URL であるテキスト フィールドで、フィールド設定の **[表示]** タブ (このリリースより前は **[リンク]**) を開き、**[表示方法]** を **[画像]** に設定します。列ごとに、画像のサイズ (行の高さに合わせる、または 16 ～ 400 px のカスタム サイズ)、フィット、角の丸み、フィールド値を含めることができる代替テキストを設定できます。画像をクリックすると、拡大プレビューが開きます。詳細については、[画像列](https://help.revealbi.io/ja/user/chart-types/grid-chart/#画像列)を参照してください。
- **サーバー側の PDF、PowerPoint、画像のエクスポートに、画像列の画像が埋め込まれるようになりました**。サーバーは各画像をデータ ソース プロバイダー経由でダウンロードします。プロバイダーは、データ ソースの `Id` が `__RevealExportImage:` で始まる `RVWebResourceDataSourceItem` として画像を受け取り、許可、変更、または拒否できます。データ ソース プロバイダーがない場合、サーバーはデータ内のすべての画像 URL をダウンロードするため、信頼する画像ホストのみを許可してください。[行レベル セキュリティ](https://help.revealbi.io/ja/web/row-level-security/)で推奨しているように、認識しない項目に対してプロバイダーが例外をスローする場合は、先に画像の項目を処理してください。そうしないと、画像はエクスポートされません。ダッシュボードの **[エクスポート]** メニューからのエクスポートでは、リモートの画像は URL として表示されます。詳細については、[エクスポートでの画像列](https://help.revealbi.io/ja/web/server-export/#image-columns-in-exports)を参照してください。
- エクスポート構成の `MaxConcurrentImageDownloads` は、すべてのエクスポートでサーバーが同時にダウンロードする画像の数を制限します (デフォルトは 4)。`RVWebResourceDataSource` の新しい `RefuseRedirects` プロパティを使用すると、Web リソースのダウンロードはリダイレクトをたどらずに失敗します。エクスポートの画像のダウンロードでは `true` に設定されます。
- Java SDK が、Reveal サーバーの動作停止 (たとえば、メモリ不足のためにオペレーティング システムがエンジン プロセスを終了した場合) を報告するようになりました。`IRevealServer.getStatus()` は `RUNNING`、`FAILED`、または `SHUT_DOWN` を返し、失敗の場合はその理由も返します。`IRevealServer.getTermination()` はサーバーの実行が停止すると完了します。SDK はエンジンを再起動しません。アプリケーションの[ヘルス チェック](https://help.revealbi.io/ja/web/java-health-check/)で障害を報告し、プラットフォームがアプリケーションを再起動するようにしてください。
- **編集モードでダッシュボード フィルターの順序を変更できるようになりました**。フィルターのメニュー (**[左に移動]**、**[右に移動]**、**[先頭に移動]**、**[最後に移動]**)、**Ctrl + Shift + 左矢印キー**、**右矢印キー**、**Home**、**End** (macOS では **Cmd** も使用可能)、またはフィルターのドラッグで移動します。どのフィルターがどのフィルターにカスケードするかは順序によって決まるため、移動により、フィルターに表示されなくなった選択値が削除される場合があります。`RVDashboard.filters` は新しい順序に従い、`RVDashboard.onFiltersChanged` は移動ごとに発生します。詳細については、[ダッシュボード フィルターの移動](https://help.revealbi.io/ja/user/filters-dashboard/#reordering-dashboard-filters)を参照してください。

### 改善

- データ グリッドで 1 行おきに網かけが表示されるようになり、列の多いグリッドでも行を目で追いやすくなりました。網かけはデフォルトで有効で、色はグリッドがテーマの行の背景から決定します (ライト テーマではより暗く、ダーク テーマではより明るくなります)。無効にしたり色を変更したりする設定はありません。条件付き書式の背景が設定されたセルは、その背景を保持します。PDF および画像のエクスポートにも網かけが表示されます。詳細については、[行の網かけ](https://help.revealbi.io/ja/user/chart-types/grid-chart/#行の網かけ)を参照してください。
- ASP.NET SDK のパッケージ (`Reveal.Sdk.AspNetCore`、`Reveal.Sdk.Data`、`Reveal.Sdk.Data.*` データ ソース パッケージ、および `Reveal.Sdk.Cache.Redis`) に、.NET 8 ビルドに加えて .NET 10 ビルドが含まれるようになりました。.NET 10 をターゲットとするプロジェクトは自動的にこのビルドを使用し、.NET 8 プロジェクトは変更なしで引き続き動作します。
- Java および Node.js SDK のエンジンが .NET 10 で実行されるようになりました。エンジンには独自のランタイムが含まれているため、引き続きインストールするものはありません。

### 重大な変更

#### Java および Node.js
- Linux では、.NET 10 と同様に、エンジンに glibc 2.27 以降 (たとえば Ubuntu 18.04 以降) が必要になりました。Ubuntu 16.04 など、glibc がそれより古いディストリビューションでは、エンジンを起動できなくなりました。

#### Node.js
- Node.js SDK には Node.js 22.12 以降が必要になりました。エクスポート用に Chromium をダウンロードして起動するライブラリが、この版を必要とするためです。Node.js 16.13 から 22.11 では、Yarn 1 がエンジン エラーでインストールを停止し、`engine-strict=true` の npm も同様に停止します (`EBADENGINE`)。通常の npm は警告付きでインストールします。ほとんどのバージョンでは、その後アプリケーションが起動しません: `require('reveal-sdk-node')` が、エクスポートを使わなくても `Error [ERR_REQUIRE_ESM]: require() of ES Module ... not supported` で失敗します。Node.js 22.12 以降 (22、24、26) にアップグレードしてください。すぐにアップグレードできない場合は、以前の `reveal-sdk-node` バージョンを `^` や `~` なしで正確に固定してください。

#### ASP.NET
- .NET 10 プロジェクトでは、`Reveal.Sdk.AspNetCore` が `Microsoft.AspNetCore.Mvc.NewtonsoftJson`、`Microsoft.Extensions.Hosting`、`Microsoft.Extensions.ObjectPool` のバージョン 10.0.0 以降に依存するようになりました。これらのいずれかの古いバージョンを参照している .NET 10 アプリケーションはビルドできなくなり、`error NU1605: Detected package downgrade` で失敗します。参照を 10.0.0 以降に更新するか、削除してください。.NET 8 プロジェクトは影響を受けません。

### バグ修正

#### Java

- エンジン プロセスの停止後、サーバーはすべてのリクエストに 503 を返していましたが、アプリケーションがそれを検出する方法がなかったため、ヘルス チェックは正常と報告し続けていました。現在は `IRevealServer.getStatus()` で障害を報告します。
- サーバー側エクスポートがサーバーで失敗した場合、`ExportException` がスローされるようになりました。以前は、ファイルを書き込む `export` および `exportTo...` メソッドが、ファイル パスの代わりにエラー テキストを返していました。返されたパスを確認している場合は、[サーバー エクスポート](https://help.revealbi.io/ja/web/server-export/?code=java#例-サーバーでのエクスポート)の例のように、代わりに例外を処理してください。

#### Node.js

- Node.js 24.16、24.17、26.1 以降で、Chromium がないマシンでの最初のエクスポートが "Chromium download finished" の後にハングしなくなりました。

## 2.3.2 (November 12, 2026)

### 改善

- ASP.NET および Java SDK のサーバー側エクスポートで Playwright 1.64.1 を使用するようになりました。Playwright 1.64.1 には、[2026 年 10 月の Node.js セキュリティ修正](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases)を含む Node.js 24.22.1 が同梱されています。
- Redis キャッシュと MongoDB のパッケージに XML ドキュメントが含まれるようになり、IDE で API の説明が表示されます。

### 重大な変更

#### すべてのプラットフォーム
- 新しいデータ エンジンが有効で、レガシ キャッシュが無効になっている場合 (直接無効にした場合、またはキャッシュの暗号化を有効にした場合)、サーバーの起動が失敗するようになりました。新しいエンジンにはレガシ キャッシュが必要です。このリリースより前は、このようなサーバーも起動しましたが、日付をタイムゾーンに変換する表示形式や `applyTimeZone()` を使用する表示形式は失敗していました。レガシ キャッシュを有効のまま (既定値) にするか、クライアントとサーバーの両方で新しいエンジンを無効にしてください。

#### ASP.NET および Java
- 同梱の Node.js 24 には macOS 13.5 以降が必要なため、macOS 11.0 から 13.4 ではサーバー側エクスポートが動作しなくなりました (Node.js 移行ガイドの [Platform support](https://nodejs.org/en/blog/migrations/v22-to-v24) を参照)。これらの macOS バージョンでエクスポートを続けるには、Node.js 22 をインストールし、サーバー プロセスの起動前に環境変数 `PLAYWRIGHT_NODEJS_PATH` にその `node` バイナリのパスを設定してください。Java の場合は Java プロセスに設定します。SDK がエンジンに引き継ぎます。

#### ASP.NET
- 1.64.1 より古い `Microsoft.Playwright` も参照しているアプリケーションは、`error NU1605: Detected package downgrade` でビルドできなくなりました。参照を 1.64.1 以降に更新するか、削除してください。

### バグ修正

#### すべてのプラットフォーム
- ページングされたグリッドの列フィルターが、名前にスペースを含むフィールドで動作するようになりました。以前は、フィルター値の一覧が空のままで、サーバーは "Field not found" を返していました。
- Snowflake で、データベースで実行される整数の除算の合計が、行ごとに小数点以下 6 桁に丸められなくなりました。
- サーバー側の Excel エクスポートで、スパークライン列の期間の見出しが設定され、差分の見出しがエクスポート言語で表示されるようになりました。

#### Java
- Java SDK が、ASP.NET および Node.js SDK と同様に、既定でレガシ キャッシュを使用するようになりました。既定の設定では、タイムゾーン変換と `applyTimeZone()` が失敗していました。
- コールバック サーバーが 127.0.0.1 でのみ待ち受けるようになりました。

#### Node.js
- サーバー SDK が Chromium をアプリケーション フォルダーの外にインストールするようになったため、nodemon などのフォルダーを監視するツールが、インストール中にアプリケーションを再起動しなくなりました。2 つのプロセスが同時に Chromium をインストールすることはなくなり、エクスポートが失敗してもサーバーがクラッシュしなくなりました。

## 2.3.0 (November 5, 2026)

### 新機能

- ダッシュボードを、ブラウザーとは異なる[タイムゾーン](https://help.revealbi.io/ja/web/time-zones/)で表示できるようになりました。`RevealSdkSettings.timeZone` に `RVTimeZone` のメンバーまたは任意の IANA タイムゾーン名を設定すると、相対日付フィルターと `currentTimeZone()` がそのタイムゾーンを使用し、データ ソースから読み取るすべての DateTime フィールドがサーバーでそのタイムゾーンに変換されます。ダッシュボードやデータ ソースを変更する必要はありません。開いているダッシュボードで設定すると、フィルターの選択と最大化された表示形式を維持したまま、データがその場で再読み込みされます。サーバー側のエクスポートでは、エクスポート オプションの `TimeZone` からタイムゾーンを取得し、設定されていない場合は UTC を使用します。`applyTimeZone()` で日付を変換しているダッシュボードでは、タイムゾーンを設定する際にその数式を削除してください。数式が読み取るフィールドはすでに変換されているため、数式によって 2 回目の変換が行われます。
- [行レベル セキュリティ](https://help.revealbi.io/ja/web/row-level-security/)が、ASP.NET、Java、Node.js のサーバー SDK で利用可能になりました。データ ソース プロバイダーでデータ ソース項目に行フィルターを設定すると、Reveal はその項目を読み取るすべてのクエリ (表示形式、合計、フィルターの値リスト、ブレンドされたデータ、エクスポート) にフィルターを適用します。ユーザー コンテキストの値はクエリ パラメーターとして送信され、フィルターがクライアントに送られることはありません。フィルターを適用できない場合、リクエストはフィルターされていない行を返すのではなく失敗します。行フィルターは、[データ ソース別の機能サポート](https://help.revealbi.io/ja/web/datasources/#feature-support-by-data-source)に記載されているデータ ソースで機能します。
```csharp
sqlItem.RowFilter = RowFilter.FieldEqualsContext("TenantId", "tenant_id");
```
- Excel および CSV エクスポートで、表示形式のデータがブラウザーからサーバーに送り返されなくなったため、大きなグリッドがサーバーのリクエスト サイズ制限で失敗することはなくなりました。クライアントはフィルターと並べ替えを含むダッシュボードのみを送信し、サーバーが自らクエリを実行します。ページングされたグリッドはページごとに読み取られ (エクスポート構成の `DataSourceQueryPageSize`、デフォルトは 1,000 行)、サーバー上の一時ファイルを介して書き込まれるため、グリッドは Excel のシートあたりの上限である 1,048,576 行まで完全にエクスポートされます。ASP.NET と Node.js では、エクスポートをキャンセルするとサーバー側の処理も停止します。データを読み取れない表示形式は、エクスポート全体を失敗させる代わりに、エラーを示すシートになります。
- グリッドの PDF エクスポートで、ダッシュボードの表示と同じように条件付き書式 (背景色と文字色、太字、斜体、取り消し線、アイコン) が適用されるようになりました。
- Excel エクスポートで、ダッシュボードがチャートの凡例を下に表示している場合、凡例が下に保持されるようになりました。Excel ではチャートの上または下にある凡例は常に中央揃えになるため、左揃えまたは右揃えの凡例は中央揃えでエクスポートされます。
- Excel エクスポートで、大きな数値の書式設定が保持されるようになりました。`1.23M` と表示される値は `0.00,,"M"` という数値書式でエクスポートされ、セルには正確な値が保持されます。
- **Next N days** (次の N 日間) の日付ルールに今日を含めることができるようになりました。`new RVDateRule(RVPeriodRelation.Next, 7, RVPeriodType.Day, true)` は今日とその後の 6 日間を対象とします。最後の引数を指定しない場合、期間は従来どおり明日から始まります。JavaScript クライアントと、ASP.NET、Java、Node.js のサーバー SDK で利用できます。
- `onUrlLinkRequested` コールバックで、`args.url` にクリックされた行の解決済み URL が格納され、新しい `args.urlTemplate` にダッシュボードで構成された URL テンプレートが格納されるようになりました。これはグリッド、ピボット、スパークラインのハイパーリンク列に適用されます。コールバックからテンプレートを返す方法も引き続き機能し、Reveal はナビゲーションの前にそれを解決します。
- Oracle コネクタが v2 コネクタ アーキテクチャを使用するようになり、集計が Reveal ではなく Oracle で実行されるようになりました。また、パラメーター化されたカスタム クエリと PL/SQL の `BOOLEAN` 型のストアド プロシージャ引数がサポートされ、Java の `RVOracleDataSourceItem` に `procedure` と `procedureParameters` が追加されました。
- `RVPostgresDataSource` に 2 つの新しい TLS 設定が追加されました: `SslMode` (`Disable`、`Allow`、`Prefer`、`Require`、`VerifyCA`、`VerifyFull`。PostgreSQL の `sslmode` と同じ意味) と、サーバー上の PEM 形式の CA 証明書のパスを指定する `SslRootCertificate` です。これらはサーバー側専用の設定で、データ ソース プロバイダーで設定します。設定しない場合、接続はこれまでどおりに動作します。
- SQL データ ソースに、秒単位で指定する 2 つの新しいサーバー側設定が追加されました: クエリの実行を許可する時間を指定する `CommandTimeout` と、接続を待機する時間を指定する `ConnectionTimeout` です。PostgreSQL、Amazon Redshift、MySQL、MariaDB、SQL Server (Azure SQL および Azure Synapse を含む)、Oracle、Snowflake、Sybase で利用できます。データ ソース プロバイダーで設定してください。設定しない場合、各コネクタは現在のタイムアウトを維持します。
- Node.js および Java SDK で、インメモリ データ ソースがサポートされるようになりました。データは、Node.js では `dataProvider` オプション、Java では `RevealServerBuilder.setDataProvider` で提供します。
- Web SDK で `italicFont` および `boldItalicFont` テーマ設定が適用されるようになりました。また、1 つのフォント ファミリを複数のスタイル スロットに割り当てることができ、Reveal がそれぞれに合った太さとスタイルを選択します。すでに `italicFont` または `boldItalicFont` を設定している場合、斜体の条件付き書式スタイルを使用するグリッド セルは、アップグレード後に外観が変わります。詳細は[テーマのフォント](https://help.revealbi.io/ja/web/theming-fonts/)を参照してください。
- [Redis キャッシュ](https://help.revealbi.io/ja/web/caching/#redis-cache)が有効な場合、XMLA と Cube のメタデータ、およびダッシュボード フィルターとクイック フィルターの値リストも Redis キャッシュに格納されるようになりました。
- チャートで、データ内のすべての系列が描画されるようになりました。以前は、標準のチャートでは最大 30 系列、積み上げ棒チャートと積み上げ縦棒チャートでは最大 100 系列までしか表示されず、残りは警告なしに省略されていました。
- ツールチップがマウス ポインターの右下に表示され、ページの端付近ではページ内に収まるように反転するようになりました。
- DataGrid の四辺すべてに 1 ピクセルの境界線が表示されるようになりました。以前は、グリッドに集計がある場合にのみ下の境界線が表示されていました。
- Claude Code、GitHub Copilot、Cursor、Codex などの AI コーディング アシスタント向けの [AI エージェント スキル](https://help.revealbi.io/ja/web/ai-agent-skills/)を利用できます。`reveal-embed` はアプリケーションへの Reveal の埋め込みを支援し、`reveal-dashboard-authoring` は Reveal DOM を使用して `.rdash` ファイルを作成および編集します。

### 改善

- 新しいデータ エンジンが、クライアントとサーバーの両方でデフォルトになりました。新しいデータ エンジンは、コネクタがサポートしている場合、集計、フィルター、結合、ページングをデータ ソースにプッシュ ダウンします。[タイムゾーンの変換](https://help.revealbi.io/ja/web/time-zones/)と[行レベル セキュリティ](https://help.revealbi.io/ja/web/row-level-security/)は、このエンジンを必要とします。いくつかのケースでは、以前のバージョンと結果が異なります: `ROW`、`PREVIOUS`、または非推奨の集計関数を使用する計算フィールドはエラーで拒否され、文字列はデータ ソースの照合順序で並べ替えられ、SQL Server および Redshift での整数値の平均は小数部を保持します。以前のエンジンを引き続き使用するには、両側で新しいエンジンをオフにしてください: クライアントで `RevealSdkSettings.betaFeatures.disable("engine2Enabled")` を呼び出し、サーバーの設定 (ASP.NET の `Engine2Enabled`、Java の `setEngine2Enabled`、Node.js の `engine2Enabled` オプション) をオフにします。以前のエンジンでは、日付をタイムゾーンに変換する表示形式と、行フィルターが設定された項目へのリクエストは、エラーで失敗します。

#### AI
- [ダッシュボードの生成](https://help.revealbi.io/ja/ai/chat/)で、Reveal がサポートするすべての表示形式を作成でき、事後計算フィールドも追加できるようになりました。また、生成されるダッシュボードで複数のデータ ソースを使用でき、1 つの表示形式で複数のデータ ソースのデータを結合することもできます。この結合には、Reveal のブレンドと同じ制限が適用されます。
- [プロファイル オーソライザー](https://help.revealbi.io/ja/ai/profile-selection/) (`IAIProfileAuthorizer`) は、各ユーザーがリクエストできる AI プロファイルを、通常はユーザーのプランに基づいて決定します。これにより、顧客のプランごとに異なるモデルを提供できます。
- [クォータ ゲート](https://help.revealbi.io/ja/ai/quota-gate/) (`IAIQuotaGate`、または Node.js と Java では `quotaGate` および `quotaSettle` コールバック) は、トークンが消費される前にユーザーのために行われるすべての AI 呼び出しをチェックし、呼び出し後に実際のトークン使用量を精算します。メタデータの拡充やデータソースのランク付けなどのバックグラウンド処理は、既定ではチェックも精算もされません。ASP.NET でこれらも含めるには、`RevealAI:Gate:IncludeSystemCalls` を `true` に設定します。拒否された呼び出しはプロバイダーに到達せず、クライアントは `ai.quota_exceeded` などの安定したコードを持つ `RevealAIError` を受け取るため、アプリでアップグレードを促す表示に利用できます。
- [使用量の追跡](https://help.revealbi.io/ja/ai/usage-tracking/)では、すべての AI 呼び出しについて、トークン数、ユーザー、インテント、プロファイル、モデルを含むレコードを作成し、`IAIUsageSink` または `usageSink` コールバックを通じて独自のストアに渡します。シンクへの配信はベスト エフォートのため、課金にはシンクではなくクォータ ゲートを使用してください。レコードにプロンプトや応答のテキストが含まれることはありません。
- [オブザーバビリティ](https://help.revealbi.io/ja/ai/observability/)はセットアップ不要で機能します。ASP.NET サーバーはすべての AI 呼び出しをログに記録して OpenTelemetry メトリックでカウントし、各応答はそのプロファイルとトークン使用量を返します。
- [動的プロファイル](https://help.revealbi.io/ja/ai/byok/) (プレビュー) を使用すると、各ユーザーが独自のキー (BYOK) とモデルを使用できます。ASP.NET では `AddDynamicProfile`、Java では `addDynamicProfile`、Node.js では `dynamicProfiles` オプションで宣言します。Reveal はキーを保存しません。
- プロンプトで指示とスキーマが先頭に、各ターンの内容が末尾に置かれるようになったため、プロバイダーのプロンプト キャッシュが各リクエストのより多くの部分をカバーします。Anthropic では、プロンプト キャッシュがデフォルトで有効です (`RevealAI:Providers:<name>:PromptCaching`)。チャットの後続のターンで、以前のすべてのダッシュボードのバージョンが再送信されなくなったため、ターンごとに入力トークンが増え続けることはなくなりました。
- `ChatResponse` に、実際に実行されたインテント (`generation-build-report` や `widget-analysis` など) を示す新しい `intent` フィールドが追加されました。ダッシュボードがない状態での編集リクエストで新しいダッシュボードが作成される場合など、リクエストされたインテントと異なることがあるため、アプリの UI をそのターンで実際に行われた処理に合わせることができます。
- ASP.NET では、`RevealAIOptions.RequestBudget` (`RevealAI:RequestBudget`) で、チャット リクエストの実行時間 (`MaxDuration`) と、ダッシュボード生成で行える修復 (`MaxRepairs`) およびフォールバック (`MaxFallbacks`) の回数を制限できます。デフォルトでは制限はなく、上限に達したリクエストはダッシュボードをその時点の状態のままにして失敗します。
- チャットとインサイトのリクエストで、AI クライアントの `timeZone` (設定されていない場合はブラウザーのタイムゾーン) が送信されるようになりました。これにより、AI が読み取るフィルター値と表示形式のデータが、ダッシュボードと同じタイムゾーンになります。
- メタデータ生成エンドポイント (プレビュー) の `POST /api/reveal/ai/metadata/generate` で `targets` リストを指定し、一部のデータ ソース、データベース、テーブルのみのメタデータを生成できるようになりました。

### 重大な変更

#### すべてのプラットフォーム
- Snowflake コネクタで、ユーザー名とパスワードによる認証がサポートされなくなりました。代わりに、認証プロバイダーから [`RVKeyPairDataSourceCredential`](https://help.revealbi.io/ja/web/authentication/#キーペア認証) を返してください。
- 同じクラスター (同じホストとポート) 上にある 2 つの Amazon Redshift データ ソースのブレンドが、各側を読み取って Reveal で結合する代わりに、メインのデータ ソースの接続で 1 つのクロスデータベース クエリとして実行されるようになりました。結合されるテーブルはメインのデータ ソースの資格情報と権限で読み取られ、結合されるデータ ソースのカスタム クエリ項目では、テーブルを 3 部構成の名前 (`database.schema.table`) で指定する必要があります。Redshift のクロスデータベース クエリは RA3 ノードと Redshift Serverless でのみ実行されるため、DC2 または DS2 クラスターでは、以前は動作していたこのブレンドが失敗するようになりました。
- 無効な引数 (型が正しくない引数、負の数の対数、0 による剰余など) で呼び出された関数が、空の値を返さなくなりました。結果はデータ ソースによって異なり、エラーになる場合があります。このような式は、`IF([Value] > 0, LOG10([Value]), EMPTY())` のようにガードしてください。
- ダッシュボード フィルターとクイック フィルターの検索ボックスで、文字列フィールドのみが検索されるようになりました。数値フィールドと日付フィールドでは検索語が無視され、値の最初のページが表示されます。以前は、文字列以外のフィールドでの検索が機能するかどうかはデータ ソースによって異なり、Reveal がデータを取り込む場合は機能しませんでした。フィールドを検索可能にする必要がある場合は、その値を文字列の列として公開してください。

#### Java および Node.js
- データ ソース プロバイダー、認証プロバイダー、ダッシュボード プロバイダーなどの拡張ポイントの背後にあるコードが例外をスローした場合、ASP.NET と同様にリクエストが失敗するようになりました。データ リクエストでは、ユーザーに表示されるエラーに相関 ID が含まれ、サーバーはこの ID を例外とともにログに記録します。以前の Node.js SDK は、例外をログに記録したうえで、クライアントから送信されたデータ ソース項目のまま処理を続行していました。

#### Node.js
- `advancedSettings` は、宣言された型である `Map` でなければならなくなりました。このリリースより前は、`Map` が空のオブジェクトとしてシリアル化されてエンジンに届かなかったため、プレーン オブジェクトだけが機能していました。プレーン オブジェクトは、起動時に `object is not iterable` で失敗するようになりました。

### バグ修正

主な修正を以下に示します。その他の解決済みの問題については、[2026 年 9 月 1 日から 11 月 5 日までに GitHub でクローズされたバグ](https://github.com/RevealBi/Reveal.Sdk/issues?q=state%3Aclosed+closed%3A2026-09-01..2026-11-05+type%3ABug+reason%3Acompleted)を参照してください。

#### すべてのプラットフォーム
- グリッドおよびピボットの PDF エクスポートで、テキストが 200 文字で切り捨てられなくなりました。ダッシュボードと同様に、[`MaxStringCellSize`](https://help.revealbi.io/ja/web/data-size-limits/#maxstringcellsize-と長いテキスト値) 設定 (デフォルトは 256 文字) に従います。
- PDF エクスポートがダッシュボードのレイアウトと一致し、データのないチャートには「表示するデータはありません」メッセージが表示されるようになりました。
- サーバー側のエクスポートでマップが空白になる問題と、読み込みの完了前にキャプチャされる問題を修正しました。
- チャートのタイトルにアポストロフィが含まれると Excel エクスポートが失敗する問題と、通貨記号に文字 (`USD` など) が含まれると Excel が修復を求める問題を修正しました。
- ヘッドレスの PDF、PowerPoint、画像エクスポートで、返されたストリームを閉じたとき、またはエクスポートが失敗したときに、一時ファイルが削除されるようになりました。Java および Node.js では、返されたストリームを閉じたときに、エンジンの一時ファイルも削除されます。
- データが切り詰められた DataGrid で、並べ替え、グループ化、フィルタリングがサーバー上で行われるようになりました。グリッドがサーバー上で処理されている間は、正しくない合計が表示されるため、列集計は非表示になります。
- DataGrid の列メニューで変更を適用しても、ダッシュボードを含むフォームが送信されてページが再読み込みされることはなくなりました。
- カテゴリを持つ KPI vs Time 表示形式で、2 つの期間のカテゴリが異なる順序で返された場合に、値が誤ったカテゴリに対応付けられたり、カテゴリが欠落したりする問題を修正しました。
- `RevealView.dashboard` を割り当てる前に `canAddDashboardFilter` または `canAddDateFilter` を設定しても、例外がスローされなくなりました。
- Tab キーと Shift+Tab キーが、再びホスト ページのフォーカス順序に従うようになりました。
- `RevealView` が削除されたときにリスナーを解放するようになり、セッション中にダッシュボードの切り替えが遅くなることはなくなりました。
- 表示形式エディターでデータ ソースを更新または変更したときに、`RevealSdkSettings.localizedStringsProvider` で設定したフィールド ラベルが列名に戻らなくなりました。
- 表示形式エディターでデータ ソースを編集するときに開くダイアログに、データ ソース選択ダイアログと同様に、`onAssetRequested` から返されたカスタム アイコンが表示されるようになりました。
- PostgreSQL の `uuid` 列のフィルター、`date` 列に対する Redshift の `DATEDIFF`、Oracle の `TIMESTAMP WITH TIME ZONE` の値、ClickHouse のブレンドで一致しない行に関する問題を修正しました。
- SQLite キャッシュのキャッシュ キーが衝突し、ページングされたグリッドのすべてのページに最初のページが表示される問題を修正しました。
- Linux および macOS で、サーバーのデフォルトのタイムゾーンが「Unknown time zone」で失敗する場合がある問題を修正しました。
- リクエストにデータ ソースが含まれていないデータ ソース項目は、「The data source was not found.」で拒否されるようになりました。
- サーバー側のエクスポート エンドポイントを強化し、JSON ではない本文に対して 400 を返すようになりました。

#### ASP.NET
- `Reveal.Sdk.Data.Sybase` パッケージで `System.Data.SqlClient` への依存関係が宣言されるようになり、アプリがこのパッケージを参照していなくても Sybase のリクエストが失敗しなくなりました。

#### Java および Node.js
- サーバー SDK はクライアントから送信された `RevealBI-` ヘッダーをエンジンに転送しなくなり、エンジンの内部エンドポイントはサーバー SDK からのリクエストのみを受け付けるようになりました。
- サーバー SDK は、シークレットを含む可能性のある起動オプションを、ローカルの他のユーザーが読み取れるコマンドライン引数ではなく、標準入力でエンジン プロセスに渡すようになりました。

#### Node.js
- ヘッドレスの PDF および画像エクスポートで、ユーザーの言語が適用されるようになりました。

## 2.2.0 (September 3rd, 2026)

### 重大な変更

- `newTooltip` ベータ機能フラグが削除されました。ホバー ツールチップがデフォルトになったため、このフラグを有効化する呼び出しは削除できます。
- 新しい DataGrid が Reveal SDK のデフォルトのグリッド表示形式になりました。既存のグリッド表示形式は、ダッシュボードを変更しなくても新しい DataGrid で描画されます。従来のグリッドを引き続き使用する場合は、`newDataGrid` 機能フラグを無効にしてください。同じセルに複数の条件付き書式ルールが重なる場合、新しい DataGrid は一致するすべてのルールをリストの順序で適用し、重複する書式プロパティについては後のルールが優先されます。この動作は従来のグリッドとは異なるため、重複するルールに依存しているダッシュボードは、アップグレード後に影響を受ける可能性があります。

### 新機能

- チャートでユーザーが作成した[注釈](https://help.revealbi.io/user/chart-annotations/)がサポートされるようになり、専用のエディターとスタイル設定オプションが追加されました。カテゴリ チャート ファミリーでポイント、スライス、ストリップの注釈タイプを使用できます。注釈はダッシュボードとともに保存されるため、すべての閲覧者が同じ位置で同じメモを確認できます。
- グリッド、ピボット、スパークライン、および新しい DataGrid 表示形式で[ハイパーリンク列](https://help.revealbi.io/web/hyperlink-columns/)がサポートされるようになりました。URL リンクとダッシュボード リンクに対応し、フィールド トークンの置換が可能です。ダッシュボード リンクのコールバックにはセルおよび行のコンテキストが渡されます。
- 再設計された[ツールチップ](https://help.revealbi.io/web/tooltips/)がベータ版ではなくなり、デフォルトになりました。ツールチップは、サポートされるすべての表示形式でホバー時に表示され、ドリル ダウンやフィルタリングなどのツールチップ アクションをツールチップから直接利用できます。表示のオン / オフは `RevealView.showTooltips` で切り替えます。さらに、ツールチップの動作に関する残りの既知の問題も解決し、すべての表示形式でより一貫性のある体験を提供します。
- 表示形式の列ハイパーリンクおよび行レベルのアクションで相対 URL がサポートされるようになりました。URL フィールドがフォーカスを外れると自動的に正規化されます。
- [新しい DataGrid 表示形式](https://help.revealbi.io/web/beta-features/#newdatagrid)が Reveal SDK のデフォルトのグリッドになりました。また、対象となるセルの「フィルター条件」アクションによるインタラクティブ フィルタリングもサポートされます。
- `RVDashboard` に、JSON からダッシュボードを読み込み、JSON にシリアル化するメソッドが追加されました:
```typescript
const dashboard = RVDashboard.loadFromJson(json);
revealView.dashboard = dashboard;

const asObject = revealView.dashboard.toJson();
const asString = revealView.dashboard.toJsonString();
```
- SQL ベースのデータ ソースを選択すると、メタデータ画面にデータベース名ではなくデータ ソースのタイトルが表示されるようになりました。
- SQLite および DuckDB コネクタで、パラメーター化されたカスタム クエリがサポートされるようになりました。
- PostgreSQL コネクタでストアド プロシージャがサポートされるようになりました。
- Snowflake で `applyTimeZone` 関数がサポートされるようになりました。
- MongoDB コネクタ: スキーマ推論で検出されなかったフィールドを明示的に使用できるようになりました。
- MongoDB のクエリ パフォーマンスと結合処理が改善されました。
- SQL データ ソースのテーブル、ビュー、ストアド プロシージャがアルファベット順に並べ替えられるようになりました。
- 無効なデータ ソース URL のエラー メッセージがより分かりやすくなりました。
- 一般的な日本語のリソース文字列が一貫性のために見直され、修正されました。

### バグ修正

#### すべてのプラットフォーム
- XMLA データ ソースをキャプションで並べ替えたときに発生していたクラッシュを修正しました。
- ページングされたグリッドの Excel および CSV エクスポートで古いデータが出力される問題を修正しました。
- データ フィルター ダイアログを繰り返し閉じたときに発生していたクラッシュを修正しました。
- SQLite コネクタの `SortInterval` をエンジンの実装に合わせて修正しました。
- クエリに `ORDER BY` 句がない場合に MSSQL のページングが失敗する問題を修正しました。
- デフォルトの書式設定を使用する計算フィールドの Excel データ ラベルの問題を修正しました。
- SSRS のいくつかの問題を修正しました。
- ツールチップがフィールドの桁区切り記号の設定に従うようになりました。
- 結合ノードのないサブクエリの処理を修正しました。
- データ フィルターの値リストを更新すると、値が再取得されるようになりました。
- データ ブレンディング使用時のセクション フィールドの問題を修正しました。
- ラジアル チャートが空白で表示される問題を修正しました。
- `Find` 関数が誤った結果を返す問題を修正しました。
- KPI 表示形式の問題を修正しました。
- グリッド ページングのバグを修正しました。
- DataGrid の太字の条件付き書式で斜体のみが適用されていた問題を修正しました。
- 明示的な日付形式が設定されていない列で、DataGrid の日付および時刻セルが書式設定されていない値にフォールバックする問題を修正しました。
- 設定されていても非表示になっている列集計が、DataGrid に表示されないようになりました。

#### ASP.NET
- 日付フィルターのパラメーターを自動読み込みする際に発生していた `Unexpected UserContext instance type` エラーを修正しました。

## 2.1.0 (July 7th, 2026)

### 重大な変更

- レガシーの `$.ig` および `RevealApi` グローバル オブジェクトが削除されました。

### 新機能

- 新しいデータ ソース: SQLite (カスタム クエリをサポート)。
- 新しいデータ ソース: Cube。
- 新しいデータ ソース: DuckDB (ファイルおよび MotherDuck データベース、カスタム クエリ、ストアド プロシージャ (DuckDB マクロ) をサポート)。
- ほとんどのデータベース コネクタが新しい (v2) コネクタ アーキテクチャに移行され、組み込みの SQL インジェクション保護が追加されました。
- [新しい DataGrid ビジュアライゼーション](https://help.revealbi.io/web/beta-features/#newdatagrid) (`newDataGrid` ベータ機能) は、ページングされたデータ ソースに接続されている場合の並べ替え、グループ化、フィルタリングをサポートするようになり、クラシック グリッドのページング エクスペリエンスに近づきました。
- リニア ゲージ、ラジアル ゲージ、ブレット グラフの表示形式の UI が更新され、ベータ版ではなくなりました。
- ピボット、グリッド、スパークライン表示形式のキーボード ナビゲーションとアクセシビリティがさらに改善され、編集モードでの完全なキーボード ナビゲーション サポートが追加されました。
- SQL Server データ ソース: `ApplicationIntent=ReadOnly` および `MultiSubnetFailover` 接続オプションのサポートが追加されました。
- 日付フィルターの UI が更新されました。すべてのフィールドがすでにフィルタリングされている場合、[フィルターの追加] は非表示になります。
- `additionalHeadersProvider` は非同期実装をサポートするようになりました:

```typescript
RevealSdkSettings.setAdditionalHeadersProvider(async (url: string) => {
  const token = await refreshTokenIfNeeded();
  return { Authorization: `Bearer ${token}` };
});
```

- Excel エクスポートで数値の書式設定がサポートされるようになりました。
- MongoDB コネクタ: `allowDiskUse` のサポートが追加されました。
- カスタム表示形式テンプレートが改善されました。
- DataGrid 表示形式に `empty-data` テキストが追加され、ダッシュボードに追加された最初の表示形式に表示される空状態アイコンが更新されました。

#### AI
- AI を使用してメタデータ カタログの自動補完を可能にする、メタデータ エンリッチメントの最初のイテレーションが導入されました。デフォルトでは無効です。
- 複数のカスタム AI プロバイダーへの接続のサポートが追加されました (Node と Java。C# にはすでに存在していました)。
- Anthropic プロバイダーが公式の Anthropic SDK に移行されました。
- ホット リロード / 部分的な再生成、ユーザーごとのコンテキスト サポート、新しいプラガブルなメタデータ ストレージ プロバイダーなど、メタデータ レイヤーが改善されました。
- 組み込みコネクタ向けに `networkTimeout` オプションが公開されました。
- ダッシュボード生成において、特定の名前付き四半期および月の日付範囲処理を修正しました。

### バグ修正

#### すべてのプラットフォーム
- 古いインタラクション データが原因で発生していたツリーマップ表示形式のクラッシュを修正しました。
- ピボット表示形式でツールチップが表示されない問題を修正しました。
- 非表示フィールドおよび計算フィールドに対するフィールドベースの条件付き書式の問題を修正しました。
- グリッド表示形式で「データがありません」メッセージが表示されない問題を修正しました。
- 連続するレベルに同じ値が含まれる場合の階層展開の問題を修正しました。
- コンテキスト メニューを開いてもカスタム表示形式が非表示にならないようになりました。
- `RevealView` がダッシュボードを編集前の状態に戻してしまう問題を修正しました。
- 負のパーセンテージの書式設定の問題を修正しました。
- XMLA からタブラーへの変換中に選択した日付の値が正しく伝播しない問題を修正しました。
- すでにそのフィールドでフィルタリングされている場合、「フィルター条件」コンテキスト メニュー オプションが非表示になるようになりました。
- 非表示の値フィールドでフィルタリングした場合にクエリ結果が正しくない問題を修正しました。
- フィルター値の選択に関するいくつかの問題を修正しました。
- バブル チャートの Excel エクスポートでデータ範囲の問題を修正しました。
- 画像エクスポートで、はぐれたダッシュボードの閉じるボタンが誤って復元される問題を修正しました。
- 接頭辞付き名前空間または絶対リレーションシップ ターゲットを使用する XLSX ファイルの読み込みの問題を修正しました。
- 埋め込みダッシュボードでのフィルターと最大化に関する問題を修正しました。
- 最大化の信頼性を向上させました。

#### Java
- Java で BigQuery データ ソース項目を定義する際にエラーが発生する問題を修正しました。

## 2.0.0 (May 15th, 2026)

### 重大な変更

#### すべてのプラットフォーム
- レガシーの Java および WPF エンジン バックエンドが削除されました。
- 非推奨のレガシー チャート タイプが削除されました。
- 非推奨の `DateFilter` プロパティが `RevealView`、`RVDashboard`、`RVDateDashboardFilter`、`RevealSettings`、`IExportOptions`、および関連クラスから削除されました。
- `RVDashboardThumbnailView` は非推奨となり、新しい `RVThumbnail` クラスに置き換えられました。
- SQL Server ベースのコネクタは、公式の Microsoft SQL Server クライアント ライブラリを使用するようになりました。信頼されていない、または自己署名のサーバー証明書を使用する接続では、データ ソース設定時に `TrustServerCertificate` を設定する必要がある場合があります。

#### Node
- ヘッドレス エクスポート オプションの `dateFilter` プロパティは削除されました。代わりに `RVDateDashboardFilter` と `RVDateRule` を使用した `filters` 配列をご使用ください。

#### Java
- Java SDK は Java 17 以上が必須になりました。
- Java SDK は `io.revealbi:reveal-sdk-servlet` Maven アーティファクトと `RevealEngineServlet` を使用するサーブレット ベース構成になりました。
- Java SDK は Linux、Windows、OSX をサポートし、3 つの OS すべてで x64 と arm64 の両アーキテクチャをサポートします。
- Jetty をサーバーとして使用する場合、Reveal SDK が内部で使用している Jetty（現在は 12.0.12）とバージョンが競合する可能性があります。

### 新機能

#### すべてのプラットフォーム
- 新しいデータ ソース: Azure Cosmos DB。
- 新しいデータ ソース: ClickHouse。
- 新しいデータ ソース: Elasticsearch。
- グリッド、ピボット、棒グラフ、縦棒グラフ、テキスト ビジュアライゼーションで、フィールドの値に基づいた条件付き書式が適用できるようになりました。固定（静的）値との比較に加え、条件付き書式ルールで同じビジュアライゼーション内の**別のフィールド**と比較できるようになりました。書式設定は各行の実際のデータに基づいて個別に評価されます。[詳細はこちら。](https://help.revealbi.io/user/fields/conditional-formatting/)
- ダッシュボードおよび個々のビジュアライゼーションのサムネイルをプログラムから生成できる新しい `RVThumbnail` クラスが追加されました。非推奨の `RVDashboardThumbnailView` API を置き換え、ランタイム テーマの変更もサポートします。

```typescript
import { RVThumbnail } from "reveal-sdk";

async function renderThumbnail() {
  await RVThumbnail.fromDashboard("#thumbnail", "Sales");
}

renderThumbnail();
```

- DataGrid ビジュアライゼーションで、セルの選択、複数セルのドラッグ選択、Ctrl+C によるクリップボードへのコピーがサポートされました。また、列ヘッダー、交互行、セル境界線のデザインも更新されました。
- `RevealView` がスタンドアロンの npm パッケージとして利用可能になりました。
- セル数の上限設定が `$.ig.RVUtility.prototype.maxCellsRestriction` から `RevealSdkSettings.maxCellsRestriction` に変更されました。
- キーボード ナビゲーションがデフォルトで有効になりました。ウィジェットのタイトルとインタラクティブな要素に、スクリーン リーダー向けの ARIA 属性が改善されました。
- ビジュアライゼーション エディターのチャート領域とデータ領域の間に、ドラッグ可能なスプリッターが追加されました。
- SQL Server 接続の統合認証が改善されました。
- 以前の内部実装に代わり、公式の Microsoft SQL Server クライアント ライブラリが使用されるようになりました。
- Snowflake で `AllowsOAuthAccountType` による OAuth アカウント タイプがサポートされました。
- ネットワーク障害後のデータ エージェントの接続回復が改善されました。

#### Java
- Java SDK はコネクタと拡張ポイントについて .NET SDK と機能同等になりました（`InMemoryDataProvider` を除く）。`InMemoryDataProvider` は今後のリリースで Java に移植される予定です。
- Java SDK で `RVRedisOptions` を使用した Redis キャッシュがサポートされました。
- `DefaultDashboardTheme` がサポートされました。
- ヘッドレス エクスポートで CSV 形式がサポートされました。

```java
CsvExportOptions options = new CsvExportOptions();
options.setUseFormattedValues(true);
CompletableFuture<InputStream> result = dashboardExporter.exportToCsv("dashboardId", null, options);
```

- カスタム フィールド スキーマ、計算フィールド、カスタム メジャーを有効にするベータ API として `IRVDataModelProvider` が利用可能になりました。既存の .NET 実装と同等の機能を提供します。

```java
public class MyDataModelProvider implements IRVDataModelProvider {
    @Override
    public CompletableFuture<List<RVDataModelField>> editSchema(RVDataSourceItem dataSourceItem, List<RVDataModelField> schema, IRequestContext requestContext) {
        // フィールド スキーマのカスタマイズ
        return CompletableFuture.completedFuture(schema);
    }

    @Override
    public CompletableFuture<List<RVDataModelCalculatedField>> getCalculatedFields(RVDataSourceItem dataSourceItem, IRequestContext requestContext) {
        // 計算フィールドの注入
        return CompletableFuture.completedFuture(null);
    }

    @Override
    public CompletableFuture<List<RVDataModelMeasure>> getMeasures(RVDataSourceItem dataSourceItem, IRequestContext requestContext) {
        // カスタム メジャーの追加
        return CompletableFuture.completedFuture(null);
    }
}
```

- .NET SDK でのみ利用可能だったキャッシュ設定（`maxDownloadSize`、`maxInMemoryCells` など）が Java SDK でも公開されました。
- ヘッドレス エクスポートの日付フィルターに `RVDateRule` が利用できるようになりました。

```java
ExportOptions exportOptions = new ExportOptions();
exportOptions.getFilters().add(new RVDateDashboardFilter(new RVDateRule(RVPeriodRelation.TO_DATE, RVPeriodType.YEAR)));
```

#### Node
- カスタム フィールド スキーマ、計算フィールド、カスタム メジャーを有効にするベータ API として `IRVDataModelProvider` が利用可能になりました。既存の .NET 実装と同等の機能を提供します。

```ts
class MyDataModelProvider implements IRVDataModelProvider {
  async editSchema(userContext, dataSourceItem, schema) {
    // スキーマ内の既存フィールドを変更します（例: defaultAggregation、label、description の変更）。変更を適用するには変更後の配列を返し、元のままにするには null を返します。
    schema.find(f => f.name === "Discount").defaultAggregation = RVDashboardAggregationType.CountDistinct;
    schema.find(f => f.name === "UnitPrice").label = "Price per Unit";
    return schema;
  }
  async getCalculatedFields(userContext, dataSourceItem) {
    // 既存のフィールド名を参照する式を使用して新しい計算フィールドを注入します（例: [UnitPrice] * [Quantity]）。これらはビジュアライゼーション エディターに追加フィールドとして表示されます。
    return [{ name: "LineTotal", type: RVDashboardDataType.Number, expression: "[UnitPrice] * [Quantity] * (1 - [Discount])" }];
  }
  async getMeasures(userContext, dataSourceItem) {
    // sum(...)、sumif(...)、PREVIOUS(...) などの式を使用してカスタム集計メジャーを注入します。これらはビジュアライゼーション構築時に利用可能なメジャーとして表示されます。
    return [{ name: "Total Revenue", expression: "sum([UnitPrice] * [Quantity])", description: "Revenue before discount" }];
  }
}
```

- .NET SDK でのみ利用可能だったキャッシュ設定（`maxDownloadSize`、`maxInMemoryCells` など）が Node SDK でも公開されました。

```ts
const revealOptions: RevealOptions = {
    maxDownloadSize: 200 * 1024 * 1024,
    maxInMemoryCells: 10_000_000,
};
```

- ヘッドレス エクスポートの日付フィルターに `RVDateRule` が利用できるようになりました。`dateFilter` プロパティは削除されました — 代わりに `filters` をご使用ください。

```ts
const exportOptions = new ExportOptions();
exportOptions.filters = [new RVDateDashboardFilter(new RVDateRule(RVPeriodRelation.ToDate, RVPeriodType.Year))];
```

### バグ修正

#### すべてのプラットフォーム
- Azure Cosmos DB で階層データが読み取れませんでした。
- 一部のチャート シリーズが描画されず、コンボ積み上げシリーズにホバーするとクラッシュしていました。
- ダッシュボードの読み込み完了時にキーボード フォーカスが失われていました。
- ゲージ ビジュアライゼーションでデータ値が最大値を超えた場合に、最大値にクランプされませんでした。
- `overrideLocale` の同時呼び出しが不正な動作を引き起こす場合がありました。
- TypeScript のみのビルドで `parseISODate` が利用できませんでした。
- 特定のチャート タイプでサムネイル生成が失敗していました。
- モジュール バンドラーを使用する場合にローカライズが正しく機能しませんでした。
- YouTube Analytics コネクタで日付フィルターが正しく適用されませんでした。
- `RevealView` コンストラクターが CSS セレクター文字列を正しく受け付けず、DOM 要素のみ機能していました。
- `RVJsonSchemaConfigBuilder` で日付フィールドに誤った列タイプが割り当てられていました。
- `Data` が設定されていない場合にピボット フィールド エディターで null 参照クラッシュが発生していました。
- 条件付き書式ルールで null または空のカラー プロパティを開くとクラッシュしていました。
- フィルターが一致しない場合にヘッドレス エクスポートが失敗していました。
- ダッシュボード リンクをたどった後に戻る操作でエラーが発生していました。
- MongoDB の `VerifyConnection` が予期せず失敗していました。
- `filterValueChangedEvent` が正しく発火しないリグレッションが発生していました。
- YouTube OAuth に必要な設定エントリが欠落していました。
- LinkedIn コネクタで非推奨のメトリクスが原因で失敗が発生していました。
- Excel データ ソース アイテムの「最初の行をタイトルとして使用」パラメーターが正しく設定されていませんでした。
- データ ソース セレクター ダイアログでタイトルが表示されていませんでした。

## 1.8.4 (Mar 5th, 2026)

### New Features

#### All Platforms

- New data source: MariaDB.
- Redshift now supports stored procedures.
- KPI visualizations now support conditional formatting.
- Added "Between" and "Not Between" number comparison operators for conditional formatting.
- Keyboard accessibility improvements in View Mode for grid and pivot visualizations.
- Localization now uses the user's language preference instead of the server locale. This affects labels such as "Grand Total" in Excel export, and "Previous" and "Current" in KPI visualizations.
- Elasticsearch now supports parameterized queries.
- MySQL now supports timezone conversion.
- Added a "Remove" button to the visualization editor fields list.
- Added a search box to the visualization type selection dialog.
- Added an `onFilterValueChanged` event to the RevealView. The event fires when the user uses the filtering UI or API to modify the selection of a filter.

```javascript
revealView.onFilterValueChanged = (args) => {
    console.log("Filter:", args.filter);
    console.log("Source:", args.source.title);
    console.log("Old value:", args.oldValue);
    console.log("New value:", args.newValue);
};
```

### Bugs

#### All Platforms

- The "Null or empty" filter option text is now localized.
- Switching visualizations quickly when using statistical functions could lose the original baseline.
- MongoDB blending regression.
- Cache not working in some scenarios for NodeJS and Java SDKs.
- Pivot Excel export headers missing when grand totals are visible.
- Dashboard filter refresh rate ignoring the metadata screen expiration setting.
- Stacked chart y-axis range only using first value field's range.
- Combination chart: changing the display order alters the y-axis range.
- Local evaluation of "not equals" operators incorrect.
- ScatterMap null reference exception when reloading data.
- Date range generation for quarter-based rules incorrect on web.
- SSAS hierarchical filters not working correctly.
- MySQL error when the database name includes a hyphen.
- Field search box not showing up in the visualization editor.
- Dashboard filter binding issues.
- Auto connect filters issues.
- Headless export inconsistencies with deferred rendering.
- Maximized visualization sizing and loading incorrect when dashboard has global filters.
- Multiple visualization editors could appear simultaneously in the dashboard layout.
- Show data labels setting not applied in Excel export.
- Data source icon not displaying for some data sources.
- Maximized visualization state incorrectly reported after minimizing.
- Headless export null pointer when the server returns 4xx or 5xx errors.
- Exporting a dashboard containing text widget could fail.
- Null values not treated as the smallest value when sorting.
- Azure Analysis Services could cause a null reference when global filters are present.

#### Java

- Headless export crash when exporting a grid visualization.

## 1.8.3 (2026 年 1 月 9 日)

### 新機能

#### すべてのプラットフォーム

- 条件付き書式の形状選択ポップアップが改善され、クリア オプションが含まれるようになりました。
- 新しい円チャートとドーナツ チャートが一般利用可能になりました。この更新された円チャートとドーナツ チャートは、以前の円チャートとドーナツ チャートの表示形式を置き換えます。
- ヘッドレス エクスポートが最適化され、より信頼性が高く、わずかに高速になりました。
- SQL Server では、計算フィールドを作成するときに `ISEMPTY` 関数がサポートされるようになりました。
- onUrlLinkRequested イベントで null が返されると、ナビゲーションがキャンセルされるようになりました。
- 大きい数値の形式がローカライズされるようになりました。
- ダッシュボード フィールド フィルター値のフィールドとは異なるフィールドをダッシュボード フィルターのラベルに使用できるように UX が改善されました。
- Elasticsearch にいくつかの改善が加えられました: `FORMATDATE` 関数のサポートの追加、`LOG` 関数 (単一パラメーター呼び出し) の問題の修正、`FYEAR` (会計年度) 関数の問題の修正、SQL インジェクション攻撃を防ぐための改善。
- データ ソース アイコンを非表示にしたり変更したりできるようになりました。

```js
revealView.onAssetRequested = (args) => {
    // Use default
    return null;
    
    // Hide icon
    return { visible: false };
    
    // Custom icon
    return { imageUrl: "./images/custom.jpg" };

    // Conditional
    if (args.dataSource instanceof RVSqlServerDataSource) {
        return { imageUrl: "./images/sqlserver.jpg" };
    }
};
```

- 定義済みの計算フィールドのサポートが追加されました。

```csharp
//Registration
mvcBuilder.AddReveal(builder =>
{
    builder.AddDataModelProvider<MyDataModelProvider>();
});

//Implementation example

internal class MyDataModelProvider : IRVDataModelProvider
{
    private static readonly List<RVDataModelCalculatedField> calculatedFields;

    static MyDataModelProvider()
    {
        calculatedFields = new List<RVDataModelCalculatedField> {
            new RVDataModelCalculatedField("GrossAmount", "Gross Amount", RVDashboardDataType.Numeric, "[UnitPrice] * [Quantity]"),
            new RVDataModelCalculatedField("DiscountAmount", "Discount Amount", RVDashboardDataType.Numeric, "[GrossAmount] * [Discount]"),
            new RVDataModelCalculatedField("NetAmount", "Net Amount", RVDashboardDataType.Numeric, "[GrossAmount] * [Discount]")
        };
    }

    public Task<List<RVDataModelCalculatedField>> GetCalculatedFieldsAsync(RVDataSourceItem dsItem, IRequestContext userContext)
    {
        if (dsItem.Title == "Order Details")
            return Task.FromResult(calculatedFields);
        else
            return Task.FromResult<List<RVDataModelCalculatedField>>(null);
    }

    public Task<List<RVDataModelMeasure>> GetMeasuresAsync(RVDataSourceItem dsItem, IRequestContext userContext)
    {
        if (dsItem.Title == "Order Details")
            return Task.FromResult(new List<RVDataModelMeasure> {
                new RVDataModelMeasure("Total Revenue", "sum([NetAmount])", "Total Revenue (net)"),
                new RVDataModelMeasure("ASP", "sum([NetAmount]) / SUM([Quantity])", "Revenue-weighted price per unit")
            });
        else
            return Task.FromResult<List<RVDataModelMeasure>>(null);
    }

    public Task<List<RVDataModelField>> EditSchemaAsync(RVDataSourceItem dsItem, List<RVDataModelField> baseSchema, IRequestContext requestContext)
    {
        if (dsItem.Title == "Order Details")
        {
            baseSchema.FirstOrDefault(f => f.Name == "Discount").DefaultAggregation = RVDashboardAggregationType.CountDistinct;
            return Task.FromResult(baseSchema);
        }
        else
        {
            return Task.FromResult<List<RVDataModelField>>(null);
        }
    }
}
```

- MongoDB で `ENDOFMONTH` 関数がサポートされるようになりました。

### バグ修正

#### すべてのプラットフォーム

- TypeScript で RedisCacheOptions の型定義が不足している問題。
- パーセンテージベースのチャートに大きい数値の書式設定が正しく適用されない問題。
- Elasticsearch でインデックス プレビュー時にエラーが発生する問題。
- MySQL ストアド プロシージャ パラメーターがフィルター バインディング オプションとして表示されない問題。
- onFiltersChanged イベントがインタラクティブ フィルタリングに対して発生するが、selectedValues プロパティが更新されない問題。
- KPI 表示形式が最小化モードでラベルと重なる場合がある問題。
- Google Analytics で一部のメジャーの集計が正しくない問題。
- Google Analytics で日付階層を使用すると、誤ったメトリック値が表示される問題。
- [データ ラベルを表示] をオフにしてもラベルが非表示にならない問題。
- マップ表示形式を含むヘッドレス エクスポートが失敗する問題。
- `RevealSdkSettings.FormattingProvider` が定義されている場合、大きい数値の書式設定が正しく機能しない問題。
- Analysis Services でカスタム日付範囲が機能しない問題。
- 凡例を下部に設定すると円チャートとドーナツ チャートが消える問題。
- ARM アーキテクチャの macOS でアクセスすると Analysis Services がクラッシュする問題。
- テーマのカスタム フォントが使用されない問題。
- カスタム テーマが Reveal のデフォルトに置き換えられる問題。
- クエリ結果から null 日付を読み取ると MySQL エラーが発生する問題。
- カスタム表示形式にフィールドのラベルが含まれない問題。
- 散布図の表示形式で、インタラクティブ フィルタリングのツールチップに誤ったテキストが表示される問題。

#### Java

- 数値フィルターが整数ではなく小数を送信する問題。

## 1.8.2 (2025 年 11 月 11 日)

これは、Redis Cache サポートの重大な問題を修正し、Node.js の TypeScript サポートを追加する重要なパッチリリースです。**Redis Cache (1.8.1 で導入) を使用している場合は、このバージョンにアップグレードする必要があります。**

### バグ修正

#### すべてのプラットフォーム

- 構成された Redis Cache が正しく機能しない重大なバグを修正しました。

#### Node

- 開発エクスペリエンスと型安全性を向上させるための TypeScript 型定義を追加しました。

## 1.8.1 (2025 年 11 月 5 日)

### 新機能

#### すべてのプラットフォーム

- 条件付き書式が強化され、ルールとスタイルを構成できるようになりました。現在サポートされている表示形式は、グリッド、ピボット、テキスト ビュー、棒チャートと柱状チャートです。
- 新しいデータ ソース: Elasticsearch。
- 新しいキャッシュ プロバイダー: Redis。

Java:

```java
initializeParameterBuilder.enableRedisCache((options) -> {
    options.setConnectionString("localhost:6379");
});
```

ASP.NET:
```csharp
builder.AddRedisCache((options) => {
    options.ConnectionString = "localhost:6379";
});
```

Node:

```ts
const revealOptions = {
        ...
	redisOptions: { connectionString: "localhost:6379" }
}
```

- 複数の日付ダッシュボード フィルターが一般利用可能になりました。
- RevealView の `showCancel` プロパティを設定すると、ダッシュボードの編集時にキャンセル ボタンをプログラムで非表示にすることができます。
- RevealSdkSettings で `theme` プロパティが設定されると、RevealView の外観が自動的に更新されるようになりました。
- MongoDB プロバイダーはグリッド ページングをサポートするようになりました。
- Snowflake プロバイダーはグリッド ページングをサポートするようになりました。
- RevealView の `exitEditMode` は、編集モードを終了したかどうかを示すブール値を返すようになりました。
- SQL Server の EMPTY 関数のサポートが追加されました。
- ページングをサポートするデータ ソースでデータ ブレンドを使用する際のグリッド ページングのサポートが追加されました。
- CSV のエクスポートのサポートが追加されました。
- 読み取り専用フィルターのサポートが追加されました。
- ダッシュボード フィルターを非表示にするサポートが追加されました。
- 表示形式エディターの [設定] タブからラジアル線軸の範囲をカスタマイズするためのサポートが追加されました。
- フィルター ダイアログの [フィールドの選択] ポップアップに、フィールドの上にストアド プロシージャがリストされるようになりました。


#### Java

- JTDS ドライバーは mssql-jdbc (v12.10.1.jre11) に置き換えられました。
- RVJDBCPropertiesCredentials は使用されなくなり、削除されました。

### バグ修正

#### すべてのプラットフォー

- Pivot テーブルで数値フィールドを並べ替えるとクラッシュする問題。
- Excel エクスポート時、タイトルにダッシュを含む列ヘッダーの問題。
- ダッシュボード編集中、`PRE` 要素が HTML body に直接追加される問題。
- 棒と柱状チャートで軸ラベルが重複表示される問題。
- RVDashboard の `onDateFilterChanged` が常に最初の日付フィルターを報告する問題。
- ブレンディング列追加時にグリッド ページングが無効になる問題。
- 表示形式エディターにデータ切り捨てインジケーターが表示されない問題。
- ブラウザーがバックグラウンド時にチャートが消える場合がある問題。
- カスタム表示形式使用時にダッシュボードをスクロールできない問題。
- REST データ ソースでデータ フィルター展開時 "Invalid DateTime" エラーが発生する問題。
- RevealView の `onVisualizationEditorClosing` イベントでイベント キャンセル時に例外が発生する問題。
- `onUrlLinkRequested` イベントが 「Visualization Maximized」 のダッシュボード リンク  トリガーで呼ばれない問題。
- フィルターに 3000 を超える項目がある場合、フィルタリング後に値の選択解除が機能しない問題。
- 時系列軸ラベルが設定した日付表示形式に従わない問題。
- 日付フィルターを接続した表示形式のダッシュボード リンクが開かない問題。
- データ更新後にフィルター値が更新されない問題。
- Analysis Server プロバイダーが日付を日付ディメンションとして表示しない問題。
- フィールドの書式設定タイプを通貨に変更した際、通貨記号ドロップダウンが表示されない問題。
- 散布図の表示形式保存または更新時にズームがリセットされる問題。
- API でダッシュボード日付フィルター ルールを 「すべての期間」 に設定した場合にデータが表示されない問題。

#### Java

- ヘッドレス エクスポートがブラウザー クライアントのロケールではなく OS ロケールを使用する問題。

## 1.8.0 (2025 年 9 月 3 日)

### 重大な変更

- .NET 6 のサポートは削除されました。

### 新機能

#### すべてのプラットフォーム

- Snowflake のキーペア認証に対応しました。
- Snowflake のストアド プロシージャに対応しました。
- 依存関係 `Snowflake.Data` が v4.8.0 に更新されました。
- SQL Server のストアド プロシージャ呼び出し時に、手動のステートメント構築ではなくコマンド パラメーターを使用するようになりました。
- Node で使用されるネイティブ バイナリが .NET 8 に更新されました。
- Redshift がグリッド行のページングに対応しました。

### バグ修正

#### すべてのプラットフォーム

- データが存在しない状態で「並べ替え条件」ラベルでフィールドを選択すると、「Index was outside the bounds of the array. (インデックスが配列の範囲外です)」というエラーが発生する問題を修正しました。
- エクスポート ボタンをクリックした後にローディング スピナーが表示されず、複数回クリックできてしまう問題。
- Chrome のデバイス ツールバー使用時にスクロールすると RevealView が応答しなくなる問題。
- 複数フィールドで値による並べ替える際にピボット展開が壊れる問題。
- ヘッドレス エクスポート時の `VisualizationOptions.ShowFilters` に関連する問題。
- コンテンツに改行が含まれる場合、表示形式の説明が表示されない問題。
- Amazon Athena でグリッドのページングが動作しない問題。
- REST データ ソース使用時にダッシュボード フィルターがカスケードしない問題。
- MongoDB の計算フィールドで日付に数値を加算・減算すると誤った結果になる問題。
- フィルター選択後に折れ線チャートがデータを表示しない問題。
- MySQL がストアド プロシージャおよびそのパラメーターを重複して生成する問題。
- ダッシュボードに日付の表示形式フィルターが含まれると、ヘッドレス エクスポートでコンソール エラーが表示される問題。
- ダッシュボードを Excel にエクスポートした際、部分的に不正な .xslx ファイルが生成され、開く前に修復が必要となる場合がある問題。
- グローバル フィルターで「複数」かつ「必須」を設定し「すべて」を選択した場合に、最初のオプションのみが選択される問題。
- 積層型縦棒でズームイン・ズームアウト時にゴースト効果が発生する問題。
- ヘッドレス エクスポートが設定されたエクスポート言語を使用しない問題。
- 会計年度・学期・四半期を扱う場合に、ドリルダウン/ドリルアップのナビゲーション パス ラベルに不整合が発生する問題。
- コンテンツに改行が含まれる場合、ダッシュボードの説明が表示されない問題。

#### ASP.NET

- `ImageExportOptions` コンストラクターに `InitScript` が含まれていない問題。
- `ExportOptions` コンストラクターに `IncludeFiltersSummaryPage` が含まれていない問題。

#### Node

- MacOS ARM64 でパッケージ インストール時に x64 ネイティブ バイナリがダウンロードされる問題。

## 1.7.6 (2025 年 7 月 22 日)

重大なバグを修正した緊急パッチ リリース。

### バグ修正
- データが存在しない状態で「並べ替え条件」ラベルでフィールドを選択すると、「Index was outside the bounds of the array. (インデックスが配列の範囲外です。)」というエラーが発生する問題を修正しました。
- `ERROR TypeError: $.ig.SdkDashboardDocument.fromJson is not a function` というエラーによりサムネイルが正しく表示されない不具合を修正しました。

## 1.7.5 (2025 年 7 月 8 日)

### 新機能

#### すべてのプラットフォーム

- Databricks は現在、個人アクセス トークン、OAuth トークン パススルー、OAuth クライアント資格情報、Microsoft Entra ID クライアント資格情報などの認証タイプをサポートするようになりました。
- Reveal はネイティブ JS プロトタイプ (Array など) を拡張しなくなりました。
- 日付フィルターがダッシュボードの `filters` コレクションに含まれるようになりました。
- `weekLevelEnabled` を `true` に設定することにより、`onFieldsInitializing` を通じてフィールドにオプトインの週の日付集計が追加されました。

```js
revealView.onFieldsInitializing = function (args) {
    args.fields.forEach(f => {
    if (f.type == $.ig.RVDashboardDataType.Date || f.type == $.ig.RVDashboardDataType.DateTime) {
        f.weekLevelEnabled = true;
    }});
};
```
- 編集モードに入ると、強調表示フィルターが削除されるようになりました。
- 依存関係 ANTLR が v4.13.1 に更新されました。
- Redshift コネクターは、同じ AWS クラスターに含まれるデータベースのクロス データベース ブレンディングをサポートするようになりました。
- 既存の日付ダッシュボード フィルターのルールと範囲のプロパティを API 経由で設定できるようになりました。

```js
revealView.dashboard.filters[0].rule = new $.ig.RVDateRule($.ig.RVPeriodRelation.Last, 2, $.ig.RVPeriodType.Day);
//-or-
revealView.dashboard.filters[0].range = new $.ig.RVDateRange(new Date(2023, 0, 1), new Date(2023, 11, 31));
```

- 複数の日付ダッシュボード フィルターのサポートがベータ機能として追加されました。
- `RVDashboard.dateFilter` は非推奨です。互換性のため当面は残されていますが、存在する場合は最初の `DateDashboardFilter` を参照します。

#### Java

- 依存関係 ANTLR が v4.13.2 に更新されました。
- 依存関係 okhttp が v4.12.0 に更新されました。

#### Node

- ヘッドレス Excel エクスポートでフィルターと日付フィルターがサポートされるようになりました。
- Puppeteer が Chrome を別の場所に展開するようになったため、nodemon を使用している場合は該当ディレクトリを除外するよう設定を更新してください。

```json
"nodemonConfig": {
  "ignore": ["chrome-headless*/*"]
}
```

### バグ修正

#### すべてのプラットフォーム

- ヘッドレス エクスポート時に JS ファイルが不足していることによるコンソール エラー。
- 複製されたテキスト ボックスで説明文が消えます。
- ダッシュボードにテキスト ボックスの表示形式が含まれていると、ヘッドレス エクスポートが失敗します。
- ドリルダウンを解除すると強調表示が失われる問題 (フィルターは維持されている)。
- 強調表示のフィルター設定により、他のチャートに 1 日余分に表示される問題。
- 強調表示がエクスポート時に正しく表示されない問題。
- 表示形式エディターに強調表示フィルターが表示される問題。
- 「次の」期間関係を持つ DateRules では、2日以上の場合に正しい日数を表示しない問題。
- 棒と柱状チャートの表示形式では、最初の読み込み時にプロット領域が適切に使用されない問題。
- 日時フィルターのメニューに AllTime をカスタム項目として追加すると、メニュー項目が重複して表示される問題。
- 散布図の表示形式を使用すると、マップの中心が移動する問題。
- 複数のグリッドの表示形式を含む Excel エクスポート時にダイアログが重複表示される問題。
- 階級区分図では、「アメリカ合衆国の州」マップを使用する時、州の扱いが正しくない問題。
- ピボット表示形式にてツールチップ フィルターを適用後に null 参照例外が発生する問題。
- グリッド表示形式で表示形式タイプを変更すると、表示形式が消えコンソール エラーが発生する問題。
- カテゴリー フィールドでのダッシュボード リンク パラメーターが機能しない問題。
- 範囲が設定されていない CustomRange フィルターを含むダッシュボードを開くと null 参照エラーが発生する問題。
- 階層が定義されていない単一の日付フィールドでもドリルダウンが可能になる問題。
- ドリルアップ/ドリルダウン時に日付形式が失われる問題。
- ツールチップのフィールド項目がフィールド ラベルを使用しない問題。
- フィルター ラベルに含まれる日本語がヘッドレス エクスポートによる PDF ファイルで文字化けする問題。
- 新規作成した円チャートが PDF に正しくエクスポートされない問題。
- グリッド ページングではデータが 2 回読み込まれる問題。
- 長い凡例が正しく表示されない問題。
- 「現在までの …」フィルターを使用してピボットを展開すると、間違ったデータが表示される問題。
- 日付範囲フィルター「過去 12 か月」には現在の月のデータが含まれる問題。
- モバイル表示でフィルターの不透明度が通常サイズよりも濃く表示される問題。
- 他のピボット行が存在する場合、展開機能が正常に動作しない問題。
- 項目が重複している場合、アドホック ピボット展開機能が正しく動作しない問題。
- 空の要素でドリルダウンを実行するとクラッシュが発生する問題。
- 展開済みのピボット行に対するドリルダウンが正しく動作しない問題。
- API を使用して日付グローバル フィルターの範囲を設定しても、UI が更新されない問題。
- 日付フィルターを変更した後、視覚化を更新するには更新が必要です。
- Excel データ ソースで日付列が数値として検出される問題。
- 生データ画像のエクスポート時にクラッシュが発生する問題。
- API を使用して作成直後の日付グローバル フィルターを変更しても UI が更新されない問題。

## 1.7.4 (2025 年 5 月 6 日)

### 新機能

#### すべてのプラットフォーム

- 新しいデータ ソース: Databricks。
- フィールド エディターが改善され、オプション カテゴリごとのタブが追加されました。
- ベータ機能 API が追加されました。

```js
// Enable beta feature
$.ig.RevealSdkSettings.betaFeatures.enable("newDonutChart", "newPieChart");

// Disable beta feature
$.ig.RevealSdkSettings.betaFeatures.disable("newDonutChart", "newPieChart");
```

- チャート ツールバーが正式リリースされました。RevealView の `showToolbar` プロパティを通じて有効または無効にできます。このプロパティのデフォルト値は `false` です。
- インタラクティブなフィルタリングが正式リリースされました。この機能を有効にするには、RevealView で `interactiveFilteringEnabled` を `true` に設定します。ツールチップの 「Filter By」 をクリックすると、この機能によって他のチャートのデータが強調表示されます。
- 表示されるパーセンテージの小数桁を構成するための新しいプロパティがスライス チャートの表示形式エディターに追加されました。
- `database` プロパティを含むデータ ソースでは、そこから派生したデータ ソース項目には、デフォルトで `database` プロパティが設定されなくなりました。これにより、RVDataSourceItem の `database` プロパティを設定することが必須ではなくなりますが、セキュリティ上の理由から、null に設定する場合でも明示的に設定することを強くお勧めします。
- RVAmazonWebServicesCredentials にオプションの `sessionToken` パラメーターのサポートが追加されました。

#### Node

- `dashboardProvider` と `dashboardStorageProvider` は、ストリームに `Readable` 型定義のストリームを使用するようになりました。これにより、ファイルよりも多くの場所をサポートできるようになります。

### バグ修正

#### すべてのプラットフォーム

- 単一の表示形式モードを使用すると、UI 要素の位置がずれて表示されます。
- エディターで可視化フィルターを変更しても反映されません。
- いくつかの数値変換によりクラッシュが発生します。
- ヘッドレス エクスポートでは、`PREVIOUS_YEAR` フィルターの設定は機能しません。
- ダッシュボードにエラーのある表示形式がある場合、Excel エクスポートは失敗します。
- 年と四半期の階層のダッシュボード リンクで計算された日付範囲が間違っています。
- 展開またはドリルダウンし、会計年度の日付フィールドにフィルターを適用すると、誤ったデータが表示されます。
- 前の数値が負の場合、KPI vs Time の % の増加の符号が正しくありません。
- ヘッドレス エクスポートでは、PDF をターゲットにする場合、各表示形式のグローバル フィルターと表示形式フィルターが欠落します。
- 一部の表示形式では SSAS のパフォーマンスが低下します。
- `NotEquals` および `NotContains` フィルターは SSAS では機能しません。
- ヘッドレス エクスポートでは日付フィルターが「 Unnamed 」として表示されます。
- インターフェイス `IRVDateFilterMenuItem` は、「infragistics.reveal.d.ts」 ファイルの RevealApi 名前空間の一部ではありません。
- PowerPoint エクスポートではトークンと Luis の名前が表示されています。
- Google Analytics や同様のデータ ソースを使用した日付の強調表示が機能しません。
- ツールチップに合計を表示するフラグは無視されます。
- 必要なプロパティが設定されていない場合、Google Analytics のデータ ソース選択がクラッシュします。
- 棒チャート またはスライス チャートの表示形式で、計算フィールドの値に Infinity が含まれると 「value.toFixed is not a function (value.toFixed は関数ではありません)」 というエラーが発生します。
- 表示形式の説明がタイトルと重複しています。
- 数値 0 のセルを含む Excel エクスポートは空として表示されます。

#### Java

- マップビ表示形式を使用して表示形式をエクスポートするときに、黄色の 「configure」 バナーが表示されます。

## 1.7.3 (2025 年 3 月 4 日)

### 新機能

#### すべてのプラットフォーム

- 軸タイトルは現在一般提供されており、エディターの表示形式フィールドをクリックして専用のテキスト ボックスからカスタマイズできます。
- 固定線が一般利用可能になりました。
- 数値軸を含むチャートの表示形式が強化され、ラベルの重複の可能性が減りました。
- チャートの凡例を表示形式の上部または下部に配置できるようになり、さらに左、右、または中央にカスタマイズできるようになりました。これらのオプションは、表示形式エディターの [設定] タブにあります。
- グリッド ページングでは、列ヘッダーにある並べ替えアイコンを使用した並べ替えがサポートされるようになりました。
- 列の表示形式ではラベルが列の上に表示されるようになり、棒の表示形式ではラベルが棒の右側に表示されるようになります。
- 表示形式におけるラベルの非表示と表示がさらに強化されました。
- `revealView.onDateFilterMenuOpening` の `args.items` プロパティは、`IRVDateFilterMenuItem` オブジェクトの配列を使用するようになりました。

```js
revealView.onDateFilterMenuOpening = function(args)
{
    var list = args.items; //List of IRVDateFilterMenuItem objects
    var pos, newItem;

    //Add "Last 2 months" to the months section
    pos = list.findIndex(obj => obj.title === "Month to date"); //Last item in the months section
    var lastTwoMonthsRule = new $.ig.RVDateRule($.ig.RVPeriodRelation.Last, 2, $.ig.RVPeriodType.Month);
    newItem = new $.ig.RVDateFilterMenuOption(lastTwoMonthsRule);
    list.splice(pos + 1, 0, newItem);

    //Remove the "Today" option
    pos = list.findIndex(obj => obj.title === "Today");
    list.splice(pos, 1);

    //Add "First week of 2024" to a new section at the end of the menu
    list.push(new $.ig.RVDateFilterMenuSeparator()); //Add section separator
    var firstWeek24Range = new $.ig.RVDateRange(new Date("2024-01-01"), new Date("2024-01-31"));
    newItem = new $.ig.RVDateFilterMenuOption(firstWeek24Range, "First week of 2024")
    list.push(newItem);
};
```

#### Node

- 依存関係 `puppeteer-core` が `14.1.2` から `24.1.1` に更新されました。

### バグ修正

#### すべてのプラットフォーム

- `RevealView` の `serialize` プロパティは、実際にはバイト配列を返す問題。
- ヘッダー、タイトル、フィルターを非表示にした場合、単一の表示形式モードでチャートの上部に空白スペースが表示される問題。
- `RVIntegratedAuthenticationCredential` を使用するとエラーが発生する問題。
- `showHeaders` が `false` に設定されている場合、最大化後に表示形式フィルターが非表示になる問題。
- Analysis Services は、一部のロケール/カルチャでは間違った値を返す問題。
- ダッシュボード フィルターの 「値の選択」 を選択するとクラッシュする問題。
- パーセンテージと列を使用した条件付き書式が機能しない問題。
- `ChangeDataSourceItemAsync` のデータ ソース ID が正しくない問題。
- ヘッドレス エクスポートで作成された PDF ファイルで日本語が文字化けする問題。
- エクスポートされた PDF ファイルでは日本語の日付形式が正しくない問題。
- ヘッドレス エクスポートで作成された PDF ファイルのダッシュボードタイトルに、不要な番号 「(1)」 が表示される問題。
- ダッシュボード/表示形式フィルターの日付形式が日本語では正しくない問題。
- ダッシュボード フィルターは、接続されていない場合でも、最大化されるとすべての表示形式に表示される問題。
- 表示形式を最大化するとフィルターは消える問題。
- 積層型棒チャートではカテゴリ ラベルが逆の順序で表示される問題。
- API 経由でダッシュボードの日付フィルターに `DateRule` を設定するときにエラーが発生する問題。
- XMLA 表示形式のメニューから表示形式フィルターに `DateRule` を設定するときにエラーが発生する問題。
- 複合の表示形式を作成または読み込むときにクラッシュします。
- グリッドからダッシュボードの日付フィルターへのダッシュボードのリンクが機能しない問題。
- エクスポート関連のエンドポイントのコンテンツ タイプ応答ヘッダーがない問題。
- インタラクティブ エクスポートの例外がユーザーに通知されない問題。
- データ切り捨てインジケーターの配置が間違っている問題。
- ダッシュボード フィルターを使用した Analysis Services では、Excel へのエクスポートが失敗する問題。
- (ベータ版) ツールバーのアイコンの位置がずれている問題。
- (ベータ版) ツールバーのボタンでは、アクションを実行するためにダブルクリックする必要がある問題。

#### Java

- 午後の時間帯に REST データ ソースから日付フィールドをクエリすると、時間コンポーネントには正午が表示される問題。

## 1.7.2 (2025 年 1 月 20 日)

### 新機能

#### すべてのプラットフォーム

- (ベータ版) `onMenuOpening` を使用してツールバーのカスタム メニュー項目のサポートが追加されました。
- (ベータ版) 同じ表示形式内でフィルタリングされたデータを比較できます。インタラクティブ フィルタリングが強化され、XMLA データ ソースがサポートされるようになりました。複数の表示形式がある場合に、「フィルター条件」オプションが表示されるようになりました。さらに、階級区分図では選択した国が強調表示されます。フィルターが追加されると、変更を防ぐために読み取り専用になります。日付によるフィルタリングも可能になりましたが、選択できる日付値は 1 つに制限されています。
- (ベータ版) 表示形式エディターの設定ペインで、軸タイトルを「なし」、「X 軸」、「Y 軸」、または「両方」のオプションで制御できるようになりました。この機能を有効にするには、`$.ig.RevealSdkSettings.enableBetaFeatures` を `true` に設定します。
- PostgreSQL データ プロバイダーは、マテリアライズド ビューをサポートするようになりました。
- BigQuery データ プロバイダーはデータ ブレンディングをサポートするようになりました。
- ドーナツ型チャートの表示形式では、ラベルなし、ラベルのみ、値のみ、ラベルと値の両方、といった中央ラベル モードがサポートされるようになりました。
- Snowflake データ ソースの依存関係 Snowflake.Data が v2.0.18 に更新されました。
- 日付フィルター プリセット ドロップダウンでは、使用可能な日付フィルターの編集、および `onDateFilterMenuOpening` イベントによる独自のフィルターの追加がサポートされるようになりました。半期ベースの日付ルールのサポートも追加されました。

```js
revealView.onDateFilterMenuOpening = customizeDateFilterMenu;
//revealView.ShowDateFilterDropdown = false; //Hides the button that shows the dropdown altogether

function customizeDateFilterMenu(args)
{
  //if(![my_access_check]) { //Perform access check to the filter menu
  //  args.Cancel = true; //Cancel opening of filter items list
  //  return;
  //}

    var list = args.Items; //List of RVDateFilterMenuItem objects
    var pos;

    //Add "Last 2 months" to the "months" section
    pos = list.getItemIndex("Month to date"); //Obtain the beginning of the "years" section
    var lastTwoMonthsRule = new $.ig.RVDateRule($.ig.RVPeriodRelation.Last, 2, $.ig.RVPeriodType.Month);
    list.insert(pos + 1, lastTwoMonthsRule); //Insert using helper

    //Add "Last 2 weeks" to a new section after the "days" section
    pos = list.getItemIndex("Last 7 days");
    list.insertSeparator(pos + 3);
    var lastTwoWeeksOpt = new $.ig.RVDateFilterMenuOption(new $.ig.RVDateRule($.ig.RVPeriodRelation.Last, 2, $.ig.RVPeriodType.Week));  //Instantiate RVDateFilterMenuOption directly
    list.insert(pos + 4, lastTwoWeeksOpt);

    //Remove "Today" option
    var todayItem = list.getByTitle("Today");
    list.remove(todayItem);

    //Add "First week of 2024" to a new section at the end of the menu
    list.addSeparator();
    var firstWeekOf2024Range = new $.ig.RVDateRange(new Date("2024-01-01"), new Date("2024-01-07")); //Customized description
    list.add(firstWeekOf2024Range, "First week of 2024");
}

//The new rules also integrate with the existing filters API
revealView.dashboard.dateFilter = new $.ig.RVDateDashboardFilter(new $.ig.RVDateRule($.ig.RVPeriodRelation.Last, 3, $.ig.RVPeriodType.Day));
```

- ダッシュボード フィルターは表示形式に自動的に接続を試行するようになりました。接続できない場合は、以前と同じように手動接続を使用できます。
- ダッシュボード ヘッダーとは独立してダッシュボード タイトルの表示・非表示を切り替える `showTitle` プロパティが `RevealView` に追加されました。デフォルト値は `true` です。
- `RevealView` に `ShowSave` プロパティが追加されました。このプロパティは、保存ボタンが表示されるかどうかを決定します。デフォルト値は `true` です。
- 軸グリッド線は、表示形式エディターの設定ペインで、なし、水平、垂直、または両方のオプションを使用して制御できるようになりました。
- `RevealView` に、最大化時に表示形式フィルターの表示を切り替える `showVisualizationFilters` プロパティが追加されました。デフォルト値は `true` です。

#### ASP.NET & Node

- Microsoft の SQLite 実装に対応し、Web 上でのオプションとして暗号化のサポートが追加されました。暗号化を有効にするには、安全且つ空でないパスワードを使用して `RevealEmbedSettings.EnableEncryption("yourpassword")` を呼び出す必要があります。デフォルトでは、暗号化なしのレガシー SQLite 実装が引き続き有効になっています (`RevealEmbedSettings.IsLegacyCacheEnabled = true`)。このフラグを `false` に設定することで、暗号化なしの Microsoft 実装に切り替えることができます。注: `EnableEncryption` は、レガシー実装を自動的に無効にします。この変更は、元の SQLite ライブラリを廃止するための移行の開始を示しています。この期間中のフィードバックを歓迎します。

ASP.NET:
```csharp
builder.Services.AddControllers().AddReveal(revealSetupBuilder =>
{
    revealSetupBuilder.AddSettings(
    settings => 
    {
        settings.IsLegacyCacheEnabled = true;  
        //settings.EnableEncryption("optional-password"); //this method isn't called by default
    });
});
```

Node:
```js
const revealOptions = {
    //...
    isLegacyCacheEnabled: true,
    //enableCacheEncryption: true,
    //cacheEncryptionPassword: "optional-password",
}
app.use('/', reveal(revealOptions));
```

### バグ修正

#### すべてのプラットフォーム

- スライスベース (円チャート、ドーナツ型チャート、ファンネル チャート) および散布マップの表示形式では、`onVisualizationDataPointClicked` が呼び出されませんでした。
- `TODAY`/`NOW` 計算フィールド関数を使用すると、データが間違っている可能性があります。
- 最大軸値の設定時にエラーが発生します。
- 他のウィジェットが異なる XMLA データ ソースからのものである場合、XMLA データ ソースからのウィジェットを強調表示する際にエラーが発生します。
- XMLA データ ソースからのフィルターにより、他のデータ ソースを使用するウィジェットへの自動接続が可能になり、表示形式が壊れます。
- XMLA グローバル フィルターが機能しません。
- 一部の読み込みシナリオでは、ダッシュボードの識別子が null に設定されていました。
- Google アナリティクス 4 のフィルターとグローバル フィルター値の読み込みエラーが発生します。
- 最後の固定チャート線フィールドが削除できません。
- 総計を含む表示形式で SSAS 'FillTotalsInRow' エラーが発生します。
- SSAS では、一部のチャート タイプを使用しているときにデータが表示されません。
- フィルターを追加するときに「Uncaught TypeError: String.isNullOrEmpty は関数ではありません」というエラーが発生します。
- 十分なスペースがない場合、ラベルが非表示にならないことがあります。
- 生データを表示した後に別のチャート タイプに切り替えると例外が発生します。

## 1.7.1 (2024 年 11 月 5 日)

### 重大な変更

#### すべてのプラットフォーム

- `ChartInteractionEventArgs` は `TooltipShowingEventArgs` に名前が変更されました。

### 新機能

#### すべてのプラットフォーム

- チャートの表示形式では、値 0 のデータ ラベルは自動的に非表示になります。
- カスタム メニュー項目は、`onTooltipShowing` 関数に渡される引数の `customItems` プロパティに `RVTooltipItem` を追加することで、表示形式ツールチップに追加できるようになりました。

```js
revealView.onTooltipShowing = function (args) {
    //A string pointing to the image may be used or an RVImage, such as:
    //var caseIcon = new $.ig.RVImage("https://svgsilh.com/png-512/306879.png", "Case Icon"); 
    var caseIcon = "https://svgsilh.com/png-512/306879.png";
    var openIcon = "https://svgsilh.com/png-512/41335.png";

    if (args.cell.formattedValue == "Digital Security Center")
    {
        args.customItems.push(new $.ig.RVTooltipItem("Critical", "Escalate Incident", caseIcon, (sender, clickArgs) => { console.log("Clicked"); }));
        args.customItems.push(new $.ig.RVTooltipItem("Critical", "Open Incident Report", openIcon, (sender, clickArgs) => { console.log("Clicked"); }));

        args.customItems.push(new $.ig.RVTooltipItem("High", "Send Reminder", null, (sender, clickArgs) => { console.log("Clicked"); }));
        args.customItems.push(new $.ig.RVTooltipItem("High", "Assign Lead Investigator", null, (sender, clickArgs) => { console.log("Clicked"); }));
    }
}
```

- ホバー時にアクションを表示するツールチップの配置が改善されました。
- URL リンクは、`onDashboardSelectorRequested` を実装する必要なく、すぐに使用できるようになりました。
- URL のリンク ダイアログにターゲット設定が追加されました。ターゲットは、引数パラメーターの `target` プロパティを使用して `onUrlLinkRequested` を通じて指定できます。

```js
revealView.onUrlLinkRequested = (args) => {
        args.target = "_blank";
        return "https://www.google.com/";
};
```

- 新しい表示形式を作成するか、既存の表示形式を編集してグリッドに切り替えると、サポートされているデータ ソースでデフォルトでグリッドのページングが有効になっています。
- Shadow DOM を利用する Web コンポーネント フレームワークをより適切にサポートするために、マウスホイールイベントの改善が行われました。
- 高負荷時のリクエスト実行と資格情報解決のパフォーマンスが向上しました。
- クエリ実行のパフォーマンスを向上させるために、MongoDb の match ステージを簡素化しました。

#### ASP.NET

- .NET 8.0 のサポートが追加されました。
- 依存関係 Npgsql v6.0.9 が v7.0.7 に更新されました。
- 依存関係 Snowflake.Data v1.1.4 が v2.0.18 に更新されました。
- Sybase コネクターの場合、依存関係 System.Data.SqlClient v4.7.0 が v4.8.6 に更新されました。

#### Java

- キャッシュ ファイルの場所をカスタマイズできるように、新しい `public InitializeParameterBuilder setCachePath(String path)` メソッドが `InitializeParameterBuilder` に追加されました。

### バグ修正

#### すべてのプラットフォーム

- ツリーマップのツールチップに誤った情報が表示されています。
- プレビュー用にデータが読み込まれている間、「表示するデータがありません」というメッセージが表示されます。
- 複数のデータ ソースが利用可能な場合、InMemory データ ソースではエディターが直接開きます。
- 日付範囲カレンダーが動作しません。
- 計算フィールドをデータ フィルターとして割り当てることは、Postgres では正しく機能しません。
- 計算フィールドでは「並べ替え」を行うことができません。
- 「サーバーでデータを処理」設定で、SQL ベースのプロバイダーの計算フィールドによる並べ替えでエラーが発生します。
- `trunc` 関数は連結内で正しく動作しません。
- グリッドの表示形式を使用してフィールドに構成した場合、大きな数値の書式設定が適用されませんでした。
- 日付表示形式フィルターの選択値を設定するときに、UI に間違った日付書式が表示されます。
- クリック/ホバー イベントで日付の値が正しく報告されません。
- コンボの表示形式では、軸ごとの最低軸の最小値は計算されません。
- 積層型棒の表示形式では、小数を 0 に設定すると、Y軸のマーカーが重複して表示されます。
- Analysis Services ディメンション構造は、更新によってサーバーから更新されません。
- インタラクティブ フィルタリングはラベル ゲージでは機能しません。
- 生データに切り替えてから別の表示形式に切り替えるとクラッシュが発生します。
- ページングされた行グリッドをスクロールして表示するとクラッシュが発生します。
- テキストの表示形式には、「表示するデータはありません」 と表示されます。
- ドーナツ チャートで大きな数値が縮小されずにオーバーフローしています。
- RevealView の `showFilters` プロパティを `false` に設定すると、意図したとおりに機能しません。
- 階層からカテゴリにフィールドをドラッグすると、アプリケーションがクラッシュします。

#### ASP.NET

- Serilog をロガーとして使用すると、メッセージ パラメーターが適切に置き換えられません。

## 1.7.0 (2024 年 9 月 10 日)

### 重大な変更

#### Java

- Spring Boot 2.x はサポートされなくなりました。アプリケーションをホストするには、JDK 17 以降 と Jakarta EE 9 準拠サーバーを備えた Spring Boot 3.x を使用する必要があります。

### 新機能

#### すべてのプラットフォーム

- (ベータ版) カテゴリ チャートに固定線を追加できるようになりました。このベータ機能にアクセスするには、`$.ig.RevealSdkSettings` の `enableBetaFeatures` プロパティを有効にします。エディターの固定行セクションでは、データ フィールド、または最高値、最低値、平均値、または固定値の集計特殊フィールドのいずれかを使用できます。
- 表示形式フィルター API に日付のサポートが追加されました。たとえば、「過去 7 日間」などの日付ベースの表示形式フィルターがある場合、次のコードを使用して、返される `RVDateRange` オブジェクトの `from` プロパティと `to` プロパティをチェックすることで、フィルターが評価した日付範囲を確認できます。

```js
var dateRange = revealView.dashboard.visualizations[0].filters[0].dateRange;
```

- `$.ig.RevealSdkSettings` の `enableBetaFeatures` フラグを必要とせずに、サーバー側グリッド ページングが利用できるようになりました。ページングは​​次のプロバイダーでサポートされています: SQL Server、MySQL、BigQuery、PostgreSQL、SyBase、Athena、Oracle。ストアド プロシージャーをサポートするプロバイダーでは、テーブルのようにクエリを実行して行の範囲を返すことができないため、ストアド プロシージャーを選択するとグリッド ページングが無効になります。さらに、サーバー上でのデータ処理が false の場合、およびブレンドされたデータを使用する場合、ページングは​​使用できません。
- 表示形式レベルの説明が追加されました。表示形式を編集するときに、必要に応じて説明を入力できるようになりました。
- 表示形式ではダッシュボードのリンクが自動的にサポートされるようになりました。デフォルトの機能は、[「ダッシュボードのリンク」](https://help.revealbi.io/ja/web/linking-dashboards/)トピックの手順を使用して上書きできます。
- 表示形式を最大化すると、オーバーフロー メニューから個別に PDF にエクスポートできるようになりました。
- `ExportOptions` オブジェクトの `includeFiltersSummaryPage` プロパティを設定することで、エクスポートでフィルター集計ページを非表示にできるようになりました。例外は NodeJS です。このプラットフォームでは、設定に関係なくフィルターの集計ページは含まれません。
- オーバーフロー メニューまたはフィルター検索ボックスをクリックしたときの背景オーバーレイが明るくなりました。
- グリッド表示形式で非表示フィールドを定義する機能が追加されました。これを使用して、URL またはダッシュボード リンクを定義できます。
- (ベータ版) 同じ表示形式内でフィルタリングされたデータを比較できます。シリーズのツールチップには、選択した値でフィルタリングするオプションが含まれます。表示形式の残りの部分には、フィルタリングされた値と元の値を簡単に比較できるように、両方の値が表示されます。このリリースでは、ファンネル、ツリーマップ、ゲージのサポートが追加されました。この機能は現在、次のグラフ タイプでサポートされています: 縦棒、棒、折れ線、時系列、エリア、ステップ エリア、スプライン、積層型縦棒、積層型エリア、積層型棒、ファンネル、ツリーマップ、ゲージ。この機能を有効にするには、RevealView で `interactiveFilteringEnabled` を `true` に設定します。
- ヘッドレス エクスポートで画像のエクスポートがサポートされます。
- Sql Server Analysis Services データ ソースは `EffectiveUserName` プロパティをサポートするようになり、これにより特定のユーザーになりすますことが可能になりました。このプロパティは、たとえば、userContext に設定されている現在のユーザーの値を使用して `IRVDataSourceProvider` 実装のプロパティを設定することにより、シングル サインオンを実現するために活用できます。

#### ASP.NET & Node

- Windows 統合認証が、SQL Server Analysis Services データ ソースでサポートされます。これを有効にするには、'IRVAuthenticationProvider' 実装で `RVIntegratedAuthenticationCredential` の新しいインスタンスを返します。

#### Java

- Spring Boot v3 のサポートが追加されました。Spring Boot v2.x はサポートされなくなりました。Spring Boot v3 を使用するには、JDK 17 以上を使用し、アプリケーションをホストするための Jakarta EE 9 準拠のサーバーが必要になります。
- ExportTool に ARM64 サポートが追加されました。

### バグ修正

#### すべてのプラットフォーム

- キャッシュされたファイルは、Reveal キャッシュにエントリを追加した後、.tmp ファイルを削除していませんでした。
- フォント サイズを変更した後、テキストエリアフィールドのプレースホルダーの位置がずれます。
- 値またはラベル フィールドで構成された並べ替えが円チャートの表示形式に反映されません。
- TextBox のみを含むダッシュボードを編集するとクラッシュが発生する可能性があります。
- 「今日」と「昨日」の日付フィルターでは、異なるタイムゾーンで誤った値が表示されます。
- マウスが押されたときにクリック可能な要素の背景色が間違っています。
- 日付フィールドに null 値がある場合、Excel エクスポートで間違ったチャートが生成されます。
- カテゴリを使用すると積層型縦棒チャートの色が消えます。
- 散布図では、一部の状態が緑色で表示されます。
- `onFieldsInitializing` を使用してラベルを変更しても、ダッシュボード フィルターのフィールド選択には反映されません。
- 表示形式タイプを変更して Excel にエクスポートすると、フィールドの書式設定が失われます。
- ヘッドレス エクスポート `InitScript` が表示形式で機能しません。
- マップ の形状は https ではなく http から読み込まれます。
- ダッシュボードの説明が body タグの子として追加されます。
- ダッシュボードのリンクは、null または空の文字列値では機能しません。
- Web コンポーネントを使用しているときにダッシュボードのタイトルまたは説明を変更すると、それらのフィールドはデフォルトに戻ります。
- Snowflake メタデータ ブラウザーはすべてのスキーマのテーブルを表示します。

## 1.6.7 (2024 年 6 月 26 日)

### 新機能

#### すべてのプラットフォーム

- 表示形式フィルター (クイック フィルターとも呼ばれます) にプログラムでアクセスし、選択した値を変更するための API が追加されました。

```js
//Add a selected value, specified by index from the list of available values, to a field given its name.
function addSelValueToFilter(fieldName, valueIdx) {
	var flt = revealView.dashboard.visualizations[0].filters.getByFieldName(fieldName);
	var valuesPromise = flt.getFilterValues(); //Retrieve the selectable values for the filter
	valuesPromise.then(function (values) {              
		var selValues = flt.selectedValues;
		selValues.push(values[valueIdx]); //Add the specified value to the selection
		flt.selectedValues = selValues;
	});
}
```
- (ベータ版) 同じ表示形式内でフィルタリングされたデータを比較できます。シリーズのツールチップには、選択した値でフィルタリングするオプションが含まれます。表示形式の残りの部分には、フィルタリングされた値と元の値を簡単に比較できるように、両方の値が表示されます。現在、次のチャート タイプがサポートされています: 縦棒、棒、折れ線、時系列、エリア、ステップ エリア、スプライン、積層型縦棒、積層型エリア、積層型棒。この機能を有効にするには、RevealView で `highlightedFilteringEnabled` を `true` に設定します。
- (ベータ版) 近似曲線、ラベル、ズームなどにすばやくアクセスするための表示形式ツールバーが追加されました。この機能を有効にするには、`$.ig.RevealSdkSettings` で `enableNewToolbar` を `true` に設定します。
- SQL ベースのデータ ソースに対しクライアント側でカスタム クエリを提供できる機能を削除しました。
- RVGoogleAnalyticsDataSource と RVGoogleAnalyticsDataSourceItem は、Google がこのコネクタの API を 2024 年 7 月 1 日に廃止する予定であるため、削除されました。
- RevealView に `onDashboardChanged` イベントを追加しました。

```js
revealView.onDashboardChanged = function (args: DashboardChangedEventArgs) {
  console.log('Dashboard has changed.');
  console.log('Old Dashboard:', args.oldValue);
  console.log('New Dashboard:', args.newValue);

  // Accessing filters for the old and new dashboard
  if(args.oldValue) {
    console.log('Old Dashboard Filters:', args.oldValue.filters);
  }
  if(args.newValue) {
    console.log('New Dashboard Filters:', args.newValue.filters);
  }
};
```
- データ ソース ダイアログ内のテーブルがアルファベット順に並べ替えられるようになりました。この変更は次のコネクタに適用されます: SQL Server、MySql、Postgres、Redshift、Oracle、Snowflake。
- ヘッドレス エクスポートにグリッド データが含まれるようになりました。
- RVGoogleAnalytics4DataSource に `accountId` および `propertyId` プロパティが含まれるようになり、RVGoogleAnalytics4DataSourceItem の該当するプロパティは非推奨になりました。

#### Java

- プロバイダーを実装しなくてもダッシュボードをサーバーに保存できるように、デフォルトの RVDashboardProvider を追加しました。

### バグ修正

#### すべてのプラットフォーム

- ラベル セクションにフィールドが設定されていない XMLA ベースの表示形式をエクスポートすると、Excel エクスポートがクラッシュする問題。
- ChangeDataSourceItemAsync の DataSource ID が正しくない問題。
- ダッシュボードに Sparkline 表示形式が読み込まれたときに例外が発生する問題。
- 無効なキャストによって、グリッド表示形式で例外が発生する問題。
- ブレンディング UI で、ストアド プロシージャーが有効な追加データ ソースとして表示される問題。
- データベースから DateTime.MaxValue を読み取るときにエラーが発生する問題。
- タイトルのないウィジェットを含む Excel ファイルをエクスポートするとクラッシュする問題。
- ピボット表示形式の Excel エクスポートで、展開された行を含む場合に列が混在する問題。
- 折れ線チャートの表示形式をエクスポートするときに、行ヘッダーが null になる問題。
- Excel にエクスポートするときに、予約文字が正しくフィルタリングされない問題。
- Excel エクスポートで、日付の書式設定が適用されない問題。
- フィルター エディターのフィールド リストが、式エディターのフィールド リストに影響する問題。
- SharePoint O365 データ ソースが正しく機能しない問題。
- `datediff` 計算式が、一重引用符ではなく二重引用符で機能する問題。
- BigQuery の日付精密ハンドリングが間違っている問題。
- エディターの検索バーが複数回レンダリングされる問題。
- 計算フィールドを追加した後、フィルターされたフィールド リストが正しくない問題。

#### ASP.NET & Java

- RDASH プロパティが、サーバー上で設定されたものよりも優先される問題。

#### Java

- ExportTool が間違ったパスに作成される問題。

## 1.6.6 (2024 年 4 月 19 日)

### 新機能

#### すべてのプラットフォーム

- `showDescription` プロパティによって制御されるオプションの説明テキスト ボックスを RevealView に追加しました。
- グリッドまたはピボットを PDF にエクスポートすると、ページの幅に収まらない列を含むオーバーフロー テーブルが生成されるようになりました。
- PDF エクスポート時にグリッド列の幅が優先されるようになりました。
- Excel へのエクスポートにおけるピボット グリッドの表示形式の外観が改善されました。
- (ベータ版) グリッド表示形式にサーバー側のページング サポートが追加されました。この機能を有効にして、表示形式エディターの設定ペインに表示するには、`$.ig.RevealSdkSettings.enableBetaFeatures` を `true` に設定します。ページングは​​次のプロバイダーでサポートされています: SQL Server、MySQL、BigQuery、PostgreSQL、SyBase、Athena、Oracle。ストアド プロシージャーをサポートするプロバイダーでは、テーブルのようにクエリを実行して行の範囲を返すことができないため、ストアド プロシージャーを選択するとグリッド ページングが無効になります。さらに、サーバー上でのデータ処理が false の場合、およびブレンドされたデータを使用する場合、ページングは​​使用できません。
- `SkiaSharp`、`SkiaSharp.HarfBuzz`、および `SkiaSharp.NativeAssets.Linux` v2.88.3 依存関係が v2.88.7 に更新されました。
表示形式エディターでデータ ツールチップをプレビューするかどうかを制御するフラグが RevealView に追加されました。クエリが最初の 5 行を取得するのを防ぐため、これらはデフォルトでオフになっています。このツールチップを有効にするには、`isPreviewDataInVisualizationEditorEnabled` を `true` に設定します。
- サーバー上でプロセス データを使用する場合、MySql でブレンディングがサポートされるようになりました。
- ラジアル チャートの新しいルック & フィール。以前のルック & フィールは非推奨ですが、必要に応じて `RevealSdkSettings.EnableNewCharts = false` を実行することで復元できます。
- 棒チャートと柱状チャートには、表示形式エディターの設定ペインに重複とギャップの設定が含まれるようになりました。これにより、バー間の重なりの量とグループ間のスペースの量を制御できます。
- ツリーマップの表示形式では、マウスをホバーするとツールヒントが表示され、ノードが強調表示されるようになりました。
- `Playwright` v1.27.2 の依存関係が v1.42.0 に更新されました。

#### Node
- データ ソース ダイアログでデータ ソース項目をフィルター処理できるようにする `dataSourceItemFilter` プロパティが RevealOptions に追加されました。
```ts
dataSourceItemFilter?: (userContext: IRVUserContext | null, dataSourceItem: RVDataSourceItem) => Promise<boolean>
```

### バグ修正

#### すべてのプラットフォーム

- UI からエクスポートする場合、円チャートとドーナツ型チャートが表示されない問題。
- 計算フィールドが依存しているデータ ブレンドを削除しても、計算フィールドが削除されない問題。
- Redshift で関数を呼び出すとエラーが発生する問題。
- Postgres 関数が正しく動作しない問題。
- コンテナーまたは任意の祖先要素で transform:scale スタイルを使用する場合の RevealView の配置とサイズ設定で発生する問題。
- `canAddDateFilter` を設定すると例外が発生する問題。
- ダッシュボード プロパティが null または undefined に設定されている場合、保存イベント `args.isNew` は `false` になる問題。
- ストアド プロシージャー パラメーター画面では、以前のデータが取得されたり、まったく取得されなかったりする場合があります。
- 検索バーを使用すると、ポップアップ要素でスクロールが機能しなくなる問題。
- 散布マップ インジケーターのホバー領域がズームに応じて移動する問題。
- 分数の数字は、階級区分図のツールチップには表示されない問題。
- 3000 を超えるフィルター値は保持されない問題。
- 事後計算フィールドの UI で名前が変更されたピボット フィールドに関するエラーが発生する問題。
- プレビュー データ セルが再利用されないため、複数回レンダリングされる問題。
- MacOS ARM64 でグリッドがクラッシュする問題。
- 円チャートの凡例が、表示するのに十分なスペースがある場合に表示されなくなる問題。
- サーバー上のプロセス データをオフにした状態で MySql をブレンドするとエラーが発生する問題。
- スライス チャートでホバー イベントが意図したとおりに動作しない問題。
- ピボット グリッドの表示形式に総計が表示されない問題。
- Analysis Services データ プロバイダーを使用すると、誤った総計値が表示される問題。
- Analysis Services データ プロバイダーを使用すると、ダッシュボードと視覚化フィルターに誤った総計が表示される問題。
- ピボット グリッドで値を並べ替えた後、フィールド名の変更が失われる問題。
- 「...hierarchy already appears in the Axis1 axis.」 エラーが Analysis Services で発生する問題。
- Analysis Services で 「上の N」 フィルターを適用すると、誤った結果が返される問題。
- リソースベースの表示形式では誤ったキャッシュ エントリが取得される問題。
- ブレンディングを使用すると、誤ったキャッシュ エントリがヒットされる問題。
- ブラウザーがバックグラウンドに移動した後、検索ボックスにフォーカスを設定できない問題。

## 1.6.4 (2024 年 2 月 14 日)

### 重大な変更

- プロパティ名 `showExportToPowerpoint` が `showExportToPowerPoint` に変更されました。
- 散布図とバブル チャートの新しいルック & フィール。古いルック アンド フィールは廃止されました。必要に応じて、`RevealSdkSettings.enableNewCharts = false` を実行することで復元できます。

### 新機能

#### すべてのプラットフォーム

- `RVDashboard` の `description` プロパティを公開しました。
- ダッシュボードのタイトルを個々の Excel シートに追加しました。
- Excel および PDF にエクスポートする際にダッシュボード フィルターが含まれるようになりました。
- PostgreSQL ストアド プロシージャは現在サポートされていないため、タブから削除しました。

### バグ修正

#### すべてのプラットフォーム

- データ ソース項目の設定が欠落している場合、Athena エラー メッセージが不十分である問題。
- ソース項目プロバイダーが実装されていない場合に、S3 DS 「Region has not been set (地域が設定されていません)」 エラーが発生する問題。
- ソース項目プロバイダーが実装されていない場合に、Redshift DS 「Host can't be null (ホストを null にすることはできません)」 エラーが発生する問題。
- ソース項目プロバイダーが実装されていない場合に、MySql 「unable to connect (接続できません)」 エラーが発生する問題。
- データ ソース項目プロバイダーが実装されていない場合に、テーブル選択時に Postgres エラーが発生する問題。
- 一部のグリッドのシナリオで大文字と小文字を区別しない並べ替えが正しくない問題。
- 選択した項目に変更が加えられた際に FilterChanged イベントが発生しない問題。
- 「サーバーでデータを処理」フラグの初期化が誤っている問題。
- フィールドのフォーマットを構成時に 「Uncaught TypeError: t.mkFormat is not a function (キャッチされない TypeError: t.mkFormat は関数ではありません)」 のエラーが発生する問題。
- M1 Mac/ARM64 で SQLite の例外がクラッシュを引き起こす問題。
- 別のデータ ソースからフィールドを追加する際の `CURRENTTIMEZONE()` が正しくない問題。
- KPI vs Time で今月の空の値が表示されるようになりました。
- グリッドまたはピボット タイプの表示形式における日付タイプの列の並べ替えが正しく動作しない問題。
- 表示形式の読み込み中にエクスポートを実行すると複数のポップアップが表示される問題。
- エクスポートする際に 413 エラーが発生する問題。
- RevealView の複数のインスタンスがサポートされない問題。
- マップの場所名の比較では大文字と小文字が区別される問題。

#### Java

- SSRS または CSV データに対して数値の丸めが機能しない問題。
- MySql - カスタム クエリの設定が機能しない問題。
- エクスポートがタイムアウトしてエラーが発生する問題。

#### Node

- 現在の Chromium バージョンが Node + MAC M1 で動作しない問題。

## 1.6.3 (2024 年 1 月 15 日)

- **ASP.NET 7.0** をターゲットとするプロジェクトの依存関係の競合を修正するパッチ リリース。`System.Security.Cryptography.Pkcs` を更新しました (6.0.3 => 7.0.0)。

## 1.6.2 (2024 年 1 月 5 日)

### 新機能

#### すべてのプラットフォーム

- 表示形式の背景色ピッカーが [Coloris](https://github.com/mdbassit/Coloris) を使用するように更新されました。この機能強化により、デフォルトで背景色設定の可視性が有効になったため、プロパティ `canChangeVisualizationBackgroundColor` は廃止対象とされています。さらに、[Spectrum](https://bgrins.github.io/spectrum/) の依存関係は必要なくなりました。
- キャッシュ ファイル `tabulardata.sqlite` の sqlite ストレージは、無制限に増大することを防ぐためにデフォルトで無効になりました。
- `$.ig.RevealSdkSettings.enableActionsOnHoverTooltip` が有効になっている場合、アクション ツールチップがピボット表示形式で利用できるようになりました。チャート表示形式上にマウスを置くと、データ ポイントから特定のピクセル数以内にツールチップが表示されるようになりました。
- 「サーバーでデータを処理」が有効になっている SQL Server データ ソースで次の関数を使用する計算フィールドのサポート: `fyear`、`and`、`or`、`concatenate`、`replace`、`date`、`time`、`hour`、`minute`、`second`、`formatdate`、および `datevalue`。
- 実行時にダッシュボード内の URL リンクをインターセプトおよび変更できるようにするために、`onUrlLinkRequested` という名前の新しいクライアント イベントが追加されました。

```javascript
revealView.onUrlLinkRequested = (args) => {
    return args.url + "&webUpdated=true&cellValue=" + args.cell.value();                
};
```

- サーバー エクスポートを使用して単一の表示形式をエクスポートする機能が追加されました。

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```cs
var pdfOptions = new PdfExportOptions();

pdfOptions.Visualizations.Add(new VisualizationExport() {Title = "Sales by Product" });
pdfOptions.Visualizations.Add(new VisualizationExport("9ea0b74d-8944-474c-5e8c-78ce2b30d16c"));

//or
pdfOptions.Visualizations.AddByTitle("Sales by Product");
pdfOptions.Visualizations.AddById("9ea0b74d-8944-474c-5e8c-78ce2b30d16c");


await _exporter.ExportToPdf(dashboardId,  path + ".pdf", pdfOptions);
```

  </TabItem>

  <TabItem value="java" label="Java">

```java
ArrayList<VisualizationExport> viz = new ArrayList<VisualizationExport>();

viz.add(new VisualizationExport("9ea0b74d-8944-474c-5e8c-78ce2b30d16c"));

VisualizationExport ve = new VisualizationExport();
ve.setTitle("Sales by Product");
viz.add(ve);

PdfExportOptions options = new PdfExportOptions();
options.setVisualizations(viz);	

RevealEngineLocator.dashboardExporter.exportToPdf(dashboardId, null, options ,new ExportStreamCallback() {
	@Override
	public void onSuccess(InputStream stream) {
		try {								
			Files.copy(stream, Paths.get(filePath), StandardCopyOption.REPLACE_EXISTING);
			asyncResponse.resume(filePath);
		}
		catch(Exception e) {
			asyncResponse.resume(e);
		}
	}

	@Override
	public void onFailure(Exception e) {
		asyncResponse.resume(e);							
	}	
});
```

  </TabItem>
  
  <TabItem value="node" label="Node.js">    

```javascript
import reveal, { ExportFormat, IDashboardExporter, PdfExportOptions, VisualizationExport } from 'reveal-sdk-node';

var options = new PdfExportOptions();
var ve = new VisualizationExport();
ve.title = "Spend vs Budget";

options.visualizations.push(ve);    

revealServer.exporter.exportPdf("Marketing", fileName, options, null);
```

  </TabItem>

</Tabs>

- クライアントおよびサーバーのエクスポートでのカスタム カラーのサポートが追加されました。

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```cs
PdfExportOptions options = new PdfExportOptions();

options.InitScript = @"
	function init(revealView){
		$.ig.RevealSdkSettings.theme = new $.ig.MountainDarkTheme();                   

		revealView.refreshTheme();                

		revealView.onVisualizationSeriesColorAssigning = function (visualization, defaultColor, fieldName, categoryName) {
			if (categoryName === ""Critical"") {
					return ""rgb(0,0,0)"";
			}
			return defaultColor;
		}
	}";

await _exporter.ExportToPdf(dashboardId, path, options);
```

  </TabItem>

  <TabItem value="java" label="Java">

```java
PdfExportOptions options = new PdfExportOptions();	
			
options.setInitScript("function init(revealView){\r\n"
		+ "		$.ig.RevealSdkSettings.theme = new $.ig.MountainDarkTheme();                   \r\n"
		+ "\r\n"
		+ "		revealView.refreshTheme();                \r\n"
		+ "\r\n"
		+ "		revealView.onVisualizationSeriesColorAssigning = function (visualization, defaultColor, fieldName, categoryName) {\r\n"
		+ "			if (categoryName === \"Critical\") {\r\n"
		+ "					return \"rgb(0,0,0)\";\r\n"
		+ "			}\r\n"
		+ "			return defaultColor;\r\n"
		+ "		}\r\n"
		+ "	}");

String filePath = rootFileName + dashboardId + "_stream.pdf";

RevealEngineLocator.dashboardExporter.exportToPdf(dashboardId, null, options ,new ExportStreamCallback() {

	@Override
	public void onSuccess(InputStream stream) {
		//Do something
	}

	@Override
	public void onFailure(Exception e) {
		asyncResponse.resume(e);							
	}
	
});
```

  </TabItem>
  
  <TabItem value="node" label="Node.js">    

```javascript
var options = new PdfExportOptions();
options.initScript = `
function init(revealView){
	$.ig.RevealSdkSettings.theme = new $.ig.MountainDarkTheme();                   

	revealView.refreshTheme();                

	revealView.onVisualizationSeriesColorAssigning = function (visualization, defaultColor, fieldName, categoryName) {
		if (categoryName === "Critical") {
				return "rgb(0,0,0)";
		}
		return defaultColor;
	}
}`;
	
revealServer.exporter.exportPdf("Cybersecurity_Sample_ManyFilters_Values", "c:\\Temp\\Exports\\export_node.pdf", options, new RVUserContext("someone"));
```

  </TabItem>

</Tabs>

- 編集モードを制御する機能を追加しました。
  - `enterEditMode()`
  - `exitEditMode(applyChanges: boolean)`
  - `onEditModeEntered`
  - `onEditModeExited`
  
```javascript
<button onclick="revealView.enterEditMode()">Start editing</button>
<button onclick="revealView.exitEditMode(false)">Stop editing (discard)</button>
<button onclick="revealView.exitEditMode(true)">Stop editing (save)</button>

<div id="revealView" style="height: 920px; width: 100%;"></div>

<script src="https://cdn.jsdelivr.net/npm/jquery@3.6.0/dist/jquery.min.js" ></script>
<script src="https://unpkg.com/dayjs@1.8.21/dayjs.min.js" ></script>    
<script src="https://dl.revealbi.io/reveal/libs/1.6.2/infragistics.reveal.js"></script>
<script type="text/javascript">
        
        //set this to your server url
        $.ig.RevealSdkSettings.setBaseUrl("http://localhost:5111/");   
        var revealView = new $.ig.RevealView("#revealView");
		
        $.ig.RVDashboard.loadDashboard("Sales", (dashboard) => {
            revealView.dashboard = dashboard;
        });
        
</script>
```
- 異なる接続で異なるデータベースにアクセスできるようにするために、`RVSnowflakeDataSoure` に `role` プロパティが追加されました。
- MySQL コネクターでのストアド プロシージャーのサポートが追加されました。
- ダッシュボード フィルターに表示される値の最大数を制御するために、`RevealSdkSettings` プロパティに `maxFilterSize` が追加されました。

#### ASP.NET

- ヘッドレス エクスポートのグローバル フィルター設定のサポートが追加されました。

```cs
PdfExportOptions options = new PdfExportOptions();
options.DateFilter = new RVDateDashboardFilter(RVDateFilterType.CustomRange,
                                        new RVDateRange(new DateTime(2022,4,1), DateTime.Now)
                                );

options.Filters.Add(new RVDashboardFilter("incident_severity", new List<object> { "Medium", "Critical" }));
options.Filters.Add(new RVDashboardFilter("team", new List<object> { "Digital Security Center"}));

await _exporter.ExportToPdf(dashboardId, path, options);
```

#### ASP.NET & Node

- MongoDB コネクターのカスタム クエリのサポートが追加されました。
- MongoDB コネクターのサーバー上でのデータ ブレンディング (結合) のサポートが追加されました。
- MacOS および Linux 上の ASP.NET および Node 用の ARM64 のサポートが追加されました。

#### Java

- JavaScript SDK ディストリビューションは https://maven.revealbi.io/repository/public/com/infragistics/reveal/sdk/reveal-sdk-distribution/x.y.z/reveal-sdk-distribution-x.y.z-js.zip で利用できなくなります。代わりに、場所は https://dl.infragistics.com/reveal/libs/x.y.z/reveal-sdk-distribution-js.zip になります。
- ヘッドレス エクスポートのグローバル フィルター設定のサポートが追加されました。

```java
PdfExportOptions options = new PdfExportOptions();	

RVDateDashboardFilter dateFilter = new RVDateDashboardFilter(RVDateFilterType.CUSTOM_RANGE,
			new RVDateRange( new GregorianCalendar(2022,4,1), new GregorianCalendar())
                        );
						
options.setDateFilter(dateFilter);
					
options.getFilters().add(new RVDashboardFilter("incident_severity", new ArrayList<Object>(Arrays.asList("Medium", "Critical"))));
```

### バグ修正

#### すべてのプラットフォーム

- `canAddDateFilter` を設定すると例外が発生する問題。
- 選択した値の検索を使用すると、Redshift フィルターで 3k 制限を超える値が表示されない問題。
- 表示形式エディターでフィールド設定を表示するときに「データ ラベルを表示」というテキストが翻訳されない問題。
- SSAS コネクターを使用する場合、並べ替え時にピボット グリッドが行を混同する問題。
- KPI vs Time - データがある状態から表示するデータがない状態に変化したときにテキストが重なる問題。
- クリック イベントがないときに「最初の表示形式を追加」の上にマウスを置くとポインター カーソルが表示される問題。
- クライアントが別の言語を使用している場合のサーバー側のローカリゼーションの問題。
- クライアントが別の言語を使用している場合のサーバー側のローカリゼーションの問題。
- [新しい計算フィールド] ウィンドウのツールチップに空白のヒントが表示される問題。
- データ ソース項目はデータ ソースのサブタイトルを上書きしてはなりません。
- 大量のデータがある場合、グリッド表示形式の読み込みに時間がかかる問題。
- Snowflake ホストのスペイン語翻訳では 「Anfitrion」 と表示される問題。
- `chartTypes` を構成するときに、`AreaChart` が変更に応答しない問題。
- バージョンにビルド番号が付加されることによるサーバー側のダッシュボードのエクスポートの問題。

#### ASP.NET & Node

- MongoDB コネクターで、空のフィールドでフィルタリングするときに、フィールドが設定されていないドキュメントをフィルタリングしない問題。

## 1.6.1 (2023 年 10 月 25 日)

### 重大な変更

#### すべてのプラットフォーム

- 単一視覚化モードを有効にすると、`RevealView` の次のプロパティが自動的に `false` に設定されます: `showChangeVisualization`、`canEdit`、`showMenu`、`showStatisticalFunctions`、`showFilters`。
- `window.revealDisableKeyboardManagement` プロパティはデフォルトで `true` に設定されるようになりました。`true` に設定すると、タブのフォーカスは RevealView で停止しません。
- スライス チャート (円チャート、ファンネル チャート、ドーナツ チャート) のルック アンド フィールが変わりました。古いルック アンド フィールは非推奨ですが、必要に応じて `RevealSdkSettings.enableNewCharts = false` を実行することで復元できます。

### 新機能

#### すべてのプラットフォーム

- 個々の可視化のヘッドレス エクスポート。
- 外部ダッシュボード リンクに `noopener` 属性が追加されました
- 可視化間のマージンを変更するために、プロパティ `VisualizationMargin` が `RevealTheme` に追加されました
- 単一の可視化の改善: 1) プロパティ `showBreadcrumb` および `showBreadcrumbDashboardTitle` を使用したダッシュボード タイトルとブレッドクラム コントロール、2) プロパティ `showTitle` が `RVVisualization` に追加、3) `RevealView` のプロパティ : `showChangeVisualization`、`canEdit`、`showMenu`、`showStatisticalFunctions`、`showFilters` は、単一視覚化モードを有効にするときに自動的に `false` に設定されます。
- SQL ベースのストアド プロシージャはクエリをログに出力し、データ型の不一致を通知します。

#### ASP.NET & Node

- 新しいデータ ソース: MongoDB

### バグ修正

#### すべてのプラットフォーム

- PostgreSQL で何百ものスキーマがある場合に、テーブルのリストの読み込みが非常に遅くなる問題を修正しました。パフォーマンスを向上させるために、サーバー上でスキーマがフィルタリングされるようになりました。
- `window.revealDisableKeyboardManagement` プロパティはデフォルトで `true` に設定されるようになりました。`true` に設定すると、タブのフォーカスは RevealView で停止しません。
- チャート セレクターを繰り返し使用すると、アプリが応答しなくなることがある問題を修正しました。
- 散布図で小数点以下の桁を使用する値が正しく表示されない問題を修正しました。
- null 値をフィルタリングできない問題を修正しました。
- RevealView は font-family で指定されたバックアップ フォントをサポートしていない問題を修正しました。
- ダーク テーマを使用するとテーブルとビューのタブが表示されない問題を修正しました。
- 言語が英語に設定されていない場合、Choropleth チャートでデータのない領域が緑色で表示される問題を修正しました。
- KPI 可視化で使用される計算フィールドを変更した後にエディターを終了すると例外が発生する問題を修正しました。
- PowerPoint および PDF エクスポートでツリーマップが表示されない問題を修正しました。
- `RVWebResourceDataItem` で画像または PDF を使用する場合のエラー ダイアログが表示される問題を修正しました。
- オプションを選択してもエクスポート オプションのポップオーバーが閉じない問題を修正しました。
- `RVODataDataSource` の `url` プロパティが `RVODataDataSourceItem` にコピーされる問題を修正しました。
-「その他」カテゴリが表示されている場合にシリーズのオフセット色に色を割り当てる問題を修正しました。

#### Java

- ヘッドレス エクスポートが Linux で機能しない問題を修正しました。

## 1.6.0 (2023 年 8 月 28 日)

### 重大な変更

#### すべてのプラットフォーム 
* ライセンス キーの変更: 試用モードでもライセンス キーが必要になりました。ライセンス キーが見つからないか無効な場合、SDK は初期化に失敗します。さらに、ライセンス形式が変更され、新しい形式がサポートされる唯一の形式になります。新しいライセンス キーを営業担当者にリクエストしてください。試用版ライセンス キーは、[こちら](https://www.revealbi.io/ja/download-sdk)に登録することで入手できます。
* `availableChartTypes` プロパティは削除されました。これに代わるのは、以下の「新機能」セクションで説明する `chartTypes` プロパティです。
* クロスプラットフォームのパフォーマンスを向上させるために、'libgdiplus' への依存関係が削除されました。
* SDK は Quill.js に依存しなくなりました。

#### ASP.NET
* ほとんどのデータ ソースはコア パッケージから削除されました。これらは個別のパッケージとして利用できるようになりました。データ ソース パッケージは[登録](/web/datasources.md#データ-ソースのインストール)することが**必須**です。サポートされているデータ ソースと対応するアドイン nuget パッケージに関する情報は、[こちら](/web/datasources.md#サポートされるデータ-ソース)にあります。
* Reveal には .net 6.0 以降が必要になりました。
* データ関連のオブジェクトは `Reveal.Sdk.Data` 名前空間に移動されました。
* データ ソース オブジェクト (例: RVSqlServerDataSource) は、それぞれの名前空間 (例: `Reveal.Sdk.Data.Microsoft.SqlServer`) に移動されました。
 
### 新機能

#### すべてのプラットフォーム 

* 可視化エディターでカスタム可視化をチャート タイプとして追加する機能。新しい `chartTypes` プロパティを使用すると、これが可能になるだけでなく、既存のチャート タイプのアイコン、タイトル、グループ化を変更したり、それらを使用できなくしたりすることもできます。
```
//Update existing configuration
var barConfig = revealView.chartTypes.find(x => x.chartType == 'BarChart');
barConfig.icon = 'https://host:port/images/bar-chart.png';
barConfig.groups = ["Enterprise Visualizations", "HR", "Category"];

//Add pre-configured custom visualization
revealView.chartTypes.push({
            title: "Custom Visualization",
            url: "https://host:port/customViz.html",
            icon: "https://host:port/icon.png",
            groups: ["HR"]
        });

//Delete Grid configuration
var gridConfig = revealView.chartTypes.find(x => x.chartType == 'Grid');
revealView.chartTypes.splice(revealView.chartTypes.indexOf(gridConfig), 1);
```

* (ベータ版) マウスをホバーしているときにチャート アクションを使用できます。`$.ig.RevealSdkSettings.enableActionsOnHoverTooltip = true` を使用してオンにします。
* 計算フィールドの式言語は、先頭に '0' を付けずに指定された小数をサポートするようになりました (例: '0.5' を意味する '.5')。
* 次の計算フィールド関数に対する BigQuery データ ソースのサポートが追加されました: YEAR、QUARTER、MONTH、DAY、HOUR、MINUTE、SECOND、REPLACE、WEEKDAY、MONTHNAME、MONTHSHORTNAME、EMPTY、RANDBETWEEN。
* コピーと貼り付けが改善されました。ブラウザーのタブやページを更新しても機能するようになりました。
* コンテナーのサイズが変更されると、RevealView 自体のサイズも変更されます。
* ストアド プロシージャのサポートを Oracle データ ソースに追加しました (Java ではまだ利用できません)。
* Athena データ ソースへの参加を許可しました。

### バグ修正

#### すべてのプラットフォーム 
* menuItem アクション関数を使用して複数のメニュー項目をプッシュすると、最後のアクション関数が呼び出される問題。
* ドーナツ チャートには `<null>` 値の凡例は表示されませんが、それらのセクションが表示される問題。
* PDF へのエクスポートでは、割り当てられたテーマが使用されない問題。
* フィルター上のテキスト [X Selected/Show All] (X 選択 / すべて表示) をクリックできない問題。
* テキスト [X Selected/Show All] (X 選択 / すべて表示) のフィルターでは、セルの背景が全幅に表示されない問題。
* カスタム テーマ フォントの使用は、KPI の視覚化には影響しない問題。
* JavaScript クライアントで定義された Oracle データ ソースで [No providerid specified...] (プロバイダー ID が指定されていません...) エラーが発生する問題。
* 特定のシナリオでは、データ選択ビューの検索バーの位置がリセットされない問題。
* データ ソース ダイアログでテーブルを検索すると、テーブルをスクロールした後にエラー / クラッシュが発生する問題。
* DefaultRefreshRate が 0 の場合、画像 / PDF Web リソースは読み込まれない問題。
* スパークラインでは数値の書式設定は適用されない問題。
* ゲージのツールチップには数値の書式設定が表示されない問題。
* BigQuery の「NUMERIC」データ型は適切にサポートされていないため、エラーが発生する問題。
* BigQuery には四半期集計がない問題。
* BigQuery の「MOD」関数では、2 つの異なるタイプの数値データ（float64 と int64 など）を使用することはできない問題。
* datasourceItem にスキーマが設定されていない場合、postgres で [Function does not exist] (関数が存在しません) エラーが発生する問題。
* データをグリッドとして表示する場合、統計関数は表示されない問題。
* チャート視覚化用のエクスポート xlsx は、Reveal SDK で変更すると正しくない問題。
* BigQuery のデータ ソースの追加画面でデータセットの大きなリストをスクロールすると、チェックボックスの状態が一貫性がなくなる問題。
* プロジェクト ID が DS 上でのみ設定されている場合、BigQuery DataSourceItem は機能しない問題。
* 文字「y」、「m」、「d」、または「h」のいずれかを含むカスタム形式の Excel セルからデータが取得される場合、そのデータは常に日付型として解釈される問題。
* ツリーマップは数値の書式設定を準拠しない問題。
* 数値の書式設定は財務チャートのツールチップには表示されない問題。
* ラジアル チャートのツールチップには数値の書式設定は表示されない問題。
* Athena と BigQuery では、100k セル制限の警告が表示されない問題。
* 数学関数ログが Athena で動作しなくなった問題。

#### ASP.NET
* ヘッドレス エクスポートとインタラクティブ エクスポートの両方が Linux では機能しない問題。
* Microsoft.Data.SqlClient >= 5.0.0 が Asp.net プロジェクトで使用されている場合の問題を修正しました。
* Oracle データ ソースで資格情報エラーを確認しました。

#### Node
* NodeSDK を使用する場合、リクエスト ヘッダーは RVRESTDataSource に対して機能しない問題。

#### Java
* システムのデフォルトの文字セットが UTF-8 でない場合、BigQuery から読み取られたデータのエンコーディングの問題。
* createwidget API の IRVDataSourceProvider.changeDataSourceItem で null IRVUserContext を取得する問題。

## 1.5.0 (2023 年 5 月 4 日)

### 重大な変更
* 一部のシナリオでは、IRVDataSourceProvider で設定された情報がクライアントに表示され、ダッシュボード ファイルにも格納されていました。これは望ましい動作ではありませんでした。またダッシュボードの編集時に再現が困難な問題の発生原因でもありました。1.5.0 以降、IRVDataSourceProvider で設定されたデータ ソース情報はクライアントに送信されません。IRVDataSourceProvider の特定の実装によっては、これが大きな影響を与える可能性があります。一般的に言えば、実装が正しいことを確認するには、ChangeDataSource の重要な実装がある場合は、ChangeDataSourceItem も実装し、この ChangeDataSourceItem が dataSourceItem.dataSource オブジェクトで ChangeDataSource を呼び出すようにします。さらに、S3、Rest などのデータ ソースからの CSV、Json、Excel ファイルを操作する場合は、csv/json/excel データ ソース項目で ChangeDataSourceItem への呼び出しを受け取る可能性があることを考慮してください。その場合、dataSourceItem.resourceItem が適切に変更されていることを確認する必要があります。これは、dataSourceItem.resourceItem.dataSource に対して ChangeDataSource を呼び出すことも意味します。
* IRVDataSourceProvider には、ChangeDataSourceAsync の実装が必要になりました。
* ASP.NET SDK のインストーラーはリリースされなくなりました。開始するには、https://help.revealbi.io/web/getting-started-server/ でドキュメントを確認してください。

### バグ修正

#### すべてのプラットフォーム
* ヘッドレス エクスポート: 横向きがデフォルトの向きになりました。
* 新しいカテゴリ チャートの修正とパフォーマンスの向上。
* クライアントではなく IRVDataSourceProvider の MsSql プロバイダーで Host プロパティを設定するとエラーが発生する問題。
* Schema プロパティが dataSourceItem で設定されていない場合、Redshift クエリは失敗します (デフォルトの 'public' スキーマを使用する必要があります)。
* 財務チャートが正しく機能していませんでした。
* host プロパティは、RVSqlServerDataSource の IRVAuthenticationProvider で常に null の値を持っていました。
* すべてのデータベース データ ソースでは、DataSourceItem で Database プロパティを設定する必要がありました (DataSource で設定されている場合でも)。現在、プロパティは DataSourceItem で非推奨になり、Database で設定するだけで機能します。
* リンクされたダッシュボードを開くとクラッシュする問題。
* Redshift/Postgres データを示すツリーマップが失敗した問題。
* Redshift または Postgres で標準偏差集計を使用すると、エラーが発生する問題。
* IRVDataSourceProvider を使用して Excel データ ソースに別のシートを設定しても機能しませんでした。
* 表示形式エディター モードで、タイトルと統計アイコンの間の空白スペースをクリックするとエラーが発生する問題。
* 新しい表示形式 (空白のタイトルとして初期化されている場合) のタイトルを変更できない問題。
* JSON 属性名が数字で始まる場合、抽出される値は常に空である問題。
* データ ブレンド フィールド パネルがマウス ホイールまたはトラックパッドでスクロールしない問題。
* 編集モードでフィルターが 10 個以上ある場合、フィルターを移動できない問題。
* カスタム クエリ プロパティが構成された Sybase ds 項目ラッパーがすべてのデータを返す問題。
* Analysis Services データ ソースの置き換えが機能しない問題。
* Dynamics CRM - データ ソース項目を使用してデータを取得しようとすると、NRE がスローされる問題。
* DashboardEmptyState に画像が設定されていない場合に例外がスローされる問題。
* RVReportingServicesDataSourceItem には、パラメーターを設定するためのプロパティが表示されない問題。
* RVReportingServicesDataSourceItem を使用して PDF レポートをレンダリングすることはできない問題。
* DataSource WebResource URL の代わりに 「No Url specified for web resource」エラーが発生する問題。
* `IRVDataSourceProvider.ChangeDataSourceItemAsync` への呼び出しは、dashboardId 引数に対して常に null を持つ問題。
* KPI インジケーター - 「表示するデータがありません。」のスタイルが間違っている問題。
* オプションの選択を開始すると、一部のグローバル フィルターがリセットされる問題。
* カスタム スタイルを含む特定の Excel シートを使用すると、Null 参照例外がスローされる問題。
* MySQL タイムスタンプ列は、実際にセッションのタイムゾーンにある場合、UTC 日時として読み取られる問題。
* nuget ファイルには、必要以上の依存関係が含まれている問題。
* RVRedshiftDataSourceItem を使用すると、Redshift ブレンディングのパフォーマンスが低下する問題。
* SDK で InMemory データ ソースを使用する際にエラーが発生する問題。
* Lead の ConvertedDate をフィルターとして使用すると、Salesforce 表示形式でエラーが発生する問題。
* DS/DSI シナリオの置換後に S3 Excel リソース項目が機能しない問題 (ウィジェットの作成時にシートを選択した後、アプリがロードされたままになる)。
* Rest API URL はエラーに表示されるべきではありません。
* d.ts の RVDashboard.visualizations タイプを VisualizationsArray に変更しました。

#### Node
* Node.js SDK のヘッドレス エクスポートに関するいくつかの改善。Linux/MacOS で利用できるようになりました。

#### Java
* Snowflake DataSource の 'Schema' プロパティが無視されていた問題。
* Java SDK の使用時にアセットの表示形式が機能しない問題。
* タイプ 'timestamptz' の列を使用するテーブルの Redshift クエリは、null 値が含まれている場合に失敗した問題。
* Java SDK で MaxDownloadSize 制限が無視されている問題。

## 1.4.0 (2023 年 2 月)

### 重大な変更
* カテゴリ チャートの新しいルック & フィール。以前のルック & フィールは非推奨ですが、何らかの理由で必要な場合は、`revealSdkSettings.enableNewCharts = false` を実行することで復元できます。
* データ ソース項目のサブタイトルは自動生成されなくなりました。Subtitle プロパティのみが考慮されます。

### 新機能

#### すべてのプラットフォーム
* フィールドの削除、名前の変更、または並べ替えによって、表示形式エディターに表示されるフィールドのリストをカスタマイズできるようにする新しい API - `onFieldsInitializing` - を追加しました。使用例: 
```
revealView.onFieldsInitializing = function (args) {
	args.fields = args.fields.filter(f => !["Avg.CPC", "Avg. CPC"].some(e => e == f.name));
};
```
* BigQuery、Snowflake、Athena が `CustomQuery` プロパティをサポートするようになりました。
* Snowflake - SDK からの `Warehouse` プロパティの設定を許可できるようになりました。

#### Node
* (ベータ版) node.js SDK のヘッドレス エクスポート。現在、Windows プラットフォームでのみ機能します。
* Node.js SDK で `RVHeadersDataSourceCredentials` が利用可能になりました。

### バグ修正

#### すべてのプラットフォーム
* 3 番目のデータセットに結合しようとすると、アプリがフリーズする問題。
* Id プロパティが設定されていない場合に、RVDashboardDataSource を使用するとクラッシュする 問題。(Web のみ)
* onDateFilterChanged の range パラメーターで送信された日付の時間部分に一貫性がない問題。
* グローバル フィルター範囲セレクターに一貫性のない日が表示される問題。「今日」または「昨日」を使用すると、2 つの異なる日が表示されました。
* フィールドが以前のデータ ブレンドからのものである場合、結合に使用されたフィールドがデータ ブレンド エディターに表示されない問題。
* クライアントで Database プロパティを指定しない限り、Athena DataSourceItem はエラーを発生する問題。(Web のみ)。
* RVSnowflakeDataSourceItem が正しく機能しない問題。

#### ASP.NET
* DocumentExportOptions が使用されている場合、ヘッドレス エクスポートは失敗します。

#### Java
* Snowflake で 「Fail to retrieve row count for first arrow chunk」 というエラーが発生する問題。(Java のみ)

## 1.3.1 (2023 年 1 月)

### 重大な変更

#### ASP.NET
- `Reveal.Sdk.Web.AspNetCore.Trial` nuget パッケージは、**非推奨**になり、**更新されなくなりました**。
- 新しい `Reveal.Sdk.AspNetCore` nuget パッケージが [nuget.org](https://www.nuget.org/packages/Reveal.Sdk.AspNetCore) で利用できるようになり、試用版とライセンス版の両方として機能します。試用版のロックを解除するには、SDK でライセンス キーを設定します。ライセンス キーは、Reveal SDK の初期化パラメーターで設定されるようになりました (以前は、これはインストーラーで行われていました)。設定方法は次のとおりです。

```cs
services
    .AddMvc()
        .AddReveal(builder =>
        {
            builder
              .AddSettings(settings =>
              {
                  settings.License = "XYZ123";
              });
        });	
```

#### Node
- `RVUserNamePasswordDataSourceCredential` の名前を `RVUsernamePasswordDataSourceCredential` に変更しました。大文字の「N」を小文字の「n」に変更しました。

### バグ修正

#### すべてのプラットフォーム
- ヘッドレス エクスポートのいくつかの改善点: 
	- API を改善しました。
	- マップを使用した表示形式が正しく表示されるようになりました。
	- 実行時のメモリ フットプリントが減少しました。
	- ダッシュボードにタイトルがないとエクスポートが失敗する問題を修正しました。
- 修正された問題: パラメータを使用した REST データ ソースを作成するときに発生する問題。[戻る] ボタンが押された場合、値はすでに入力されていますが、実際には適用されませんでした。
- 修正された問題: 有効期限の設定に関係なく、ダッシュボードを開くと、使用可能な値のダッシュボード フィルタ リストが常に更新されていました。
- 修正された問題: ダッシュボード フィルタの有効期限の値が保存されませんでした。
- 修正された問題: 最大化してから復元すると、ダッシュボードの水平フィルターが失われます。
- 修正された問題: キーボード (タブ) を使用して、ダッシュボード ビューのケバブ メニューにアクセスできませんでした。
- 修正された問題: リンクされた表示形式でダッシュボード フィルターを選択すると、ダッシュボードのリンクが機能しなくなります。
- 修正された問題: 散布図のマウスオーバー ツールチップに間違った値が表示されます。
- 修正された問題: MenuOpening イベントをキャンセルしても、実際にはキャンセルされませんでした。
- 修正された問題: ChangeDataSourceItemAsync メソッドで、userContext パラメーターに null 値が含まれていました。

#### Java
- 修正された問題: Azure で mssql に接続すると、「Login failed due to client TLS version...」エラーが発生します。
- 修正された問題: Google アナリティクス 4 を対話的にに追加できませんでした。

## 1.3.0 (2022 年 11 月)

### 新機能
- バックエンドからダッシュボードをエクスポートできるようににりました:

<Tabs groupId="code" queryString>
  <TabItem value="aspnet" label="ASP.NET" default>

```cs
var pdfStream = await dashboardExporter.ExportToPdf(dashboardId);
```

  </TabItem>

  <TabItem value="java" label="Java">

```java
RevealEngineLocator.dashboardExporter.exportToPdf(dashboardId, new ExportStreamCallback() {
	@Override
	public void onSuccess(InputStream stream) {
		// result PDF to be read from the stream parameter
	}
	@Override
	public void onFailure(Exception e) {
		// the export failed :(
	}
});
```

  </TabItem>

</Tabs>


- 新しいデータ ソース: Google アナリティクス 4。
- インタラクティブなダッシュボードのフィルタリング。チャートまたはピボット テーブルのデータ ポイントをクリックして、同じデータ ソースを使用してすべての表示形式をフィルター処理します。`revealView.interactiveFilteringEnabled = true` で有効にします。
- コールバックを含むメソッドには、promise メソッドの処理を可能にする追加の署名が含まれるようになりました。

```javascript
$.ig.RevealUtility.loadDashboard(dashboardId).then(dashboard => {
  revealView.dashboard = dashboard;
});
```

async/await を使用する場合:

```javascript
let dashboard = await $.ig.RevealUtility.loadDashboard(dashboardId);
revealView.dashboard = dashboard;
```

- `$.ig.revealSdkSettings` から `ensureFontsLoadedAsync` メソッドを使用してデフォルトのフォントを手動でロードする必要はなくなりました。
- 計算フィールドに新しい 'DateDiff' 関数を追加しました。

### バグ修正

#### すべてのプラットフォーム
- Postgres & Redshift でブール値をフィルタリングする際のエラー (「演算子が存在しません」) を修正しました。
- ロケールにハイフンが含まれている場合にローカリゼーションが機能しない問題を修正しました。
- REST データ ソースから新しい表示形式を作成するときに、`IRVDataSourceProvider.ChangeDataSourceItem` が呼び出されない問題を修正しました。
- v1.2.3 で誤って追加され、CORS で問題を引き起こしていた新しい http ヘッダー 'XRID' を削除しました。

#### Java
- sdk-ext: commons-text ライブラリを更新しました。
- 一部の Excel ファイルを処理するときの応答時間が非常に遅い問題を修正しました。
