# ダッシュボードのフィルタリング

フィルターはダッシュボードの上部にあり、Reveal SDK を使用して変更できます。

![](images/filtering-filter-location.jpg)

フィルターには次の 2 種類があります:
- Date Filter (日付フィルター)
- ダッシュボード フィルター

## 日付フィルター
**日付フィルター**は、データが関連付けられていないため、特別な種類のフィルターです。選択できる値のリストはありません。代わりに、日付間隔または範囲を選択します。[今日]、[すべての期間]、[前月] などの事前定義された日付間隔のリストから選択するか、独自のカスタム範囲（2019 年 1 月 12 日から 2021 年 1 月 12 日まで) を指定できます。

ダッシュボードには複数の**日付フィルター**を、フィルターの並びの任意の位置に配置できます。編集モードでは、ユーザーは他のダッシュボード フィルターと同様に日付フィルターを移動できます ([「ダッシュボード フィルターの移動」](../user/filters-dashboard.md#reordering-dashboard-filters)を参照してください)。

![](images/filtering-date-filter.jpg)

### 日付間隔の使用
事前定義された日付間隔のセットを使用してダッシュボードの**日付フィルター**を設定するには、`Dashboard.dateFilter` プロパティを `RVDateDashboardFilter` オブジェクトの新しいインスタンスに設定し、適切なRV `DateFilterType` 値をパラメーターとして使用する必要があります。

例えば, このコード スニペットは、ダッシュボードの日付フィルターを **[年度累計]** に設定します。
```js
revealView.dashboard.dateFilter = new RVDateDashboardFilter(RVDateFilterType.YearToDate);
```
ここでは、ダッシュボード UI が Date Filter を **[年度累計]** に更新したことを確認できます。

![](images/filtering-date-filter-yeartodate.jpg)

`RVDateFilterType` の値は次のとおりです:
- AllTime
- CustomRange
- LastMonth
- LastWeek
- LastYear
- MonthToDate
- NextMonth
- NextQuarter
- NextYear
- PreviousMonth
- PreviousQuarter
- PreviousYear
- QuarterToDate
- ThisMonth
- ThisQuarter
- ThisYear
- Today
- TrailingTwelveMonths
- YearToDate
- Yesterday
  
### カスタム日付範囲の使用
カスタムの日付範囲を設定するには、`Dashboard.dateFilter` プロパティを `RVDateDashboardFilter` オブジェクトの新しいインスタンスに設定し、`RVDateFilterType.CustomRange` 値をパラメーターとして使用し、`RVDateRange` (fromDate 引数と toDate 引数を提供する) を 2 番目のパラメーターに指定する必要があります。

この例では、`日付フィルター`を過去 75 日間にわたるカスタムの日付範囲に設定します。
```js
const fromDate = new Date();
fromDate.setDate(fromDate.getDate() - 75);
const toDate = new Date();
const dateRange = new RVDateRange(fromDate, toDate);

revealView.dashboard.dateFilter = new RVDateDashboardFilter(RVDateFilterType.CustomRange, dateRange);
```

:::note

日付は、ローカルのタイムゾーンではなく `Date.UTC` で作成してください。`Date.UTC` は数値を返すため、`new Date(...)` で囲んでください。月は 0 から始まるため、`new Date(Date.UTC(2012, 0, 1))` は UTC の 2012 年 1 月 1 日になります。`new Date(2012, 0, 1)` はブラウザーのタイムゾーンの午前 0 時になるため、UTC では別の日になる場合があります。

:::

ここでは、ダッシュボード UI が更新され、日付範囲が表示されるように Date Filter が更新されていることがわかります。

![](images/filtering-date-filter-daterange.jpg)

:::info コードの取得

日付フィルターを示すサンプルは [GitHub](https://github.com/RevealBi/sdk-samples-javascript/tree/master/FilteringDashboards-Dates) にあります。

:::

## ダッシュボード フィルター

単一のダッシュボードに複数の**ダッシュボード フィルター**を定義できます。この画像には、3 つのダッシュボード フィルター (Territory、Employee、Product) が定義されています。

![](images/filtering-dashboard-filters.jpg)

ダッシュボード フィルターを使用する場合、注意する必要がある主なオブジェクトは `RVDashboardFilter` オブジェクトです。`RVDashboardFilter` オブジェクトは、ダッシュボード用に定義された個々のフィルターを表します。フィルターのタイトル、選択可能な値、現在選択されている値など、フィルターに関する情報が含まれています。

`RVDashboardFilter` オブジェクトには、次のプロパティとメソッドがあります:
- **id** - フィルターの一意の ID、通常は GUID。
- **title (1)** - フィルターの名前。ダッシュボード フィルター UI のフィルターのヘッダーとしても使用されます。
- **selectedValues (3)** -フィルター用に選択された値のコレクション。これらは、UI のフィルター ドロップダウン内のチェックボックスで表されます。
- **getFilterValues() (2)** - フィルターで使用可能なすべてのフィルター値のコレクションを返します。これらはドロップダウン リストのオプションとして機能し、適用/選択するフィルター値を選択します。

![](images/filtering-filter-legend.jpg)

### すべてのフィルターの取得

ダッシュボード フィルターには、`RVDashboard.filters` プロパティを使用してアクセスできます。`RVDashboard.filters` プロパティは、ダッシュボードに定義されているすべてのフィルターを返します。
```js
var allDashboardFilters = revealView.dashboard.filters;
```

`RVDashboard.filters` プロパティは、`RVDashboardFilter` オブジェクトの読み取り専用コレクションを返します。

ユーザーが編集モードでダッシュボード フィルターを移動すると、`RVDashboard.filters` は新しい順序でフィルターを返し、`RVDashboard.onFiltersChanged` イベントが移動ごとに 1 回、新しい順序のリストを引数として発生します。このイベントは、フィルターが追加または削除されたときにも発生します。

```js
revealView.dashboard.onFiltersChanged = (filters) => {
    //filters is the new list of dashboard filters, in their order on the dashboard
};
```

[カスケード](../user/filters-dashboard.md#フィルターのカスケード)するフィルターの値は新しい順序に従うため、移動によって、それらのフィルターの選択値が削除される場合もあります。その場合、ユーザーが選択を変更したときと同様に、それらのフィルターの `selectedValues` が変更され、`RevealView.onFilterValueChanged` が発生します。

### 特定のフィルターの取得
Reveal SDK は、`RVDashboard.filters` プロパティをループすることなく、特定のダッシュボード フィルターを取得するための API を提供します。代わりに、`RVDashboard.filters.getById` または `RVDashboard.filters.getByTitle` メソッドのいずれかを使用できます。

##### ID で取得

```js
var territoryFilter = revealView.dashboard.filters.getById("ddf3fa65-6893-4d8b-73ad-0b28fc1af330");
```

##### Title で取得

```js
var territoryFilter = revealView.dashboard.filters.getByTitle("Territory");
```

これらのメソッドは、特定のダッシュボード フィルターを表す `RVDashboardFilter` オブジェクトを返します。

### 利用可能なフィルター値の取得

 ダッシュボード フィルターで使用可能なすべてのフィルター値のコレクションを取得するには、`RVDashboardFilter.getFilterValues()` メソッドを使用します。
```js
var territoryFilter = revealView.dashboard.filters.getByTitle("Territory");
territoryFilter.GetFilterValues( filterValues => {
    //handle filterValues
});
```
`RVDashboardFilter.getFilterValues()` メソッドは、`RVFilter` オブジェクトのコレクションを返します。

`RVFilter` オブジェクトには、次のプロパティがあります:
- **label** - フィルター ドロップダウン UI に表示されるテキスト。
- **value** - `RVFilter` オブジェクトの基になる値。

### 選択したフィルター値の取得

ダッシュボード フィルターに対して現在選択されているフィルター値のコレクションを取得するには、`RVDashboardFilter.selectedValues` プロパティを使用できます。
```js
var territoryFilter = revealView.dashboard.filters.getByTitle("Territory");
var selectedFilterValues = territoryFilter.selectedValues;
```

### 選択したフィルター値の設定

`RVDashboardFilter.selectedValues` プロパティを使用して、ダッシュボード フィルターの選択された値をプログラムで設定できます。`RVDashboardFilter.selectedValues` プロパティを`配列`の新しいインスタンスに設定するだけです。`配列`には、ダッシュボード フィルター内で選択するすべてのフィルター値が含まれている必要があります。

##### 単一の選択したフィルター値の設定

```js
var territoryFilter = revealView.dashboard.filters.getByTitle("Territory");
territoryFilter.selectedValues = [ "Japan" ];
```

##### 複数の選択したフィルターの設定

```js
var territoryFilter = revealView.dashboard.filters.getByTitle("Territory");
territoryFilter.selectedValues = [ "Japan", "India" ];
```

### 選択したフィルターのクリア

特定のダッシュボード フィルターに対して選択されているフィルター値をクリアするには、`RVDashboardFilter.selectedValues` プロパティを新しい空の`配列`に設定するだけです。

```cs
var territoryFilter = revealView.dashboard.filters.getByTitle("Territory");
territoryFilter.selectedValues = [];
```

:::info コードの取得

[GitHub](https://github.com/RevealBi/sdk-samples-javascript/tree/master/FilteringDashboards) でダッシュボード フィルターのデモ サンプルを見つけることができます。

:::

## フィルターの非表示
カスタム フィルター UI またはその他のカスタム フィルター操作を使用する場合、エンドユーザーがダッシュボードのフィルター処理で混乱しないように、`RevealView` でフィルターを含むパネルを非表示にすることができます。`RevealView.showFilters` プロパティを `false` に設定すると、日付とダッシュボードのフィルターを非表示にできます。
```cs
revealView.showFilters = false;
```
