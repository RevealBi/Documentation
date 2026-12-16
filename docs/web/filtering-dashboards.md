# Filtering Dashboards

Filters are located along the top of a Dashboard and can be modified using the Reveal SDK.

![](images/filtering-filter-location.jpg)

There are two kinds of filters:
- The Date Filter
- Dashboard Filters

## Date Filter
The **Date Filter** is a special kind of filter as it does not have any data associated with it. There’s not a list of values to select from, instead you select a date interval or range. You can choose from a list of predefined date intervals such as "Today", “All Time”, “Previous Month”, or specify your own custom range (from Jan 12, 2019 to Jan 12, 2021).

A dashboard can have more than one **Date Filter**, at any position among its filters. In Edit Mode, users can move Date Filters like the other dashboard filters (see [Reordering Dashboard Filters](../user/filters-dashboard.md#reordering-dashboard-filters)).

![](images/filtering-date-filter.jpg)

### Using a Date Interval
To set the dashboard's **Date Filter** using a predefined set of date intervals, you must set the `Dashboard.dateFilter` property to a new instance of a `RVDateDashboardFilter` object and use the appropriate `RVDateFilterType` value as a parameter.

For example; this code snippet will set the dashboard's date filter to **YearToDate**:
```js
revealView.dashboard.dateFilter = new RVDateDashboardFilter(RVDateFilterType.YearToDate);
```
Here you can see the dashboard UI updated it's Date Filter to **Year To Date**

![](images/filtering-date-filter-yeartodate.jpg)

The `RVDateFilterType` has the following values:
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
  
### Using a Custom Date Range
To set a custom date range, you must set the `Dashboard.dateFilter` property to a new instance of a `RVDateDashboardFilter` object, and use the `RVDateFilterType.CustomRange` value as a parameter and provide a `RVDateRange` (which provides the fromDate and toDate arguments) as the second parameter.

In this example, we set the `DateFilter` to a custom date range spanning the last 75 days:
```js
const fromDate = new Date();
fromDate.setDate(fromDate.getDate() - 75);
const toDate = new Date();
const dateRange = new RVDateRange(fromDate, toDate);

revealView.dashboard.dateFilter = new RVDateDashboardFilter(RVDateFilterType.CustomRange, dateRange);
```

:::note

Build a fixed date with `Date.UTC`, not with the local time zone. `Date.UTC` returns a number, so wrap it in `new Date(...)`. The month is zero-based, so `new Date(Date.UTC(2012, 0, 1))` is January 1, 2012 in UTC. `new Date(2012, 0, 1)` is midnight in the browser's time zone, which can fall on another day in UTC.

:::

Here you can see the dashboard UI updated it's Date Filter to display the date range

![](images/filtering-date-filter-daterange.jpg)

:::info Get the Code

You can find a sample demonstrating Date Filters on [GitHub](https://github.com/RevealBi/sdk-samples-javascript/tree/master/FilteringDashboards-Dates).

:::

## Dashboard Filters

You can have multiple **Dashboard Filters** defined for a single dashboard. In this image, there are three dashboard filters defined (Territory, Employee, Product).

![](images/filtering-dashboard-filters.jpg)

When working with dashboard filters, the main object you need to be aware of is the `RVDashboardFilter` object. The `RVDashboardFilter` object represents an individual filter that has been defined for a dashboard. It contains information about the filter such as the filter's title, available values to choose from, as well as what values are currently selected.

The `RVDashboardFilter` object has the following properties and methods:
- **id** - a unique ID of the filter, usually a GUID
- **title (1)** - the name of the filter. It is also used as the header of the filter in the dashboard filters UI
- **selectedValues (3)** - a collection of values that have been selected for the filter. They are represented in the UI by checkboxes within the filter dropdown
- **getFilterValues() (2)** - returns a collection of all filter values that are available for the filter. These act as options in a drop down list to choose which filter values to apply/select

![](images/filtering-filter-legend.jpg)

### Get All Filters

Dashboard filters can be accessed by using the `RVDashboard.filters` property. The `RVDashboard.filters` property will return all filters that have been defined for the dashboard.

```js
var allDashboardFilters = revealView.dashboard.filters;
```

The `RVDashboard.filters` property returns a read-only collection of `RVDashboardFilter` objects.

When a user reorders the dashboard filters in Edit Mode, `RVDashboard.filters` returns them in their new order, and the `RVDashboard.onFiltersChanged` event fires once for each move with the reordered list. The event also fires when a filter is added or removed.

```js
revealView.dashboard.onFiltersChanged = (filters) => {
    //filters is the new list of dashboard filters, in their order on the dashboard
};
```

A move can also remove selected values from filters that [cascade](../user/filters-dashboard.md#cascading-filters), as their values follow the new order. Their `selectedValues` change, and `RevealView.onFilterValueChanged` fires, as when the user changes a selection.

### Get a Specific Filter
The Reveal SDK provides an API to get a specific dashboard filter without having to loop through the `RVDashboard.filters` property. Instead, you can use either the `RVDashboard.filters.getById` or the `RVDashboard.filters.getByTitle` method.

##### Get by Id

```js
var territoryFilter = revealView.dashboard.filters.getById("ddf3fa65-6893-4d8b-73ad-0b28fc1af330");
```

##### Get by Title

```js
var territoryFilter = revealView.dashboard.filters.getByTitle("Territory");
```

These methods will return a `RVDashboardFilter` object which represents a specific dashboard filter.

### Get Available Filter Values

 To get a collection of all available filter values for a dashboard filter, use the `RVDashboardFilter.getFilterValues()` method.
```js
var territoryFilter = revealView.dashboard.filters.getByTitle("Territory");
territoryFilter.GetFilterValues( filterValues => {
    //handle filterValues
});
```
The `RVDashboardFilter.getFilterValues()` method will return a collection of `RVFilter` objects.

The `RVFilter` object has the following properties:
- **label** - the text that is displayed in the filter dropdown UI.
- **value** - the underlying value of the  `RVFilter` object.

### Get Selected Filter Values

To get a collection of the currently selected filter values for a dashboard filter, you can use the `RVDashboardFilter.selectedValues` property.
```js
var territoryFilter = revealView.dashboard.filters.getByTitle("Territory");
var selectedFilterValues = territoryFilter.selectedValues;
```

### Set Selected Filter Values

You can programmatically set the selected value(s) for a dashboard filter by using the `RVDashboardFilter.selectedValues` property. Simply set the `RVDashboardFilter.selectedValues` property to a new instance of an `array`. The `array` must contain all the filter values you want to have selected within the dashboard filter.

##### Set a Single Selected Filter Value

```js
var territoryFilter = revealView.dashboard.filters.getByTitle("Territory");
territoryFilter.selectedValues = [ "Japan" ];
```

##### Set Multiple Selected Filters

```js
var territoryFilter = revealView.dashboard.filters.getByTitle("Territory");
territoryFilter.selectedValues = [ "Japan", "India" ];
```

### Clear Selected Filters

In order to clear any filter values that have been selected for a specific dashboard filter, simply set the `RVDashboardFilter.selectedValues` property to a new empty `array`.

```js
var territoryFilter = revealView.dashboard.filters.getByTitle("Territory");
territoryFilter.selectedValues = [];
```

:::info Get the Code

You can find a sample demonstrating Dashboard Filters on [GitHub](https://github.com/RevealBi/sdk-samples-javascript/tree/master/FilteringDashboards).

:::

## Hiding Filters
When using custom filter UI's or other custom filtering interactions, you may want to hide the panel containing the filters in the `RevealView` so the end-user won't get confused filtering the dashboard. You can hide the date and dashboard filters by setting the `RevealView.showFilters` property to `false`.

```js
revealView.showFilters = false;
```
