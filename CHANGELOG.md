# Changelog

## [1.4] – 2026/12/26 (Chrome Extension)

- Chrome: Added a day/night indicator to analog clocks, with independent options to tint the clock face and show a ☀️/🌙 icon next to the digital clock, based on each time zone's actual sunrise/sunset
- Chrome: Added time zone search by common abbreviation, for example `PST` and `JST`. Known limitation: for zones outside North America that use daylight saving, only the abbreviation for whichever season was in effect when this version was built tends to work, and it does not change afterward (for example, this version was built in winter, so searching `CEST`, `BST`, `NZST`, or `AEST` may find no results); this is expected to improve in a future update
- Chrome: Added the UTC offset to each entry in the time zone picker, for example `Asia/Tokyo, UTC+9`
- Chrome: Fixed the Undo toast remaining visible and usable after finishing editing; finishing editing now clears the pending undo

## [1.3] – 2026/12/05 (Chrome Extension)

- Chrome: Added Undo below the clock list to restore the most recently deleted clock, available until the next deletion or the popup is closed

## [1.2] – 2026/08/15 (Chrome Extension)

- Chrome: Added an option to select the digital clock font (Days One, System Default, Inter, Rajdhani, Oxanium, Chakra Petch, Orbitron, DSEG7 Modern)
- Chrome: Replaced the bundled digital clock font (`Days.otf`) with the OFL-licensed Days One
- Chrome: Added time zone search by UTC offset, for example `9`, `+9`, and `-9`
- Chrome: Fixed the time zone picker so it shows all matching zones instead of stopping at a fixed limit

## [1.1] – 2026/08/09 (Chrome Extension)

- Chrome: Changed clock configuration from manual UTC offsets to IANA time zone management
- Chrome: Added an option to show seconds in digital clocks
- Chrome: Added Spanish, French, German, and Portuguese (Brazil/Portugal) translations

## [1.0.1] – 2026/05/26 (Chrome Extension)

- Chrome: Fixed browser icon clock updates by including the offscreen document in the release build

## [1.0.0] – 2026/05/23 (Chrome Extension)

- Chrome: Updated to manifest version 3

## [0.5] – 2012/08/09 (Chrome Extension)

- Chrome: Added a locale date via a clock
- Chrome: Added an option to hide analog clocks
- Chrome: Added an option to change the font-size of digital clocks
- Chrome: Added an option to select 24h or 12h for digital clocks
- Chrome: Updated to manifest version 2
- Chrome: Updated to CoolClock 2.1.4
- Chrome: Fixed some spelling errors in English
- Chrome: Fixed that checkbox does not work
- YWE: Removed files of Yahoo Widget!
  - Yahoo! Desktop Widgets Gallery Website Discontinued on April 11, 2012

## [0.4] – 2010/10/01 (Chrome Extension)

- Chrome: Displays an analog clock as a browser icon
- Chrome: Fixed an option UI

## [0.3.2] – 2010/02/24 (Chrome Extension)

- Chrome: Fixed that text is invisible on some themes. Remove a skin for black as a background-color.
- Chrome: Fixed that a digital clock does not work in DST

## [0.3.1] – 2010/02/22 (Chrome Extension)

- Chrome: Fixed typo
- Chrome: Fixed that does not work on half-hour. Use parseFloat instead of parseInt.

## [0.3] – 2010/02/22 (Chrome Extension)

- Chrome: Initial Release for Yahoo Widget Engine

## [0.1] – 2006/11/06 (Yahoo Widget)

- YWE: Initial Release for Yahoo Widget Engine
