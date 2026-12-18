---
title: 表示形式に階級区分図を使用する方法
_description: 階級区分図を使用して地理的データを表示する方法を説明します。
_language: ja
---

# 階級区分図

階級区分図は、分割された地理的領域または地域の統計データを表すことを目的とした広範なテーマ別のマップです。マップの各領域は、データ変数に関連して均一な色で塗りつぶされます。
このトピックでは、マップの領域を「図形」とも呼びます。

![A choropleth map showing 2016 general elections in the US](images/presidential-election-2016-map-example.png)
Reveal では、階級区分図に表示されるマップ タイプは一般的な政治マップです。つまり、マップ内の個々の図形は大陸、国、州、郡、政治組合などです。

マップは以下の 3 つの異なる配色をサポートします。

  * **単色**は、データを含むすべての図形を同じ色でスタイル設定します。データのない図形はグレーアウトされます。

  * **値範囲**は、7 色のいずれかを使用して図形をスタイル設定します。明るい色から暗い色は、低から高へのデータ値を表します。

  * **マップ カラー**は、[マップ カラー] フィールドの一意の識別子にテーマの色を割り当てます。この配色では、図形はその図形の最高値/最低値を持つ識別子に基づいてスタイル設定されます。[この例](#マップ-カラーを使用したマルチカラー階級区分図の作成)を参照してください。

マップ カラーを設定する方法については、[階級区分図の設定](settings-choropleth-map.md)トピックを参照してください。

Reveal の階級区分図では、階層データを[ドリル ダウン](#階層レベルのドリル-アップとドリル-ダウン)することもできます。

## 階級区分図の表示形式の使用

通常、階級区分図は、公開レポート、統計分析、および境界が重要なその他の情報をわかりやすく表示するために使用されます。階級区分図は、数量の密度 (比率) の表示、領域の比較、トレンドの確認、パターンおよび異常の検出に最適です。たとえば、階級区分図を使用して米国のマップで肥満率の高い地域を検索したり、ヨーロッパ全体での殺人率を表示したりできます。

階級区分図でのデータの使用方法に注意してください。大きさであまりにも異なる領域を比較したい場合があります。データをデータ点数 (数値) ではなく、**レート/比率** (パーセンテージ) で表示することをお勧めします。

たとえば、異なる国の交通死を生の数のみで比較した場合、人口により誤解を与える結果が得られます。データ点数が大きいため、中国など人口密度の高い国は常に暗い色で表示されます。

以下は、東アジアの人口 10 万人あたりの交通死を示すマップです。ここでは、大国の人口に惑わされることなく、アジア諸国の運転文化について現実的な結論を出すことができます。

![A choropleth map of Eastern Asia showing traffic deaths per 100 000](images/road-traffic-deaths-eastern-asia-example.png)

階級区分図の表示形式のためのデータ選択は、提供したい情報に依存します。地域全体で伝染病の広がりを示したい場合、データ点数を使用することが適切です。


## 場所データのデータ要件

Reveal には、階級区分図の表示形式に使用できるさまざまな定義済みマップがあります。データセットで提供するために必要な最低限の情報は以下のとおりです。

  - 特定の場所の定量データ (値)。

  - 場所名。

データセットの**場所名**列は、選択したマップの実際の地理単位と一致する必要があります。たとえば、米国マップを選択した場合、データセットに州の名前を含む列を提供する必要があります。

Reveal に場所の列を認識させるには、場所の完全名、[ISO 3166-1 alpha-3 (英語)](https://en.wikipedia.org/wiki/ISO_3166-1_alpha-3) で定義される 3 文字の国コード、または米国の州の場合は USPS の 2 文字の略語を入力します。`US` や `GB` などの ISO 3166-1 alpha-2 の 2 文字の国コードは認識されません。ただし、`UK` や `UAE` など、一般的な国の略語の一部は認識されます。完全名と略語を混在させないでください。

場所の形式および要件の詳細については、[階級区分図のデータを準備する方。法場所のデータ要件](location-data-requirements.md)を参照してください。

## 階級区分図の作成

以下の例では、階級区分図を使用して、米国での最後の大統領選挙 (2016 年) の結果を分析します。

このチュートリアルを実行するには、<a href="/data/2016_November_General_Election.xlsx" download>2016 November General Election</a> スプレッドシートをダウンロードし、クラウド プロバイダーにアップロードして以下の手順を実行します。

1. スプレッドシートをアップロードしたクラウド プロバイダーに接続します。

2. 表示形式エディターで、**階級区分図**の表示形式を選択します。
![Select choropleth map visualization from the list of chart types](images/chart-types-choropleth.png)
3. **[階級区分図データ]** セクションで、**[マップ]** ドロップダウン メニューから [アメリカ合衆国の州] マップを選択します。米国のマップのアウトラインが画面に表示されます。
![List of available maps](images/list-available-maps.png)
4. **[場所]** プレースホルダーに **State** または **State Abv** フィールドをドロップします。両方とも米国の州のリストを含みます。

5. **[値]** で、マップする定量データを含むフィールドを選択します。この例では、すべての州の投票率を含む **Total Votes (%)** を使用します。

6. **[値]** フィールドを書式設定してパーセンテージを表示します。**[値]** ⇒ **[書式設定]** ⇒ **[タイプ]** ⇒ **[パーセント]** で **Total Votes (%)** を選択します。

7. **[データ フィルタ]ー** プレースホルダーでフィールドを選択すると、フィルターを追加できます **(オプション)**。 

その結果、州ごとに分割された USA マップが表示されます。州の有権者の割合が大きいほど、その州の青色が強くなります。

![Choropleth map visualization](images/choropleth-visualization-example.png)

## マップ カラーを使用したマルチカラー階級区分図の作成

代わりに、**[マップ カラー]** プロパティを設定して、マップの各領域の色を制御できます。これは、領域内でどの候補者または政党が上位/下位票を獲得したかなどを反映するのに役立ちます。

![A choropleth map using the color category](images/color-choropleth-map-example.png)

上記の例では、Donald Trump、Hillary Clinton、および Other が 2016 年の投票で比較されています。州の色は、選挙で誰が最も多く投票されたかによって異なります。

色付け条件を変更するには:

**[設定]** ⇒ **[カラーの基準値]** ⇒ **[最高値]**。


## 階層レベルのドリル アップとドリル ダウン

階級区分図領域をドリル アップおよびドリル ダウンして、場所データの階層レベルを動的に検出できます。

ドリル ダウン オプションを有効にするには、**[場所]** プレースホルダーで複数のデータ フィールドを追加して下位レベルを作成する必要があります。たとえば、新しい階層レベルとして米国の州の下に郡を追加すると、州レベルで全体像を表示し、郡レベルで詳細を調査することもできます。

マップ上の図形をホバーすると強調表示され、ツールチップが表示されます (以下を参照)。[ドリル ダウン] オプションをクリックして、次の場所階層レベルのマップを表示します。
![Drill down to tooltip shown for a state](images/drill-down-option-choropleth-map.png)

:::note
**利用可能なマップ:** 下位レベルのマップが使用可能な場合のみ、マップにドリル ダウンできます。**[階級区分図データ]** セクションの **[マップ]** で使用可能なマップを検索します。
:::

## マップ ファイルのセルフホスト {#self-hosting-map-files}

このセクションは、Reveal SDK を Web アプリケーションに埋め込む開発者を対象としています。

階級区分図は、実行時にマップ メタデータ、ローカライズされたマップ名、およびシェープ ファイルをダウンロードします。デフォルトでは、[SDK の JavaScript ファイルを自分でホストしている](../../web/install-client-sdk.md#javascript-ファイルを自分でホストする)場合でも、ブラウザーはこれらのファイルを Infragistics CDN (`dl.infragistics.com`) から要求します。ユーザーが CDN にアクセスできない場合や、すべてのアセットを自社のサーバーから配信する必要がある場合は、マップ ファイルを自分でホストしてください。

### デフォルトで行われる要求

| ファイル | デフォルトの場所 | 制御する設定 |
|---|---|---|
| `MapData.json` (マップ メタデータ) | `https://dl.infragistics.com/xplatform/reveal/v1.0.0.2/` | `RevealSdkSettings.shapeFilesUrl` |
| `MapStrings.*.json` (ローカライズされたマップ名) | `https://dl.infragistics.com/xplatform/reveal/v1.0.0.2/` | `RevealSdkSettings.shapeFilesUrl` |
| `.shp` および `.dbf` シェープ ファイル | `dl.infragistics.com/xplatform/shapes/` (ページと同じプロトコル (HTTP または HTTPS)) | `MapData.json` の `serverPath` |

### 必要なファイル

<!-- Documentation#809: the map file source is the existing Infragistics CDN. The download steps and the script were tested on 2026-12-10 with Reveal SDK 2.3.2 and 1.8.4 (complete set served from the application's own host, CDN blocked, English and Japanese browser languages). Update this section if the SDK changes its default map file URLs or the MapData.json format. Publish this topic before or together with the API reference that links to its self-hosting-map-files anchor. -->

マップ ファイルを、Web サーバーが配信する 1 つのフォルダー (たとえば `assets/maps`) に配置します。

```
assets/maps/
├── MapData.json
├── MapStrings.en.en.json
├── MapStrings.en.ja.json
├── MapStrings.ja.en.json
├── world_countries_all.dbf
├── world_countries_all.shp
├── usa_states_ak_below.dbf
├── usa_states_ak_below.shp
└── ... (マップごとの .shp と .dbf のペア)
```

- `MapData.json` には利用可能なマップが記載されています。各マップの `fileName` は、対応する `.shp` と `.dbf` のペアの名前を示します。
- `MapStrings` ファイルには、ローカライズされたマップ名が含まれています。`MapData.json` に記載されているすべての `MapStrings` ファイルを配置してください。SDK は、ブラウザーの言語と各マップの **[データの言語]** 設定に基づいて、読み込むファイルを選択します。
- SDK が各マップについて要求するのは `.shp` ファイルと `.dbf` ファイルのみです。`.shx` ファイルなど、シェープ ファイルのその他の構成ファイルは要求しません。

### マップ ファイルをダウンロードする

SDK は、デフォルトのマップ ファイルを Infragistics CDN から読み込みます。マップ ファイルを自分でホストするには、同じファイルをダウンロードします。すべてのファイルは `MapData.json` に記載されています。

1. `https://dl.infragistics.com/xplatform/reveal/v1.0.0.2/MapData.json` をダウンロードします。
2. `localizationFiles` の各 `fileName` について、`https://dl.infragistics.com/xplatform/reveal/v1.0.0.2/<fileName>.json` をダウンロードします。
3. `shapeFiles` の各 `fileName` について、`https://dl.infragistics.com/xplatform/shapes/` から `<fileName>.shp` と `<fileName>.dbf` をダウンロードします。`children` の下に記載されているマップも、すべての階層で含めてください。たとえば、米国のマップは入れ子になっています。`fileName` がないエントリはスキップします。
4. すべてのファイルを 1 つのフォルダーに配置し、[シェープ ファイルの読み込み元](#シェープ-ファイルの読み込み元)の説明に従って `MapData.json` を編集します。ダウンロードしたままの `MapData.json` では、シェープ ファイルは引き続き CDN から読み込まれます。

必要に応じて、次の PowerShell 7 スクリプトをファイル (たとえば `Get-MapFiles.ps1`) に保存して実行すると、すべてのファイルを `assets/maps` にダウンロードできます。スクリプトは、ダウンロードに失敗した時点で停止します。エラーで停止した場合、ファイルはそろっていません。原因を解決してから、スクリプトを再度実行してください。

```powershell
$ErrorActionPreference = 'Stop'
$mapDataUrl = 'https://dl.infragistics.com/xplatform/reveal/v1.0.0.2/MapData.json'
$dest = 'assets/maps'
New-Item -ItemType Directory -Force $dest | Out-Null
Invoke-WebRequest $mapDataUrl -OutFile "$dest/MapData.json"
$mapData = Get-Content "$dest/MapData.json" -Raw | ConvertFrom-Json
foreach ($name in $mapData.localizationFiles.fileName) {
    Invoke-WebRequest ($mapDataUrl -replace 'MapData\.json$', "$name.json") -OutFile "$dest/$name.json"
}
function Get-ShapeFileName($maps) {
    foreach ($map in $maps) { if ($map.fileName) { $map.fileName }; if ($map.children) { Get-ShapeFileName $map.children } }
}
$shapesUrl = $mapData.serverPath -replace '^http:', 'https:'
foreach ($name in Get-ShapeFileName $mapData.shapeFiles | Sort-Object -Unique) {
    foreach ($ext in 'shp', 'dbf') { Invoke-WebRequest "$shapesUrl$name.$ext" -OutFile "$dest/$name.$ext" }
}
```

:::note

CDN のマップ ファイルは特定の SDK リリースに対応しておらず、新しい SDK リリースがなくても変更される場合があります。この手順は Reveal SDK 2.3.2 および 1.8.4 でテストされています。ダウンロードしたファイルは保管しておいてください。SDK をアップグレードするときは、新しくダウンロードしたファイルで自動的に置き換えるのではなく、保管しているファイルでマップが正しく表示されることを確認してください。ファイルを再度ダウンロードした場合は、配置する前にマップをテストしてください。

:::

### マップ ファイルの URL を構成する

ダッシュボードを読み込む前に、`shapeFilesUrl` にフォルダーの URL を設定します。SDK は `MapStrings` のファイル名をこの URL の末尾に直接追加するため、URL は**必ずスラッシュで終わる**必要があります。

npm から SDK をインストールした場合は、`reveal-sdk` から `RevealSdkSettings` をインポートします。CDN または自分のサーバーから ESM ビルドを使用する場合は、他の SDK メンバーと同じ `reveal-sdk.esm.js` の URL からインポートします。

```js
import { RevealSdkSettings } from "reveal-sdk";

RevealSdkSettings.shapeFilesUrl = "https://example.com/assets/maps/";
```

IIFE ビルド (`reveal-sdk.js`) を使用する場合、SDK メンバーはグローバルな `Reveal` オブジェクトにあります。

```js
Reveal.RevealSdkSettings.shapeFilesUrl = "https://example.com/assets/maps/";
```

`RevealSdkSettings.visualizations.maps.shapeFilesUrl` も同じ設定です。詳細については、[JavaScript API リファレンス](https://help.revealbi.io/api/javascript/latest/classes/RevealSdkSettings.html#shapefilesurl)を参照してください。

:::note Reveal SDK 1.8.x

Reveal SDK 1.8.x では、`$.ig.RevealSdkSettings.shapeFilesUrl = "https://example.com/assets/maps/";` で URL を設定します。

:::

### シェープ ファイルの読み込み元

SDK は各マップについて `<base>/<fileName>.shp` と `<base>/<fileName>.dbf` を要求します。`<base>` には、次の値のうち最初に設定されているものが使用されます。

1. `MapData.json` のマップごとの `serverOverride`。
2. `MapData.json` の `serverPath`。
3. `<shapeFilesUrl>/<relativeServerPath>`。`relativeServerPath` も `MapData.json` で設定します。

`MapData.json` を配置する前に、これらの値を確認してください。CDN からダウンロードした `MapData.json` では `serverPath` が `http://dl.infragistics.com/xplatform/shapes/` に設定され、`relativeServerPath` が含まれていないため、シェープ ファイルは引き続き CDN から読み込まれます。シェープ ファイルを配置したフォルダーに応じて、次のように値を変更してください。

- **`shapeFilesUrl` のフォルダー:** `serverPath` を `null` に、`relativeServerPath` を空の文字列に設定します。この場合、SDK は `https://example.com/assets/maps///world_countries_all.shp` のような URL を要求します。

  ```json
  "serverPath": null,
  "relativeServerPath": "",
  ```

- **`shapeFilesUrl` のフォルダーのサブフォルダー:** `serverPath` を `null` に、`relativeServerPath` をサブフォルダー名に設定します (例: `"relativeServerPath": "shapes"`)。この場合、SDK は `https://example.com/assets/maps//shapes/world_countries_all.shp` のような URL を要求します。
- **その他のフォルダー:** `serverPath` に、フォルダーの絶対 URL を末尾にスラッシュを付けずに設定します (例: `"serverPath": "https://example.com/assets/maps"`)。

`serverOverride` が設定されているマップは、代わりにその URL からシェープ ファイルを読み込みます。

:::caution

`serverPath` が `null` または空の場合は、空の文字列であっても必ず `relativeServerPath` を設定してください。`relativeServerPath` がないと、SDK は `null` という名前のフォルダーからシェープ ファイルを要求し (例: `https://example.com/assets/maps//null/world_countries_all.shp`)、マップは空白のままになります。

:::

SDK は `serverPath` のプロトコルをページのプロトコルに変更します。HTTPS のページでは `http:` が `https:` に、HTTP のページでは `https:` が `http:` に変わります。そのため、`serverPath` のホストは、アプリケーションのページと同じプロトコルでシェープ ファイルを配信する必要があります。`shapeFilesUrl` のプロトコルは変更されません。

### マップ ファイルの URL に含まれる連続したスラッシュ

SDK は `shapeFilesUrl` と `MapData.json` の間、およびシェープ ファイルの URL の各部分の間にスラッシュを挿入します。`shapeFilesUrl` はスラッシュで終わるため、これらの URL にはスラッシュが連続して含まれます (例: `https://example.com/assets/maps//MapData.json`)。ASP.NET Core の静的ファイル ミドルウェアなど、URL のパスをフォルダーとして解決する Web サーバーは、これらの URL を配信します。URL のパスを正確なファイル名として扱うホストは、代わりに 404 を返します。このようなホストでは、連続したスラッシュを 1 つにまとめるルールを追加してください。`serverPath` に絶対 URL を設定すると、シェープ ファイルの URL からは連続したスラッシュがなくなりますが、`MapData.json` の URL には残ります。

### ホスティングの要件

- `.shp` ファイルと `.dbf` ファイルを、たとえば `application/octet-stream` として配信してください。IIS や ASP.NET Core の静的ファイル ミドルウェアなど、一部の Web サーバーはデフォルトでは不明なファイルの種類を配信しません。
- アプリケーションでコンテンツ セキュリティ ポリシー (CSP) を使用している場合は、`connect-src` でマップ ファイルのホストを許可してください。
- マップ ファイルをページとは異なるオリジン (スキーム、ホスト、またはポートが異なる) でホストする場合は、マップ ファイルのホストで CORS を構成してください。
  - SDK は `MapData.json` と `MapStrings` ファイルを `Cache-Control` ヘッダー付きで要求するため、ブラウザーはそれぞれの要求の前にプリフライト `OPTIONS` 要求を送信します。プリフライトには、2xx ステータス、アプリケーションのオリジンを指定した `Access-Control-Allow-Origin` ヘッダー、および `Cache-Control` を含む `Access-Control-Allow-Headers` ヘッダーで応答してください。
  - `.shp` ファイルと `.dbf` ファイルを含むすべてのマップ ファイルの応答で、`Access-Control-Allow-Origin` ヘッダーを返してください。SDK は `.shp` ファイルと `.dbf` ファイルをカスタム ヘッダーなしで要求するため、ブラウザーはこれらのファイルにはプリフライトを送信しません。
- SDK は、`RevealSdkSettings.setAdditionalHeadersProvider` のヘッダーと、`RevealSdkSettings.requestWithCredentialsFlag` を `true` に設定した場合の資格情報を、`RevealSdkSettings.setBaseUrl` で設定した URL (デフォルトではページのオリジン) で始まる URL への要求にのみ追加します。Reveal サーバーがマップ ファイルをホストする場合など、マップ ファイルがその URL の下にあり、ページとは異なるオリジンにある場合は、`MapData.json` と `MapStrings` の要求にこれらのヘッダーと資格情報が含まれます。その場合は、マップ ファイルのホストを次のようにも構成してください。
  - これらの URL に対して追加ヘッダー プロバイダーが返すヘッダーの名前を、`Cache-Control` と共に `Access-Control-Allow-Headers` に含めてください。
  - `requestWithCredentialsFlag` が `true` の場合は、プリフライトの応答とすべてのマップ ファイルの応答で `Access-Control-Allow-Credentials: true` を返し、`Access-Control-Allow-Origin` にアプリケーションのオリジンを指定してください。資格情報を含む要求では、ブラウザーはワイルドカード `*` を拒否します。

### 空白のマップのトラブルシューティング

マップ ファイルを自分でホストした後に階級区分図が空白のままになる場合は、ブラウザーの開発者ツールを開き、**[ネットワーク]** タブで **[キャッシュを無効にする]** を選択して、ページを再読み込みします。要求を `MapData`、`MapStrings`、`.shp`、`.dbf` でフィルターし、すべての要求が自分のホストに送信され、ステータス 200 を返すことを確認してください。

- `.../mapsMapStrings.en.en.json` のような要求は、`shapeFilesUrl` の末尾にスラッシュがないことを示します。
- `dl.infragistics.com` へのシェープ ファイルの要求は、`MapData.json` の `serverPath` がまだ CDN を指していることを示します。
- `/null/` を含む URL へのシェープ ファイルの要求は、`serverPath` が `null` または空で、`MapData.json` に `relativeServerPath` がない可能性を示します。まずこれらの値を確認してください。
- HTTP または HTTPS でのシェープ ファイルの要求が失敗する場合は、`serverPath` のホストがページのプロトコルでシェープ ファイルを配信していないことを示します。
- `//` を含む URL に対する 404 応答は、ホストが連続したスラッシュを受け付けない可能性を示します。確認するには、スラッシュを 1 つにした同じ URL を要求してください。その要求が成功する場合は、ホストが連続したスラッシュを受け付けていません。
- 要求が CORS ポリシーによってブロックされたというコンソール エラーは、マップ ファイルのホストがプリフライト要求に応答していないか、必要な CORS ヘッダーを返していないことを示します。エラー メッセージには、不足しているヘッダーまたは許可されていないヘッダーの名前が表示されます。ブラウザーは、`Access-Control-Max-Age` ヘッダーで許可される期間、プリフライトの結果をキャッシュすることがあります。CORS の構成を変更した後は、新しいプライベート ウィンドウでテストするか、キャッシュされた結果の有効期限が切れるまで待ってください。

マップ ファイルの読み込みに失敗しても SDK は独自のエラーをログに出力しないため、コンソールに表示されるのはブラウザーのエラーのみです。CDN に依存していないことを確認するには、開発者ツールの **[ネットワーク要求のブロック]** パネルで `dl.infragistics.com` をブロックし、**[キャッシュを無効にする]** を選択したまま、階級区分図を含むダッシュボードを読み込みます。
