export type PhoneCheckStep = {
  id: string
  title: string
  eyebrow: string
  prompt: string
  how: string[]
  passLabel: string
  failLabel: string
  unsureLabel: string
}

export const phoneCheckSteps: PhoneCheckStep[] = [
  { id: 'face-id', eyebrow: '01 · Front sensors', title: 'Does Face ID work?', prompt: 'Ask the seller to unlock the phone with Face ID more than once, then try setting it up if they can.', how: ['Open Settings → Face ID & Passcode.', 'Unlock the phone several times and check that it recognises the owner consistently.', 'If Face ID is unavailable or will not set up, treat that as a serious question.'], passLabel: 'Works consistently', failLabel: 'Does not work', unsureLabel: 'Could not test' },
  { id: 'battery', eyebrow: '02 · Power', title: 'What is the battery health?', prompt: 'Check the number, not just what the seller says. Battery health is one part of the decision, not the whole decision.', how: ['Open Settings → Battery → Battery Health & Charging.', 'Note Maximum Capacity and any service warning.', 'Ask whether the battery or other parts have been changed.'], passLabel: '80%+ and no warning', failLabel: 'Below 80% or warning', unsureLabel: 'Could not check' },
  { id: 'display', eyebrow: '03 · Screen', title: 'Does the display respond properly?', prompt: 'Look for touch problems, discolouration, lines or dark patches. True Tone is a useful extra check when the model supports it.', how: ['Open a plain white screen and look for uneven colour, lines or dark areas.', 'Touch across the whole display, including all corners and edges.', 'Open Settings → Display & Brightness and check True Tone if it is available.'], passLabel: 'Looks and responds well', failLabel: 'Display concern', unsureLabel: 'Could not test' },
  { id: 'parts', eyebrow: '04 · Repair history', title: 'Can you see Parts & Service History?', prompt: 'A replaced part is not automatically bad, but you should know what was replaced and whether the phone recognises it.', how: ['Open Settings → General → About.', 'Look for Parts & Service History on supported iPhones.', 'Ask for the reason, date, and quality of any replacement part.'], passLabel: 'History is clear', failLabel: 'Unclear or concerning', unsureLabel: 'Not available' },
  { id: 'account', eyebrow: '05 · Ownership', title: 'Is the Apple Account signed out?', prompt: 'Do not pay while the previous owner’s account is still connected. Activation Lock can stop you using the phone.', how: ['The seller should erase the phone in front of you.', 'At setup, it should show the Hello screen and accept your own Apple Account.', 'Never accept “I will remove it later” as a safe handover.'], passLabel: 'Erased and ready', failLabel: 'Still linked', unsureLabel: 'Could not confirm' },
  { id: 'call', eyebrow: '06 · Everyday use', title: 'Can it make a test call?', prompt: 'A quick call checks more than the phone app: microphone, earpiece, speaker, signal and sometimes proximity behaviour.', how: ['Put in a SIM or use the seller’s SIM with permission.', 'Make a call, speak, listen, and turn speakerphone on and off.', 'Also test Wi-Fi, charging, camera and buttons if you have time.'], passLabel: 'Call works clearly', failLabel: 'Call or sound problem', unsureLabel: 'Could not test' }
]
