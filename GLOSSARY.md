# Fuelytics Glossary

Fuelytics records how a person's cars use fuel and what that fuel costs.

## Vehicle

A car whose fuel use is tracked. Every Drive and every Refuel belongs to exactly one Vehicle. A person may track several Vehicles. Statistics are always for one Vehicle and are never combined across Vehicles.

## Active Vehicle

The Vehicle the person is working with right now. New Drives and Refuels go to it, and the summary shows its statistics. There is exactly one at a time.

## Archived Vehicle

A Vehicle the person no longer drives. It is hidden from the choice of Active Vehicle, but its Drives and Refuels are kept.

## Drive

One trip, recorded by hand from the car's trip computer after the trip ends. It holds the date, the time spent driving, the distance driven, the average speed, the trip-computer consumption, and whether the air conditioning was on. Distance, time spent driving and average speed depend on each other, so the app can work out any one of them from the other two.

_Not to be confused with:_ live tracking. Fuelytics never measures a trip itself.

## Trip-computer consumption

The fuel consumption figure the car's trip computer shows for a Drive, such as L/100 km. It is the source of every consumption statistic in Fuelytics.

_Not to be confused with:_ fill-to-fill consumption (fuel bought ÷ distance between full tanks), which Fuelytics does not calculate.

## Fuel used

The fuel a Drive burned, worked out as trip-computer consumption × distance. It is always calculated and never entered.

## Refuel

One purchase of fuel for a Vehicle. It records how much fuel was bought, the total price and the price per Gallon. Because these three depend on each other, the app can work out any one from the other two. A Refuel is about money and volume. It plays no part in consumption figures.

## Cost of fuel used

What the fuel the Drives in a period burned cost. Each Drive's fuel used is priced at the price per litre of the tank it came from: the latest Refuel recorded at or before the Drive (a Drive recorded before the first Refuel uses the first Refuel's price). It does not need a Refuel in the period, because a tank bought in one period is often driven in later ones.

_Not to be confused with:_ spent, the total price of the Refuels bought in a period.

## Cost per km

The cost of fuel used in a period ÷ the distance driven in it. It does not divide total spending by distance, because a full tank bought in one period is mostly driven in later ones. When the Display distance unit is miles it is shown as cost per mile.

## Period

A calendar week (Monday to Sunday), month or year that statistics are grouped by.

## Display units

The units the person chooses for reading summaries and statistics.

## Input units

The units a form asks for by default. They are set apart from Display units, and they can be changed for a single entry.

## Backup

A single file that holds all Vehicles, Drives, Refuels and settings. Importing a Backup replaces everything currently in the app. It is never merged with existing data.

## Currency

The one currency for the whole app, either PEN or USD. It is only a label: amounts are never converted.

## Gallon

Always the US gallon (3.785 L).
