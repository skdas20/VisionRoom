# Kolkata Afterlight

[Explore Kolkata in 3D](https://kolkata-afterlight.vercel.app/) · Created by [Sumit Kumar Das](https://www.linkedin.com/in/sumitkumardas-ai/) · [GitHub](https://github.com/skdas20)

A browser-based interpretation of winter in Kolkata. Explore 14 districts, take a boat along the Hooghly, board the Circular Railway or drive the Maa Flyover. The geography and buildings are stylized.

## Run locally

From the repository root, run `python3 -m http.server 8000 --directory public` and open [localhost:8000](http://localhost:8000) in a WebGL 2 browser. All runtime assets, including Three.js, are served locally. Vercel serves the same `public` directory without a build step.

## Explore

- Drag to look around. Use WASD, arrow keys or the joystick to move. Aim at a highlighted object and click or press E.
- Use the sun button to cycle through dusk, night and sunset. Combine each with rain.
- Press H to hide or restore controls and M to open the city map.
- At Prinsep Ghat, cross the lawn and pass through the memorial. Continue through the rear gate to Platform 1. Turn left and follow the river signs. Wait for the crossing arms to lift before crossing to the promenade. Tap a promenade bench to sit or tap the river to release a floating lamp. On the Maidan, tap the near wicket to bowl a ball, or approach a bench to sit.
- At The 42, tap the hanging bulbs to dim the lights. On the roof terrace, tap the brass telescope to zoom in, drag to pan and tap again to step away.
- Tap a Rajbari gate lantern to switch it on or off. In Kumartuli, turn the clay wheel beside the first workshop on the left. Aboard the train, look up and tap a ceiling fan to control its motor.
- On the bypass, switch on high beams in the rain or use the chase camera to see the car respond to steering and braking.

## Source

The original deployment was recovered in commit `5a7eb6b`. The application starts in `public/app.js`, with world rendering in `public/city.js` and shared atmospheric effects in `public/atmosphere.js`. The bundled Bengali font license is in `public/fonts/OFL.txt`.
