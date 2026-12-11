# Capsule Card
I’ve built the Capsule Card and added it to Home Assistant. After a hard refresh it shows up in the card picker as “Capsule Card”, with a preview and a visual editor. I tested it with mock entities in light and dark (the screenshots are attached), but haven’t seen it in your actual HA yet.
What changed from your picture:
Icon moved into the colored tab. The white pill now holds only text, and the text uses most of its width.
Accent line kept, dots removed. A thin line above each card matches its tab color.
The long soft shadow is kept for the 3D look. In dark mode the shadows get deeper and the white edge highlight is toned down.
Your choices on each card:
Side: side: left or side: right.
Color: the five from your picture, which I named sky, blue, teal, petrol and sage, plus navy, green, yellow, orange, red, pink, purple, emerald, apricot, slate and gray. Or any custom color from the color picker or a hex code. The tab’s light-to-dark shading is worked out from the one color you pick.
What’s in the colored tab (tab:):
icon: the default, using the entity’s icon or one you pick.
state: the live value, like “68°” for the thermostat, brightness % for a light, “85%” for a battery, or “Locked”.
picture: the entity’s own image, like your profile photo or album art. You can also give it any image with image:.
text: your own short text, like the numbers in your picture, set with tab_text:.
I’d use icon for switches and locks, state for anything with a number, and picture for people and media players.
Also built in:
Automatic info line, for example “Heating · 68° inside · set to 70°”. You can write your own with {state}, {attr:...} and {last_changed}, the same as on the Folio Card.
Tap toggles things that can be switched; hold opens the details window.
The tab fades when a light or switch is off.

type: custom:capsule-card
entity: climate.my_ecobee
side: right
color: sky
tab: state        # shows "68°" in the colored tab
