import {
  farSide,
  gust,
  kick,
  midiToFrequency as note,
  noise,
  organ,
  playBell,
  playNow,
  tone,
} from '#engine/audio'
import { playNitroJingle } from './nitroJingle'

function beeps(start: number, pitches: readonly number[], gap: number, volume = 0.035): void {
  pitches.forEach((pitch, i) =>
    tone(0.25, note(pitch), note(pitch), start + i * gap, gap * 0.7, volume),
  )
}

export const sounds = {
  jump: () => playNow((t) => noise(t, 0.06, 0.018)),

  doubleJump: () =>
    playNow((t) => {
      noise(t, 0.14, 0.045)
      noise(t + 0.04, 0.08, 0.025, true)
    }),

  headStomp: () =>
    playNow((t) => {
      kick(t, undefined, 0.45)
      noise(t, 0.08, 0.16, true)
      tone('triangle', 130, 60, t, 0.12, 0.08)
    }),

  land: () =>
    playNow((t) => {
      kick(t, undefined, 0.22)
      noise(t, 0.05, 0.08, true)
      noise(t + 0.02, 0.04, 0.025)
    }),

  agentLand: () =>
    playNow((t) => {
      kick(t, undefined, 0.18)

      const detunes = [0.99, 1.02]

      for (const detune of detunes) {
        tone(0.125, 620 * detune, 520 * detune, t, 0.09, 0.012)
      }

      noise(t, 0.04, 0.05, false)
    }),

  rung: () =>
    playNow((t) => {
      tone('triangle', 520, 440, t, 0.04, 0.025)
      noise(t, 0.02, 0.04, true)
    }),

  swing: (combo: number) =>
    playNow((t) => {
      const length = combo === 2 ? 0.09 : 0.05

      return noise(t, length, 0.12, true)
    }),

  hit: () =>
    playNow((t) => {
      noise(t, 0.03, 0.3)
      tone(0.5, 1400, 700, t, 0.05, 0.06)
      kick(t, undefined, 0.3)
    }),

  agentDown: () =>
    playNow((t) => {
      tone(0.25, note(79), note(43), t, 0.45, 0.06, undefined, { slide: 0.45 })
      beeps(t, [84, 79, 72], 0.05, 0.03)
      noise(t, 0.05, 0.15)
      noise(t, 0.14, 0.22, true)
      kick(t, undefined, 0.45)
      kick(t + 0.3, undefined, 0.3)
    }),

  agentBoot: () =>
    playNow((t) => {
      tone(0.5, note(40), note(64), t, 0.55, 0.05, undefined, { slide: 0.55 })
      beeps(t + 0.2, [72, 76, 79, 84], 0.09)
    }),

  agentBeep: () =>
    playNow((t) => {
      tone(0.25, note(52), note(49), t, 0.18, 0.03, undefined, { vibrato: 18, vibratoRate: 24 })
      noise(t, 0.05, 0.04)
    }),

  agentZap: () =>
    playNow((t) => {
      noise(t, 0.12, 0.14)
      tone(0.125, 1200, 160, t, 0.16, 0.05, undefined, { slide: 0.16 })
    }),

  agentPunch: () =>
    playNow((t) => {
      noise(t, 0.08, 0.16, true)
      tone(0.5, 180, 70, t + 0.04, 0.1, 0.07, undefined, { slide: 0.1 })
      kick(t + 0.04, undefined, 0.25)
    }),

  agentPing: () =>
    playNow((t) => {
      tone(0.25, note(45), note(57), t, 0.25, 0.03, undefined, {
        slide: 0.22,
        vibrato: 12,
        vibratoRate: 20,
      })

      noise(t, 0.08, 0.04)
    }),

  agentOffline: () =>
    playNow((t) => {
      tone(0.25, note(57), note(38), t, 0.4, 0.03, undefined, {
        slide: 0.35,
        vibrato: 16,
        vibratoRate: 14,
      })

      noise(t + 0.3, 0.12, 0.05)
    }),

  scan: () =>
    playNow((t) => {
      tone(0.25, note(60), note(84), t, 1.5, 0.02, undefined, {
        slide: 1.5,
        vibrato: 10,
        vibratoRate: 18,
      })

      beeps(t, [84, 84, 86, 86, 88, 88, 91], 0.2, 0.02)
    }),

  rustle: () =>
    playNow((t) => {
      for (let i = 0; i < 4; i++) {
        noise(t + i * 0.09, 0.05, 0.03 + (i % 2) * 0.02)
      }
    }),

  aiDetected: () =>
    playNow((t) => {
      beeps(t, [88, 79, 88, 79], 0.12, 0.04)
      noise(t + 0.48, 0.18, 0.1)
    }),

  typeKey: () =>
    playNow((t) => {
      const pitch = 79 + Math.floor(Math.random() * 3)

      tone(0.125, note(pitch), note(79), t, 0.02, 0.025)
    }),

  prThrow: () =>
    playNow((t) => {
      noise(t, 0.1, 0.08)
      tone(0.25, note(67), note(74), t, 0.06, 0.025, undefined, { slide: 0.06 })
    }),

  prTear: () =>
    playNow((t) => {
      noise(t, 0.09, 0.14)
      noise(t + 0.06, 0.05, 0.08)
      tone(0.5, note(52), note(47), t, 0.14, 0.04, undefined, { slide: 0.14 })
    }),

  agentSwarm: () =>
    playNow((t) => {
      for (let i = 0; i < 3; i++) {
        beeps(t + i * 0.2, [76 + i * 2, 81 + i * 2, 76 + i * 2], 0.05, 0.03)
      }
    }),

  lavaBurn: () =>
    playNow((t) => {
      noise(t, 0.6, 0.22, false)
      noise(t, 0.3, 0.2, true)
      tone(0.5, 260, 90, t, 0.3, 0.06, undefined, { slide: 0.3 })
    }),

  anvil: (volume: number) =>
    playNow((t) => {
      const detunes = [0.995, 1.006]

      for (const detune of detunes) {
        tone(0.125, note(93) * detune, note(93) * detune, t, 0.35, 0.02 * volume, undefined, {
          hold: 0.02,
        })
      }

      tone(0.25, note(81), note(81), t, 0.12, 0.015 * volume)
      noise(t, 0.02, 0.06 * volume, false)
    }),

  eruption: () =>
    playNow((t) => {
      kick(t, undefined, 0.38)
      kick(t + 0.12, undefined, 0.26)
      noise(t, 3.2, 0.09, true)

      tone('triangle', 70, 28, t, 3.4, 0.075, undefined, {
        slide: 3,
        hold: 0.8,
        vibrato: 4,
        vibratoRate: 14,
      })

      for (let i = 0; i < 5; i++) {
        kick(t + 0.5 + i * 0.45 + Math.random() * 0.1, undefined, 0.14 - i * 0.02)
      }
    }),

  plugTug: () =>
    playNow((t) => {
      kick(t, undefined, 0.3)
      tone(0.5, 140, 90, t, 0.18, 0.05, undefined, { slide: 0.18, vibrato: 12, vibratoRate: 30 })
      noise(t, 0.05, 0.1, false)
    }),

  slabLand: () =>
    playNow((t) => {
      tone('triangle', 120, 70, t, 0.14, 0.1)
      noise(t, 0.06, 0.08, true)
    }),

  hatch: () =>
    playNow((t) => {
      tone(0.25, 180, 260, t, 0.35, 0.03, undefined, { slide: 0.3, vibrato: 14, vibratoRate: 22 })
      kick(t + 0.32, undefined, 0.6)
      noise(t + 0.32, 0.12, 0.2, false)
      tone('triangle', 110, 60, t + 0.32, 0.25, 0.1)
    }),

  hurt: () =>
    playNow((t) => {
      tone(0.5, 330, 110, t, 0.22, 0.1)
      noise(t, 0.08, 0.15, true)
    }),

  death: () =>
    playNow((t) => {
      const pitches = [71, 70, 69]

      pitches.forEach((pitch, i) => {
        const last = i === 2

        const endPitch = last ? pitch - 5 : pitch
        const length = last ? 0.9 : 0.3

        tone(0.5, note(pitch), note(endPitch), t + i * 0.32, length, 0.09, undefined, {
          vibrato: last ? 8 : 0,
          vibratoRate: 6,
          slide: 0.9,
        })
      })
    }),

  dash: () => playNow((t) => noise(t, 0.15, 0.1, true)),

  heal: () =>
    playNow((t) => {
      noise(t, 0.4, 0.03)
      organ(t, [60, 64, 67], 0.7, undefined, 0.04)
    }),

  uncork: () =>
    playNow((t) => {
      noise(t, 0.015, 0.12)
      tone('triangle', 380, 1500, t, 0.05, 0.14, undefined, { slide: 0.04 })
      tone(0.5, 1100, 700, t + 0.04, 0.05, 0.03, undefined, { slide: 0.05 })
    }),

  gulp: () =>
    playNow((t) => {
      tone('triangle', 260, 140, t, 0.09, 0.1, undefined, { slide: 0.08 })
      tone(0.25, 520, 300, t, 0.05, 0.02, undefined, { slide: 0.05 })
    }),

  slam: () =>
    playNow((t) => {
      kick(t, undefined, 0.7)
      noise(t, 0.35, 0.25, true)
    }),

  quake: () =>
    playNow((t) => {
      kick(t, undefined, 0.9)
      tone('triangle', note(33), note(24), t, 1.1, 0.2, undefined, { slide: 1, hold: 0.3 })
      noise(t, 0.5, 0.3, true)
      noise(t + 0.05, 1.4, 0.08, true)
    }),

  bossArrives: () =>
    playNow((t) => {
      const offsets = [0, 0.9]

      offsets.forEach((offset) => {
        kick(t + offset, undefined, 0.8)
        organ(t + offset, [28, 35, 40], 0.8, undefined, 0.05)
      })

      tone(0.25, note(52), note(76), t + 1.8, 0.8, 0.035, undefined, {
        slide: 0.8,
        vibrato: 12,
        vibratoRate: 9,
      })
    }),

  bossRoar: () =>
    playNow((t) => {
      beeps(t, [79, 74, 79], 0.06)
      tone('triangle', note(40), note(33), t, 0.4, 0.12, undefined, { slide: 0.35, hold: 0.6 })
      noise(t, 0.3, 0.06)
    }),

  swordPop: () =>
    playNow((t) => {
      tone(0.25, note(52), note(88), t, 0.4, 0.06, undefined, { slide: 0.35 })

      const pitches = [76, 80, 83, 88]

      pitches.forEach((pitch, i) =>
        tone(0.125, note(pitch), note(pitch), t + 0.05 + i * 0.07, 0.1, 0.04),
      )

      noise(t, 0.25, 0.12)
    }),

  swordPlant: () =>
    playNow((t) => {
      kick(t, undefined, 0.8)

      noise(t, 0.18, 0.25, true)

      const pitches = [88, 95]

      pitches.forEach((pitch) => {
        const detunes = [0.99, 1.01]

        for (const detune of detunes) {
          tone(0.125, note(pitch) * detune, note(pitch) * detune, t, 0.7, 0.025, undefined, {
            hold: 0.05,
          })
        }
      })
    }),

  swordDraw: () =>
    playNow((t) => {
      tone(0.125, 1800, 3800, t, 0.3, 0.05, undefined, { slide: 0.25 })
      noise(t, 0.2, 0.12)
    }),

  swordSwing: (combo: number) =>
    playNow((t) => {
      const heavy = combo === 2
      const windup = heavy ? 0.2 : 0.11
      const swing = t + windup

      tone(0.125, 900, 1500, t, windup, 0.015, undefined, { slide: windup })

      const swingLength = heavy ? 0.16 : 0.1
      const swingVolume = heavy ? 0.24 : 0.17

      noise(swing, swingLength, swingVolume)

      const thudPitch = heavy ? 260 : 340
      const thudLength = heavy ? 0.2 : 0.12

      tone('triangle', thudPitch, 70, swing, thudLength, 0.12, undefined, {
        hold: 0.2,
      })
    }),

  swordHit: (heavy: boolean) =>
    playNow((t) => {
      const kickVolume = heavy ? 0.7 : 0.45

      kick(t, undefined, kickVolume)
      noise(t, 0.06, 0.25)

      const detunes = [0.99, 1.01]

      for (const detune of detunes) {
        const ringLength = heavy ? 0.35 : 0.2

        tone(0.125, note(91) * detune, note(86) * detune, t, ringLength, 0.03, undefined, {
          hold: 0.1,
        })
      }
    }),

  swordSlam: () =>
    playNow((t) => {
      kick(t, undefined, 0.9)
      noise(t, 0.4, 0.3, true)

      tone('triangle', 120, 40, t, 0.4, 0.15, undefined, { hold: 0.3 })

      const pitches = [88, 95]

      pitches.forEach((pitch, i) =>
        tone(0.125, note(pitch), note(pitch), t + i * 0.02, 0.5, 0.025, undefined, { hold: 0.05 }),
      )
    }),

  thunder: () =>
    playNow((t) => {
      noise(t, 0.08, 0.3, false)
      kick(t, undefined, 0.8)
      noise(t + 0.05, 0.9, 0.22, true)
      tone('triangle', 90, 32, t, 0.8, 0.16, undefined, { slide: 0.7, hold: 0.3 })
    }),

  heroBeam: () =>
    playNow((t) => {
      tone(0.25, note(45), note(69), t, 1, 0.045, undefined, {
        slide: 1,
        vibrato: 16,
        vibratoRate: 26,
      })

      noise(t, 1, 0.07, false)
    }),

  battleRoar: () =>
    playNow((t) => {
      const detunes = [0.97, 1.03]

      for (const detune of detunes) {
        tone(0.5, 150 * detune, 62 * detune, t, 0.9, 0.09, undefined, {
          slide: 0.85,
          hold: 0.5,
          vibrato: 18,
          vibratoRate: 32,
        })
      }

      noise(t, 0.8, 0.16, true)
    }),

  battleGrowl: () =>
    playNow((t) => {
      const detunes = [0.98, 1.03]

      for (const detune of detunes) {
        tone(0.5, 78 * detune, 52 * detune, t, 0.7, 0.06, undefined, {
          slide: 0.7,
          vibrato: 12,
          vibratoRate: 24,
        })
      }

      noise(t, 0.6, 0.05, true)
    }),

  battlePounce: () =>
    playNow((t) => {
      noise(t, 0.16, 0.12, true)
      tone(0.5, 130, 70, t, 0.25, 0.05, undefined, { slide: 0.25, vibrato: 14, vibratoRate: 30 })
    }),

  battleLand: () =>
    playNow((t) => {
      kick(t, undefined, 0.35)
      noise(t, 0.08, 0.1, true)
    }),

  confirm: () => playNow((t) => beeps(t, [72, 79, 84], 0.05, 0.04)),

  menuMove: () =>
    playNow((t) => {
      const pitch = note(76)

      tone(0.25, pitch, pitch, t, 0.045, 0.035)
    }),

  recover: () =>
    playNow((t) => {
      kick(t, undefined, 0.7)
      noise(t, 0.9, 0.08, true)
      tone('triangle', note(28), note(40), t, 1.8, 0.2, undefined, { slide: 0.9, hold: 1.2 })

      organ(t + 0.05, [52, 59, 64, 67, 71], 1.9, undefined, 0.05)

      const pitches = [64, 67, 71, 76, 79, 83, 88]

      pitches.forEach((pitch, i) =>
        tone(0.5, note(pitch - 1), note(pitch), t + 0.12 + i * 0.11, 0.3, 0.045, undefined, {
          slide: 0.03,
          vibrato: note(pitch) * 0.02,
          vibratoRate: 7,
        }),
      )

      kick(t + 1, undefined, 0.8)
      playBell(t + 1, [40], undefined, 0.09)
      organ(t + 1, [64, 71, 76, 79, 83], 1.4, undefined, 0.055)
    }),

  nitro: playNitroJingle,

  shutter: () =>
    playNow((t) => {
      noise(t, 0.3, 0.3, true)
      kick(t + 0.25, undefined, 0.6)
    }),

  tombRumble: () =>
    playNow((t) => {
      noise(t, 1.4, 0.1, true)
      tone('triangle', 55, 40, t, 1.4, 0.16, undefined, { hold: 0.8, vibrato: 6, vibratoRate: 18 })
    }),

  tombCrack: () =>
    playNow((t) => {
      noise(t, 0.06, 0.2, false)
      tone(0.5, 900, 300, t, 0.05, 0.04, undefined, { hold: 0.1 })
    }),

  tombShatter: () =>
    playNow((t) => {
      noise(t, 0.5, 0.3, true)

      kick(t, undefined, 0.8)

      const delays = [0.05, 0.12, 0.2, 0.31]

      delays.forEach((delay, i) => noise(t + delay, 0.04, 0.12 - i * 0.02, false))
    }),

  doorSlam: () =>
    playNow((t) => {
      kick(t, undefined, 0.9)
      noise(t, 0.25, 0.28, true)
      noise(t + 0.02, 0.05, 0.15, false)
      tone('triangle', 90, 50, t, 0.3, 0.12)
    }),

  unplug: () =>
    playNow((t) => {
      noise(t, 0.08, 0.3, false)
      kick(t, undefined, 0.7)
      tone(0.5, 1800, 400, t, 0.08, 0.05)
      tone('triangle', 220, 30, t + 0.1, 2.6, 0.12, undefined, { slide: 2.6, hold: 0.4 })
      tone(0.25, note(57), note(33), t + 0.1, 2.2, 0.03, undefined, { slide: 2.2 })
    }),

  terminalHit: () =>
    playNow((t) => {
      kick(t, undefined, 0.3)
      noise(t, 0.05, 0.08, true)

      for (let i = 1; i < 4; i++) {
        noise(t + 0.04 + i * 0.06 + Math.random() * 0.02, 0.012, 0.03, false)
      }
    }),

  terminalOn: () =>
    playNow((t) => {
      noise(t, 0.05, 0.06, true)
      tone('triangle', 60, 120, t, 0.25, 0.08, undefined, { slide: 0.2 })
      organ(t + 0.05, [52, 59, 64], 0.9, undefined, 0.035)
    }),

  glassHit: () =>
    playNow((t) => {
      noise(t, 0.03, 0.16)

      const pitches = [1650, 2480]

      pitches.forEach((pitch, i) =>
        tone('triangle', pitch, pitch * 0.96, t + i * 0.012, 0.28, 0.07, undefined, { hold: 0.05 }),
      )

      for (let i = 1; i < 4; i++) {
        noise(t + 0.05 + i * 0.035, 0.012, 0.06)
      }
    }),

  boxHit: () =>
    playNow((t) => {
      kick(t, undefined, 0.25)
      noise(t, 0.06, 0.12, true)
    }),

  boxNudge: (volume: number) =>
    playNow((t) => {
      if (volume <= 0) {
        return
      }

      tone('triangle', 150, 90, t, 0.05, 0.05 * volume)
      noise(t, 0.04, 0.05 * volume, true)
    }),

  paperHit: () =>
    playNow((t) => {
      noise(t, 0.05, 0.14, true)
      noise(t + 0.015, 0.05, 0.06)
      kick(t, undefined, 0.28)
    }),

  paperSpit: () =>
    playNow((t) => {
      gust(t, 0.18, 380, 1900, 0.16)
      noise(t, 0.05, 0.08)
      tone(0.25, 170, 90, t, 0.12, 0.03, undefined, { slide: 0.1 })
    }),

  hookSpring: () =>
    playNow((t) => {
      noise(t, 0.05, 0.16)
      gust(t + 0.02, 0.2, 420, 2200, 0.2)

      tone('triangle', 180, 640, t + 0.04, 0.4, 0.07, undefined, {
        slide: 0.12,
        vibrato: 60,
        vibratoRate: 22,
      })

      kick(t + 0.11, undefined, 0.45)
    }),

  pileCreak: () =>
    playNow((t) => {
      for (let i = 0; i < 9; i++) {
        tone('triangle', 120 + (i % 3) * 26 + i * 6, 104 + i * 6, t + i * 0.08, 0.07, 0.05)
      }

      for (let i = 0; i < 6; i++) {
        noise(t + 0.1 + i * 0.13, 0.03, 0.03 + i * 0.01, true)
      }
    }),

  pileCrash: () =>
    playNow((t) => {
      for (let i = 0; i < 9; i++) {
        noise(t + 0.04 + i * 0.07, 0.05, 0.13 - i * 0.012, i % 3 > 0)
      }

      tone(0.125, 900, 340, t + 0.1, 0.16, 0.03, undefined, { slide: 0.14 })
    }),

  bundleWake: () =>
    playNow((t) => {
      for (let i = 0; i < 14; i++) {
        noise(t + i * 0.1 - (i * i) / 500, 0.05, 0.03 + i * 0.007, i % 3 > 0)
      }

      gust(t, 1.4, 200, 1200, 0.1, undefined, 1.2, 0.8)
      tone('triangle', 48, 96, t, 1.4, 0.1, undefined, { slide: 1.3, vibrato: 7, vibratoRate: 15 })
    }),

  bundleFalls: () =>
    playNow((t) => {
      tone('triangle', 170, 44, t, 0.9, 0.1, undefined, {
        slide: 0.8,
        vibrato: 12,
        vibratoRate: 13,
      })

      for (let i = 0; i < 16; i++) {
        noise(t + 0.45 + i * 0.05, 0.05, 0.13 - i * 0.007, i % 3 > 0)
      }

      kick(t + 0.85, undefined, 0.7)
      kick(t + 1.02, undefined, 0.4)

      for (let i = 0; i < 4; i++) {
        tone('triangle', 1500 - i * 130, 1300 - i * 120, t + 0.9 + i * 0.1, 0.1, 0.03)
      }
    }),

  hatchFlap: (volume: number) =>
    playNow((t) => {
      noise(t, 0.05, 0.05 * volume, true)
      tone('triangle', 210, 130, t, 0.09, 0.12 * volume)
      noise(t + 0.13, 0.03, 0.03 * volume, true)
    }),

  packagePeel: (volume: number) =>
    playNow((t) => {
      for (let i = 0; i < 4; i++) {
        noise(t + i * 0.035, 0.04, (0.07 - i * 0.012) * volume)
      }
    }),

  packageVanish: () =>
    playNow((t) => {
      noise(t, 0.05, 0.12)
      gust(t, 0.5, 2600, 300, 0.12, undefined, 3, 0.05)
      tone('triangle', 420, 80, t, 0.3, 0.07)
    }),

  airBlast: (volume: number) =>
    playNow((t) => {
      noise(t, 0.05, 0.05 * volume, true)
      gust(t, 0.9, 1800, 260, 0.08 * volume, undefined, 2, 0.05)
      gust(t + 0.95, 0.5, 300, 900, 0.03 * volume, undefined, 2, 0.15)
    }),

  tubeSuck: (volume: number) =>
    playNow((t) => {
      gust(t, 0.55, 500, 2400, 0.1 * volume, undefined, 3, 0.08)
      tone('triangle', 300, 900, t + 0.05, 0.4, 0.05 * volume)
    }),

  vortexSwallow: (volume: number) =>
    playNow((t) => {
      gust(t, 1.1, 1500, 160, 0.2 * volume, undefined, 1.6, 0.25)
      gust(t + 0.1, 1.4, 2600, 500, 0.08 * volume, undefined, 7, 0.3)
    }),

  ventHit: () =>
    playNow((t) => {
      tone(0.125, 900, 520, t, 0.08, 0.04, undefined, { slide: 0.08 })
      noise(t, 0.04, 0.08, true)
    }),

  ventBreak: () =>
    playNow((t) => {
      tone(0.125, 1100, 300, t, 0.18, 0.05, undefined, { slide: 0.18 })
      noise(t, 0.12, 0.12, true)

      for (let i = 1; i < 5; i++) {
        noise(t + 0.1 + i * 0.07, 0.02, 0.05, false)
      }
    }),

  clawSnap: () =>
    playNow((t) => {
      const knockTimes = [0, 0.12]

      for (const at of knockTimes) {
        noise(t + at, 0.03, 0.13)
        tone('triangle', 420, 190, t + at, 0.05, 0.09, undefined, { slide: 0.04 })
      }
    }),

  clawRaise: () =>
    playNow((t) => {
      for (let i = 0; i < 5; i++) {
        noise(t + i * 0.07, 0.02, 0.05 + i * 0.012, true)
      }

      tone('triangle', 70, 130, t, 0.4, 0.09, undefined, {
        slide: 0.38,
        vibrato: 8,
        vibratoRate: 24,
      })
    }),

  clawSwing: () => playNow((t) => gust(t, 0.16, 500, 2400, 0.2, undefined, 0.8, 0.3)),

  valveCreak: () =>
    playNow((t) => {
      for (let i = 0; i < 7; i++) {
        const startPitch = 190 + i * 14 + Math.random() * 30
        const endPitch = 170 + i * 12

        tone('triangle', startPitch, endPitch, t + i * 0.055, 0.05, 0.06)
      }

      noise(t, 0.05, 0.08, true)
    }),

  wireCrackle: (volume: number) =>
    playNow((t) => {
      const rustleTimes = [0, 0.05, 0.09, 0.38, 0.42]

      for (const at of rustleTimes) {
        noise(t + at, 0.025, 0.07 * volume)
        tone(0.125, 120, 90, t + at, 0.03, 0.02 * volume)
      }
    }),

  waterDrop: (volume: number) =>
    playNow((t) =>
      tone('triangle', 820, 1230, t, 0.06, 0.06 * volume, undefined, { slide: 0.05, hold: 0.1 }),
    ),

  farLadder: () =>
    playNow((t) => {
      for (let i = 0; i < 7; i++) {
        tone('triangle', 240 - i * 14, 170 - i * 8, t + i * 0.1, 0.06, 0.018)
      }

      noise(t, 0.7, 0.02, true)
      kick(t + 0.75, undefined, 0.16)
    }),

  padCover: () =>
    playNow((t) => {
      tone('triangle', 900, 620, t, 0.03, 0.04)
      noise(t, 0.02, 0.04, true)
    }),

  padKey: (digit: number) =>
    playNow((t) => {
      const pitch = note(76 + (digit % 5))

      tone(0.5, pitch, pitch, t, 0.07, 0.025)
    }),

  padWrong: () =>
    playNow((t) => {
      const beepTimes = [0, 0.16]

      for (const at of beepTimes) {
        tone(0.25, 116, 110, t + at, 0.12, 0.05)
      }
    }),

  padRight: () =>
    playNow((t) => {
      beeps(t + 0.05, [76, 83], 0.1, 0.03)
      kick(t + 0.3, undefined, 0.35)
      noise(t + 0.3, 0.06, 0.08, true)
    }),

  shelfGlow: () =>
    playNow((t) => {
      for (const [pitch, detune] of [
        [45, 1],
        [52, 1.003],
        [57, 0.997],
      ] as const) {
        tone(
          'triangle',
          note(pitch) * detune,
          note(pitch) * detune,
          t + 0.2,
          5.6,
          0.03,
          undefined,
          { hold: 4, vibrato: 2, vibratoRate: 3 },
        )
      }

      gust(t, 5.5, 2600, 1800, 0.018, undefined, 0.8, 0.5)
    }),

  cornerQuake: (seconds: number) =>
    playNow((t) => {
      kick(t, undefined, 0.5)

      tone('triangle', 41, 33, t, seconds, 0.12, undefined, {
        attack: 0.6,
        hold: 0.7,
        vibrato: 5,
        vibratoRate: 11,
      })

      gust(t, seconds, 110, 160, 0.3, undefined, 0.7, 0.5)
    }),

  hallGust: () =>
    playNow((t) => {
      const output = farSide(-0.7, 900)

      gust(t, 2.2, 300, 800, 0.14, output, 0.9, 0.3)
    }),

  booksSlide: () =>
    playNow((t) => {
      gust(t, 0.8, 700, 1100, 0.05, undefined, 1.4, 0.4)

      for (let i = 0; i < 5; i++) {
        noise(t + 0.1 + i * 0.13, 0.03, 0.018, true)
      }
    }),

  bookThud: () =>
    playNow((t) => {
      kick(t, undefined, 0.2)
      noise(t, 0.05, 0.08, true)
    }),

  woodTap: (volume: number) =>
    playNow((t) => {
      tone('triangle', 420, 260, t, 0.05, 0.09 * volume)
      noise(t, 0.03, 0.06 * volume, true)
    }),

  frameSlap: () =>
    playNow((t) => {
      kick(t, undefined, 0.22)
      noise(t, 0.05, 0.12, true)
      tone('triangle', 240, 130, t, 0.08, 0.07)
    }),

  chairRoll: () =>
    playNow((t) => {
      tone('triangle', 200, 110, t, 0.06, 0.08)
      noise(t, 0.05, 0.09, true)
      gust(t + 0.04, 0.6, 900, 400, 0.07, undefined, 1.6, 0.3)
    }),

  plushKick: () => playNow((t) => noise(t, 0.05, 0.035, true)),

  fanStart: () =>
    playNow((t) => {
      kick(t, undefined, 0.5)

      tone('triangle', 38, 108, t + 0.1, 2.4, 0.13, undefined, {
        slide: 2.2,
        hold: 1.4,
        vibrato: 4,
        vibratoRate: 9,
      })

      gust(t + 0.2, 2.6, 200, 900, 0.22, undefined, 0.8, 0.6)
    }),

  costumeRustle: () =>
    playNow((t) => {
      for (let i = 0; i < 3; i++) {
        gust(t + i * 0.07, 0.07, 3600 - i * 500, 2000, 0.07 - i * 0.015, undefined, 1.1, 0.25)
      }

      tone('triangle', 120, 90, t + 0.03, 0.05, 0.02)
    }),

  cordPull: () =>
    playNow((t) => {
      noise(t, 0.05, 0.05)
      tone('triangle', 300, 170, t + 0.02, 0.1, 0.05)
      noise(t + 0.13, 0.03, 0.08, true)
    }),

  clothFall: () =>
    playNow((t) => {
      gust(t, 0.75, 500, 1500, 0.15, undefined, 0.9, 0.7)
      gust(t + 0.55, 0.5, 700, 180, 0.2, undefined, 0.8, 0.15)
      kick(t + 0.62, undefined, 0.1)
    }),

  neonTick: (volume: number) =>
    playNow((t) => {
      noise(t, 0.015, 0.03 * volume)
      tone(0.125, 220, 220, t + 0.01, 0.06, 0.012 * volume)
    }),

  catMeow: () =>
    playNow((t) => {
      tone('triangle', note(74), note(83), t, 0.12, 0.04, undefined, { slide: 0.1 })
      tone('triangle', note(83), note(71), t + 0.12, 0.28, 0.04, undefined, { slide: 0.26 })
    }),

  catScratch: () =>
    playNow((t) => {
      for (let i = 0; i < 3; i++) {
        noise(t + i * 0.045, 0.03, 0.09, false)
      }

      tone(0.125, 1800, 900, t, 0.06, 0.02, undefined, { slide: 0.06 })
    }),

  agentMuffled: () =>
    playNow((t) => {
      tone(0.25, note(64), note(57), t, 0.12, 0.025, undefined, { vibrato: 30, vibratoRate: 14 })

      tone(0.25, note(62), note(52), t + 0.15, 0.2, 0.025, undefined, {
        slide: 0.2,
        vibrato: 30,
        vibratoRate: 14,
      })
    }),

  boxesFall: () =>
    playNow((t) => {
      for (let i = 0; i < 5; i++) {
        noise(t + i * 0.06, 0.05, 0.12 - i * 0.015, true)
      }

      kick(t, undefined, 0.25)
    }),

  glassBreak: () =>
    playNow((t) => {
      noise(t, 0.08, 0.2)

      noise(t, 0.7, 0.07, true)

      const pitches = [2100, 2700, 1800, 2400, 1950, 2250]

      pitches.forEach((pitch, i) =>
        tone('triangle', pitch, pitch * 0.9, t + i * 0.06, 0.2, 0.07, undefined, { hold: 0.05 }),
      )

      for (let i = 0; i < 5; i++) {
        noise(t + 0.25 + i * 0.09 + Math.random() * 0.04, 0.02, 0.08)
      }
    }),

  tankBreak: () => {
    sounds.glassBreak()
    sounds.waterBurst()
  },

  packageKnock: () =>
    playNow((t) => {
      kick(t, undefined, 0.12)
      noise(t, 0.04, 0.06, true)
    }),

  packageThrow: () =>
    playNow((t) => {
      kick(t, undefined, 0.35)
      noise(t, 0.07, 0.14, true)
    }),

  shellHit: () =>
    playNow((t) => {
      noise(t, 0.04, 0.1, true)
      tone('triangle', 520, 300, t, 0.07, 0.09, undefined, { slide: 0.05 })
    }),

  crabRev: () =>
    playNow((t) => {
      for (let i = 0; i < 9; i++) {
        noise(t + i * 0.034, 0.02, 0.04 + i * 0.008)
      }

      tone(0.25, 90, 300, t, 0.3, 0.035, undefined, { slide: 0.28 })
    }),

  crabDash: () =>
    playNow((t) => {
      gust(t, 0.4, 600, 3200, 0.3, undefined, 0.8, 0.2)
      tone(0.25, 700, 160, t, 0.22, 0.035, undefined, { slide: 0.2 })
    }),

  crabSnore: () =>
    playNow((t) => {
      const creakTimes = [0.2, 1.3]

      for (const at of creakTimes) {
        tone('triangle', 90, 130, t + at, 0.45, 0.09, undefined, {
          slide: 0.4,
          vibrato: 10,
          vibratoRate: 22,
        })

        tone('triangle', 420, 300, t + at + 0.5, 0.3, 0.03, undefined, { slide: 0.28 })
      }
    }),

  crabShell: () => {
    sounds.clawSnap()

    playNow((t) => {
      kick(t, undefined, 0.6)
      noise(t, 0.3, 0.2)

      for (let i = 0; i < 5; i++) {
        tone(
          'triangle',
          240 + (i % 2) * 90,
          330 + (i % 2) * 60,
          t + 0.2 + i * 0.17,
          0.14,
          0.06,
          undefined,
          { slide: 0.12, vibrato: 18, vibratoRate: 12 },
        )
      }
    })
  },

  crabBurst: () => {
    sounds.quake()
    sounds.waterBurst()
    playNow((t) => noise(t + 0.05, 1.5, 0.2))
  },

  floodWave: (seconds: number) =>
    playNow((t) => {
      gust(t, seconds + 0.8, 260, 1100, 0.3, undefined, 0.7, 0.6)
      noise(t, 0.5, 0.12)
    }),

  shoeLands: () =>
    playNow((t) => {
      noise(t, 0.12, 0.12, true)
      playBell(t + 0.1, [64, 71, 76], undefined, 0.06)
    }),

  waterBurst: () =>
    playNow((t) => {
      noise(t, 0.1, 0.16, true)
      noise(t + 0.05, 0.4, 0.07)
      kick(t, undefined, 0.25)
    }),

  crawl: () =>
    playNow((t) => {
      kick(t, undefined, 0.1)
      noise(t, 0.05, 0.03, true)
      tone('triangle', 150, 118, t, 0.12, 0.02)
    }),

  webTear: () =>
    playNow((t) => {
      noise(t, 0.12, 0.05)
      noise(t + 0.06, 0.16, 0.03)
    }),

  ratSqueak: () =>
    playNow((t) => {
      tone(0.25, 1500, 1050, t, 0.07, 0.016, undefined, {
        slide: 0.07,
        vibrato: 60,
        vibratoRate: 40,
      })

      for (let i = 1; i < 6; i++) {
        noise(t + 0.06 + i * 0.07, 0.015, 0.025, false)
      }
    }),

  canBump: () =>
    playNow((t) => {
      noise(t, 0.05, 0.12, false)
      kick(t, undefined, 0.2)

      const ringPitches = [410, 655, 1010]

      for (const pitch of ringPitches) {
        tone(0.125, pitch, pitch * 0.97, t, 0.3, 0.014)
      }

      noise(t + 0.09, 0.03, 0.05, false)
    }),

  liftDoors: () =>
    playNow((t) => {
      noise(t, 0.42, 0.06, true)
      tone(0.25, 150, 210, t, 0.4, 0.018, undefined, { slide: 0.35 })
      kick(t + 0.42, undefined, 0.3)
    }),

  slidingDoor: () =>
    playNow((t) => {
      noise(t, 0.26, 0.07, true)
      tone(0.25, 220, 330, t, 0.22, 0.018, undefined, { slide: 0.2 })
      kick(t + 0.26, undefined, 0.2)
    }),

  glassDoor: () =>
    playNow((t) => {
      noise(t, 0.22, 0.03, true)
      tone('triangle', 260, 340, t, 0.2, 0.02, undefined, { slide: 0.18 })
    }),

  crow: () =>
    playNow((t) => {
      const honkTimes = [0, 0.16]

      for (const at of honkTimes) {
        tone(0.25, 620, 430, t + at, 0.11, 0.025, undefined, {
          slide: 0.1,
          vibrato: 40,
          vibratoRate: 32,
        })
      }

      for (let i = 0; i < 4; i++) {
        noise(t + 0.1 + i * 0.09, 0.04, 0.03, true)
      }
    }),

  ironDoor: () =>
    playNow((t) => {
      tone(0.25, 130, 200, t, 0.3, 0.025, undefined, { slide: 0.28, vibrato: 12, vibratoRate: 20 })
      kick(t + 0.25, undefined, 0.45)
      noise(t + 0.25, 0.1, 0.12, true)
    }),

  hatchJams: () =>
    playNow((t) => {
      const thumpTimes = [0, 0.18]

      for (const at of thumpTimes) {
        kick(t + at, undefined, 0.4)
        tone('triangle', 150, 95, t + at, 0.16, 0.09)
      }
    }),

  duckSqueak: () =>
    playNow((t) =>
      tone(0.25, 700, 480, t, 0.16, 0.04, undefined, { slide: 0.14, vibrato: 30, vibratoRate: 22 }),
    ),

  relic: () =>
    playNow((t) => {
      kick(t, undefined, 0.35)
      organ(t + 0.05, [52, 59, 64, 68], 1.4, undefined, 0.045)
      playBell(t + 0.2, [52], undefined, 0.05)
    }),

  gloveRise: () =>
    playNow((t) => {
      gust(t, 0.8, 260, 1300, 0.12)
      tone('triangle', 150, 420, t, 0.7, 0.05, undefined, { slide: 0.65 })
    }),

  gloveSwirl: (seconds: number) =>
    playNow((t) => {
      for (let turn = 0; turn < 4; turn++) {
        gust(
          t + seconds * (1 - (1 - turn / 4) ** 0.7),
          0.42 - turn * 0.06,
          420 + turn * 160,
          1000 + turn * 420,
          0.1,
        )
      }

      tone('triangle', 130, 520, t, seconds, 0.035, undefined, {
        slide: seconds,
        vibrato: 8,
        vibratoRate: 7,
      })
    }),

  scraperWake: () =>
    playNow((t) =>
      tone(0.25, 90, 210, t, 0.4, 0.03, undefined, { slide: 0.35, vibrato: 16, vibratoRate: 34 }),
    ),

  scraperDive: () =>
    playNow((t) => {
      tone(0.25, 380, 120, t, 0.35, 0.035, undefined, { slide: 0.35, vibrato: 20, vibratoRate: 40 })
      noise(t, 0.3, 0.07)
    }),

  forceSwing: () =>
    playNow((t) => {
      gust(t, 0.26, 260, 1500, 0.16)
      kick(t + 0.03, undefined, 0.35)
      tone('triangle', 190, 70, t + 0.02, 0.18, 0.06, undefined, { slide: 0.16 })
    }),

  forcePush: () =>
    playNow((t) => {
      kick(t, undefined, 0.75)
      noise(t, 0.05, 0.28)
      noise(t + 0.03, 0.3, 0.16, true)
      tone('triangle', 240, 60, t, 0.28, 0.12, undefined, { slide: 0.26 })
    }),

  meltdownFuse: () =>
    playNow((t) => {
      noise(t, 0.8, 0.07)
      tone(0.5, 110, 330, t, 0.8, 0.03, undefined, { slide: 0.8, vibrato: 14, vibratoRate: 26 })
    }),

  meltdown: () =>
    playNow((t) => {
      kick(t, undefined, 0.8)
      noise(t, 0.45, 0.24, true)
      tone('triangle', 110, 36, t, 0.45, 0.12, undefined, { slide: 0.4, hold: 0.3 })
    }),

  pawTap: (ring: number) =>
    playNow((t) => {
      tone('triangle', ring, ring * 0.72, t, 0.06, 0.05)
      noise(t, 0.02, 0.025, true)
    }),

  headButt: (ring: number) =>
    playNow((t) => {
      kick(t, undefined, 0.4)
      noise(t, 0.09, 0.1, true)
      tone('triangle', ring * 0.8, ring * 0.45, t, 0.16, 0.07)
    }),

  catHop: () => playNow((t) => noise(t, 0.04, 0.05, true)),
  door: () => playNow((t) => organ(t, [64, 68, 71, 76], 1.4, undefined, 0.05)),
}
