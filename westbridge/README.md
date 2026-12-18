# Westbridge International Airport

Open the game at the repository root, enter the safehouse, use the truck and select Westbridge International Airport. This is a real raid. Loadout loss and extraction rewards apply.

Terminal 2 has an indoor rotunda, three jetbridges, four aircraft interiors, baggage handling, an armory and a customs vault. The night apron includes the shuttle (wave 2), private jet (wave 7) and Runway 09R (wave 13). Aim at the ATC console and press F to enable the runway exit. The generator west of the baggage belts controls terminal lighting. The Night Exchange is south of the compass rose.

The game uses the existing global raid tables. Switching raid maps reloads the document once with a one-use session storage key. Replaying the same map reuses baked floor art and collision data. Static artwork is drawn in local units before translation into the Westbridge world sector. The city builders never run in this sector.

For a browser smoke test with Playwright and Chrome installed, run `node tools/test-westbridge.cjs` from the repository root. It uses a temporary browser profile. The test accelerates waves and extraction timers and checks both directions of map switching.
