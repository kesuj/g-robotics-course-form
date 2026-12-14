# G.Robotics course registration form

Direction: workshop sign-up sheet, not a SaaS landing page. Same brand as the poster and flex: deep green, bolt logo, heavy condensed headings.

## Colors
- Ink green `#06231A` (course panel)
- Forest `#0B3D2A` (panel detail)
- Mint `#37D48C` (the one accent: focus, primary button, ticks)
- Paper `#F5F7F4` (page), White `#FFFFFF` (fields)
- Line `#D5DFD8`, Text `#10261E`, Muted `#5B6E64`, Error `#B42318`

## Type
- Big Shoulders Display 800: page heading and course title
- Archivo 400/500/600: everything else. Fields are 16px so phones do not zoom.

## Spacing
4px base: 4, 8, 12, 16, 24, 32, 48, 64.

## Layout
```
desktop                               phone
+--------------+-------------------+  +----------------+
| logo  name   | About you         |  | logo name      |
| Register for |  name  age        |  | Register ...   |
| a course     |  phone email      |  | [course facts] |
| [course      | Course            |  +----------------+
|  facts that  |  course  time     |  | About you      |
|  follow the  |  education school |  | ...            |
|  selection]  | Guardian (<18)    |  | [Register]     |
| contact      | [Register]        |  +----------------+
+--------------+-------------------+
```
Left aligned. The panel is sticky on desktop and updates when the course changes.

## Reuse
Everything course-specific lives in `src/config.ts`. Adding a course is one entry there; `?course=<id>` preselects it.
