import type { InspectionArea, PhoneView } from './device-visual'

export type PhoneCheckStep = {
  id: string
  number: string
  title: string
  eyebrow: string
  prompt: string
  instruction: string
  iphone: string[]
  android: string[]
  area: InspectionArea
  view: PhoneView
  passLabel: string
  concernLabel: string
  unsureLabel: string
}

export const phoneCheckSteps: PhoneCheckStep[] = [
  {
    id: 'screen', number: '01', eyebrow: 'Look closely', title: 'Inspect the screen',
    prompt: 'Look for cracks, black spots, coloured lines, patches that flicker, or parts of the screen that do not respond.',
    instruction: 'Open a plain, bright screen. Slowly move one finger over the whole display and look at the glass from different angles.',
    iphone: ['Open Notes or another simple drawing app and draw from corner to corner. Check that the line follows your finger.'],
    android: ['Open a drawing or notes app and draw from corner to corner. Menu names vary; you only need an app that lets you draw.'],
    area: 'screen', view: 'front', passLabel: 'Looks and responds well', concernLabel: 'I found a problem', unsureLabel: 'I could not check',
  },
  {
    id: 'buttons', number: '02', eyebrow: 'Feel the controls', title: 'Press the buttons',
    prompt: 'Check that each button moves and responds. A button should not feel stuck, loose, or need unusual force.',
    instruction: 'Press each button once or twice while the seller is present. Watch the screen or listen for the expected response.',
    iphone: ['Try the volume buttons, side button and mute or Action button if the model has one.'],
    android: ['Try the volume buttons and power button. Some models have extra keys; what they do depends on the maker.'],
    area: 'buttons', view: 'edge', passLabel: 'Buttons respond normally', concernLabel: 'A button feels wrong', unsureLabel: 'I could not check',
  },
  {
    id: 'camera', number: '03', eyebrow: 'Make a test photo', title: 'Check the cameras',
    prompt: 'Take a photo with the back camera and a selfie. Look for a clear picture and listen for any unusual clicking or shaking.',
    instruction: 'Try each camera option shown in the camera app. Tap to focus on something nearby, then something farther away.',
    iphone: ['Test the front and rear cameras. If the phone has more than one rear lens, try each zoom or lens option.'],
    android: ['Test the front and rear cameras. If there are several lenses, try each lens or zoom option the camera app offers.'],
    area: 'camera', view: 'rear', passLabel: 'Photos look clear', concernLabel: 'A camera has a problem', unsureLabel: 'I could not check',
  },
  {
    id: 'charging', number: '04', eyebrow: 'Connect power', title: 'Try the charging port',
    prompt: 'Use a known-good compatible charger. Check whether charging begins and whether the cable sits securely without being forced.',
    instruction: 'Connect the cable gently. Do not wiggle it hard or push it if it does not fit.',
    iphone: ['Use a cable that matches the phone’s port. The port type depends on the iPhone model.'],
    android: ['Use a compatible cable for this phone. Charging speed and port type differ by model.'],
    area: 'charging', view: 'bottom', passLabel: 'Charging starts and stays connected', concernLabel: 'Charging is unreliable', unsureLabel: 'I could not check',
  },
  {
    id: 'audio', number: '05', eyebrow: 'Listen and record', title: 'Check speakers and microphone',
    prompt: 'Play a sound, make a short voice recording, then play it back. Check that audio is clear at both ends.',
    instruction: 'Keep the volume moderate. Test a call too if there is a SIM and the seller agrees.',
    iphone: ['Try Voice Memos, a speakerphone call and a short video recording.'],
    android: ['Try your phone’s Recorder app, a speakerphone call and a short video recording. App names differ by maker.'],
    area: 'audio', view: 'bottom', passLabel: 'Sound is clear both ways', concernLabel: 'Sound or recording is unclear', unsureLabel: 'I could not check',
  },
  {
    id: 'body', number: '06', eyebrow: 'Check the whole device', title: 'Look over the body',
    prompt: 'Look for dents, deep scratches, loose glass, gaps between parts, or a frame that does not sit straight.',
    instruction: 'Turn the phone over and inspect the frame and back in good light. Do not press on a lifting panel or swollen area.',
    iphone: ['On supported models, Settings → General → About may show Parts & Service History. The available information varies by model and iOS version.'],
    android: ['Ask the seller about repair history. Android does not use one shared parts-history screen across manufacturers.'],
    area: 'body', view: 'rear', passLabel: 'No concern I can see', concernLabel: 'I noticed damage or a gap', unsureLabel: 'I could not check',
  },
  {
    id: 'software', number: '07', eyebrow: 'Try the everyday features', title: 'Check battery, lock and connections',
    prompt: 'Test the features you rely on: battery information, face or fingerprint unlock, Wi‑Fi, mobile signal, Bluetooth and touch.',
    instruction: 'Ask the seller to stay with you while you test. Do not share or enter someone else’s password.',
    iphone: [
      'Battery: Settings → Battery → Battery Health & Charging, where available. Read any service message.',
      'Face ID: Settings → Face ID & Passcode. Try unlocking more than once. Some models use Touch ID instead.',
      'Wi‑Fi, mobile network and Bluetooth: open Settings and test each connection with permission.',
      'Ownership: the seller should erase the phone. Stop setup if it asks for the previous owner’s Apple Account (Activation Lock).',
    ],
    android: [
      'Battery: open Settings → Battery. Menu names and battery-health details vary by maker and model.',
      'Unlock: try face or fingerprint unlock if the model supports it. Ask the owner to guide you through setup.',
      'Wi‑Fi, mobile network and Bluetooth: use Settings or the quick controls and test each connection with permission.',
      'Ownership: ask the seller to remove their Google Account and reset the phone. Stop if setup still requests the previous owner’s account.',
    ],
    area: 'software', view: 'front', passLabel: 'The features I tried worked', concernLabel: 'A feature raised a concern', unsureLabel: 'I could not check them all',
  },
]
