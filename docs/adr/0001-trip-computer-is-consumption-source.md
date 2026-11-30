# Consumption comes from the trip computer, not fill-to-fill

Every consumption statistic is built from the trip-computer consumption the person types in for each Drive, weighted by distance. Refuels count only toward spending and volume. We considered fill-to-fill consumption (fuel added at a full-tank Refuel ÷ distance since the previous full tank). It shows real consumption, where trip computers are often 3 to 8% optimistic. We rejected it because it needs an odometer reading and a full-tank flag on every Refuel, and it can't break consumption down per Drive. The person wants consumption per Drive to compare AC on vs off and speed bands, and only the trip computer gives that.

## Consequences

- Refuels have no odometer or full-tank fields. Adding fill-to-fill later means those fields will be missing for every older Refuel.
- Consumption figures share the trip computer's bias. Cost per km mixes trip-computer distance with money actually spent, so it is right in total even when consumption is a little optimistic.
