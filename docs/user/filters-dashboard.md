---
title: How to Add and Use Dashboard Filters  
_description: Learn how to use Dashboard edit mode to add new dashboard filters in Reveal.
---

# Dashboard Filters

The dashboard filters dataset is defined by entering *Dashboard edit*
mode. To add a new dataset, just select the *Add Filter* button.

![List of different filter options for dashboards](images/filter-options-dashboard.png)

This will result in the display of a list with the possible dashboard
filters to be applied. You can choose between:

  - **Adding a Dashboard Filter**. This option will allow you to choose
    information from a data source, after which you can bind your filter
    to each of the visualizations in the dashboard.

  - **Adding a Date Filter**. This option will allow you to choose a
    fixed range or customize it to show only a specific date range.

To remove a dataset from the dashboard filters list, just select the
overflow button next to the dashboard filter and select **Delete**.

![Removing a dashboard filter with the delete option](images/delete-filter-option.png)

## Reordering Dashboard Filters

The order of the dashboard filters decides which filters [cascade](#cascading-filters) into which. In *Dashboard edit* mode, you can move a dashboard filter, or a Date filter, in any of these ways:

  - **From its menu**. Select the overflow button next to the filter and select **Move left**, **Move right**, **Move to start** or **Move to end**. An option is disabled when the filter is already at that end.

  - **With the keyboard**. With the focus on the filter, press **Ctrl + Shift + Left Arrow** or **Ctrl + Shift + Right Arrow** to move it one position, or **Ctrl + Shift + Home** or **Ctrl + Shift + End** to move it to the start or the end. On macOS, you can also use **Cmd** instead of **Ctrl**. The focus stays on the filter you moved.

  - **By dragging it**. Drag the filter onto another filter to take its place. On a touch screen, touch and hold the filter for half a second, then drag it. When the filters don't fit in the dashboard's width, hold the filter near either end of the row of filters to scroll it. To cancel a drag, press **Esc** or drop the filter above or below the row of filters.

You can undo and redo each move.

Moving a filter can change the values that other filters offer. After a move, the filters that cascade load their values again for the new order, and a selected value that a filter no longer offers is removed from its selection. Undoing the move puts the filter back where it was, but doesn't restore those values. While the filters are updating, they can't be moved.

## Dashboard Filters and the Visualization Editor

Once there is at least one Dashboard Filter or Date filter defined in the Dashboard
Editor, you will be able to bind the data in that Dashboard Filter or the Date filter to a
visualization by selecting **Connect** under the filter's name. 

![Connecting to a dashboard filter in the visualization editor](images/dashboard-filter-connection-option-visualization-editor.png)

Alternatively, you can connect the data in the *Date filter* dialog or in the *Dashboard filter* dialog.

![A dashboard filter dialog](images/dashboard-filter-dialog-connect-option.png)

For more information on the binding functionality, please refer to
[Connecting Dashboard Filters to a Visualization](filters-connecting.md).

## Cascading Filters

Dashboard filters can *cascade*: selecting a value in one filter can automatically narrow down the list of values offered by another filter that comes after it in the dashboard filters list.

For instance, if your dashboard has a *Country* filter followed by a *City* filter, selecting *Germany* in *Country* will make the *City* filter only offer German cities instead of every city in the dataset.

Cascading is automatic. There is no setting to turn it on or to link two filters together, but it only happens when both of the following are true:

  - The filter being narrowed down (*City* in the example above) comes **after** the filter that was changed, in the dashboard filters list. Order matters, and it only applies in that direction: a filter never cascades into one that comes before it. You can change the order in *Dashboard edit* mode, see [Reordering Dashboard Filters](#reordering-dashboard-filters).

  - Both filters are built directly from the exact same data item. If *Country* is built from a *Countries* table and *City* is built from a different *Orders* table, the two filters will not cascade, even if *Orders* has a country column that could logically link the two, and even if a visualization on the dashboard blends both tables together. Blending tables for a visualization's data does not extend to the dashboard filters. Filter cascading only looks at whether both filters point to the same underlying data item, not at how any visualization combines its data.

If nothing is selected in the filter that changed, the dependent filter simply goes back to showing its full, unfiltered list of values.

:::note
This is a different feature from cascading between *Visualization Quick Filters*, which is simpler since those filters always share the same visualization dataset. See [Cascading Filters](filters-visualization.md#cascading-filters) in Visualization Quick Filters.
:::
