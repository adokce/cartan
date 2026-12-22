# Cartan

Cartan shows whether you will fit in a car before you go and sit in it. Set your height, inseam and build, pick a car, and a 3D driver of your size sits in it. Drag the seat, backrest, head restraint and steering wheel, or let it find your best setup.

The site is written in [Blood](https://blood-lang.org/), compiled to WebAssembly. Fit model, 3D engine, model loading, page and input are all Blood.

**Focus** hides the panels for a clean view. **Share** makes a 1600 × 900 PNG of your setup, including custom measurements. **Duel** compares any two listed cabins at the same scale, with both seats and wheels optimized for the same driver at cruising pedal position. Try an Opel Adam against a Volvo XC40, then switch the Volvo to its sunroof version.

Save the PNG and attach it to the draft on X. The draft includes a setup link on HTTPS hosts other than localhost and loopback. The link contains your driver measurements. The site doesn't upload the image or post on your behalf.

**Showcase** plays a 10.5-second camera pass through your car. Click or press Escape to return to your view. With reduced motion on, it holds a still cutaway instead.

## Run it

You need Blood 0.0.19 in `~/.blood` and [wasi-sdk](https://github.com/WebAssembly/wasi-sdk/releases) in `~/.blood/wasi-sdk-35`, or set `WASI_SDK` to where it is. Apple's own compiler can't build WebAssembly.

```sh
./build.sh          # writes web/cartan.wasm
./build.sh serve    # builds, then serves http://localhost:5173
```

`web/` is the whole site after a build. Any static file host can serve it.

The live site is https://adokce.github.io/cartan/, served by GitHub Pages from the `gh-pages` branch, which holds a built copy of `web/`. To host it elsewhere, change that address in the `og:` and `twitter:` tags in `web/index.html`. The preview image shows the Adam and XC40 example; use **Save PNG** for the specific result you want to post.

## Check it

Run these inside `core/`, with `BLOOD_CC` and `BLOOD_WASM_LD` unset:

```sh
blood check
blood test
blood lint
```

## Where things live

<!-- Responsibilities of the Blood modules in core/ and the browser host in web/ -->
| Path | What it holds |
| --- | --- |
| `core/cars.blood` | Every car, its measurements and its source |
| `core/fit.blood` | Seating position, joints, checks and the best-setup search |
| `core/report.blood` | Score and advice |
| `core/rig.blood` | Fits a car body to its measurements and poses the driver |
| `core/glb.blood`, `core/render.blood`, `core/shaders.blood` | Model loading and drawing |
| `core/gizmos.blood`, `core/camera.blood` | Levers, measuring lines, picking and dragging |
| `core/hud.blood` | Page markup |
| `core/poster.blood` | Head-to-head matchups, share image layout and post text |
| `core/app.blood` | State, input, address and frames |
| `core/js.blood` | The browser calls Blood makes |
| `web/host.js` | Starts the WebAssembly and performs those calls. No app logic |

## Measurements

Lengths are in millimetres in the code. Published headroom and legroom follow SAE J1100, which fixes where the hip point sits against the pedals and the roof. The model rebuilds the cabin from those two figures.

Carmakers rarely publish seat travel, seat height or wheel position, so those are estimates. Opel and Toyota publish no comparable headroom or legroom for the Adam and the Avensis T25. Those come from magazine and ADAC tests, scaled by a car measured both ways. The site lists such figures as estimated. Keep that split when you add a car.

To add one, add its numbers to `car_at`, its text to `car_info`, its body and paint to `body_of` and `paint_of`, and raise `CAR_COUNT`.

A score is a way to shortlist cars, not a safety assessment.

## Credits

- Executive Sedan, Luxury SUV, Electric Fastback and Hot Hatchback by [vinish.dev](https://vinish.dev/free-3d-models/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), reshaped to each car's size. They are stand-ins, not models of the real cars.
- Driver by [Grab3D](https://grab3d.com/models/characters/man-in-t-shirt/), CC0, AI-assisted, simplified.
- Studio light by [Poly Haven](https://polyhaven.com/a/brown_photostudio_02), CC0.
- Barlow and Barlow Condensed by Jeremy Tribby, SIL Open Font License.
