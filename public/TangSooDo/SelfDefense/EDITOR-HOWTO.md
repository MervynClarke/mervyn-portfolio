# Ho Sin Sul Pose Editor — How-To

This guide assumes **no animation experience whatsoever**. If you can drag a
slider and scrub a video, you can author a technique. The trick is that you are
not *animating* — you are **tracing** a video you filmed in class, one frozen
pose at a time.

> Everything you make is a **memory aid**, clearly labelled PLACEHOLDER until an
> instructor confirms it. It is not instruction. Verify with San's Martial Arts.

---

## 1. Opening the editor

Add `?edit=1` to the end of the URL:

```
https://merv.work/TangSooDo/SelfDefense?edit=1
```

A **Pose Editor** drawer appears on the right. Without `?edit=1` the drawer (and
all of its code) never loads — students only ever see the clean viewer.

Pick the technique you want to author from the list on the left first. The
editor always works on the currently-selected technique.

---

## 2. The one workflow to remember

You are matching the mannequin to a person on screen, frame by frame:

1. **Film the technique** on a phone. Hold the phone still. A slow, clean rep
   from the side is worth ten fast ones.
2. **Drop the video** onto the 3D viewport. It appears *behind* the mannequins.
3. Set **Opacity ≈ 40%** (Reference Overlay section) so you can see both the
   video and the mannequin.
4. **Scrub the video** to the very first pose (the starting position).
5. **Pose the defender** — drag joint sliders until the blue mannequin matches
   the person in the video.
6. Set the **grips** (see §5) if someone is grabbing someone.
7. Click **+ Add Keyframe**. This copies the current pose as a new step.
8. **Step the video forward** a little (use the frame buttons).
9. **Nudge** only the joints that changed.
10. **+ Add Keyframe** again. Repeat.
11. When done, **Copy JSON** or **Download techniques.json** (see §9).

That's it. Add, nudge, add, nudge. **Aim for 4–6 keyframes** for a whole
technique — not 40.

---

## 3. Selecting a figure and a joint

- **Defender / Attacker** toggle at the top. You almost always pose the
  **Defender**. (Solo techniques have no attacker.)
- Pick a joint two ways:
  - **Click the limb directly** in the 3D view, or
  - Choose it from the **Joint** dropdown (grouped: Torso & Head, Left Arm,
    Right Arm, Left Leg, Right Leg, plus *Root (whole body)*).
- The selected limb tints slightly so you know what you're moving.

### The sliders

Each joint shows **only the movements a real joint can make**, with plain
labels and hard limits — you cannot bend an elbow backwards or twist a knee.
Elbows and knees have a single **Bend** slider on purpose.

Every slider has a number box; type an exact value if you prefer.

**Root (whole body)** lets you slide the whole figure across the floor
(Slide X / Slide Z), turn it (Turn Y), and lower it (Crouch) — used for rolls
and falls.

---

## 4. Why you pose the defender and let the attacker's arms follow

When an attacker grabs the defender (a choke, a lapel grab), the attacker's
gripping **hand is welded to a point on the defender** — the throat, a lapel,
a wrist. The editor solves the attacker's arm automatically (this is "IK") so
the hand stays glued there as the defender moves.

That means: **you move the defender, and the attacker's arm drags along for
free and correctly.** You never hand-pose a gripping arm — its sliders are
greyed out with the note *"Driven by grip — pose the other figure instead."*

This is the whole reason authoring is fast: you only pose one figure.

---

## 5. Grips (who is holding whom)

In the **Grips** section each row reads like a sentence:

```
[Attacker ▾] [Right Hand ▾] grips [Defender ▾] [Throat ▾]  KF [0] to KF [2]
```

- **KF from / to** is the keyframe window the grip is active. `0 to 2` means
  "gripping from the first keyframe through the third, then let go."
- **Elbow hint** nudges which way the elbow points if the auto-solution looks
  awkward.
- Turn on **Anchors** (bottom-right of the viewport) to see the grab points and
  a red dot where the hand is welded.

**A grip does not end itself.** If you forget to set the *to* keyframe, the
hand stays glued for the whole technique. Setting `to` one keyframe before the
end lets the arm **release and blend** back to a natural position.

---

## 6. Attacker placement

The **Attacker Placement** section sets where the attacker starts relative to
the defender: **Distance**, **Angle around**, and **Facing**. Preset buttons —
**Front / Behind / Left / Right / Mount** — cover the common cases. For a front
choke, *Front* (distance ≈ 0.5, facing 180°) is right.

---

## 7. Pose presets & Mirror

- **Pose Presets**: one click drops in Rest, Natural Stance, Fighting Stance,
  Hands-Up Guard, Choke Grip, or Bear Hug. Great starting points. **Save Pose**
  stores the current figure's pose (kept in your browser) for reuse.
- **Mirror Pose** swaps left/right on the selected figure — pose one side, then
  mirror for the other side's version of a technique.

---

## 8. Reference overlay controls

- Drop a **video or image**; it renders behind the 3D scene. Nothing is ever
  uploaded — it stays on your device.
- **Opacity** slider (0–100%).
- **Flip horizontally** — phone videos are often mirrored; one click fixes it.
- For video: **▶/⏸**, a **scrub bar**, and **frame ⏪ / ⏩** step buttons, all
  **independent of the animation transport** at the bottom. Scrub the reference
  freely without disturbing your keyframes.

---

## 9. Undo, saving, and exporting

- **Undo / Redo** buttons, or **Ctrl+Z** / **Ctrl+Shift+Z** (50+ steps). Your
  work also autosaves in the browser as you go.
- **Copy JSON** — copies just this technique to the clipboard.
- **Download techniques.json** — saves the whole file (all techniques, your
  edits merged in). This is the file that lives at `data/techniques.json`.
- **Load JSON…** — load a whole file or a single technique back in.

To make your edits permanent on the site, replace `data/techniques.json` with
your downloaded copy (and re-run the data build so the offline mirror updates —
see the note at the bottom).

---

## 10. Worked example — Front Choke Static (start to finish)

Goal: attacker has both hands on the defender's throat; the defender drives up
and clears the grip. Target **4 keyframes**.

**Setup**
1. Open `…/SelfDefense?edit=1`, select **Front Choke Static** in the list.
2. Attacker Placement → click **Front**. The attacker faces the defender at
   arm's length.
3. Grips: you should already see two rows —
   `Attacker Right Hand grips Defender Throat, KF 0 to 2` and the same for the
   **Left Hand**. If not, click **+ Add Grip** twice and set them.
4. Turn on **Anchors** to see the red weld dots at the throat.
5. Drop your phone video in, Opacity ~40%, scrub to the choke's first frame.

**Keyframe 1 — the choke is on (≈ frame 0)**
- Figure = **Defender**. Apply the **Fighting Stance** preset, then relax the
  arms down (this is the "before" pose). Rough numbers: `hips Bend ≈ 3`,
  `thigh Forward-back ≈ 8`, `shin Bend ≈ 10`.
- Notice the attacker's arm sliders are greyed out — good, the grip owns them.
  Confirm both red dots sit on the throat.
- Set **Duration 0.6**, **Step**: "Attacker has both hands on the throat."

**Keyframe 2 — defender drives the arms up (≈ 0.5s later)**
- Scrub the video forward to where the hands shoot up.
- Defender: raise both arms overhead between the attacker's arms —
  `upperArm Forward-back ≈ 150` on both, `forearm Bend ≈ 40`. A slight chin
  tuck: `neck Nod ≈ -5`.
- Click **+ Add Keyframe** (it copied KF1; now nudge as above). Duration 0.55.
  Step: "Drive both arms up between the attacker's."

**Keyframe 3 — twist and clear (grip still on)**
- Video forward to the pivot.
- Defender: `hips Twist ≈ 25`, `chest Twist ≈ 20`, step the rear foot —
  `thigh Forward-back` on one leg up to ≈ 20. Use **Root → Turn (Y) ≈ 30** and
  a small **Slide** back. Keep it modest so the throat stays within the
  attacker's reach (watch the red dots stay stuck).
- **+ Add Keyframe**, Duration 0.55, Step: "Twist and clear the arms."

**Keyframe 4 — release into a guard**
- This is the frame **after** the grip window (`to = 2`), so the attacker's
  arms now release and blend back down on their own.
- Defender: bring the arms into a guard — `upperArm Forward-back ≈ 40`,
  `forearm Bend ≈ 95`. **Root → Slide** a bit further back.
- **+ Add Keyframe**, Duration 0.5, Step: "Grip released; settle into a guard."

**Check it**
- Press play at the bottom. The attacker's hands should stay stuck to the
  throat through KF3, then release smoothly (no popping) into KF4.
- Toggle **Mirror** to confirm the left/right version reads correctly.

**Save**
- Set **status** (top of the drawer) to `authored`. Click **Download
  techniques.json**.

---

## 11. Common mistakes

- **Too many keyframes.** 4–6 for a whole technique. More just makes it mushy
  and hard to edit. Big changes read better than many tiny ones.
- **Forgetting to end a grip.** If an arm stays glued when it shouldn't,
  check the grip's *to* keyframe. Release one keyframe before the end so the
  arm can blend out.
- **Duration too short.** Under ~0.3s looks like a snap. 0.4–0.7s per step
  reads as deliberate motion.
- **Moving the defender out of reach while gripped.** If the red weld dot
  drifts off the throat, you stepped too far during the grip window — do the
  big step-back *after* the grip releases.
- **Posing a greyed-out arm.** You can't — that arm is grip-driven. Pose the
  other figure instead.

---

## 12. Promoting a technique: placeholder → authored → reviewed

The **status** dropdown at the top of the editor drives the warning banner:

- `placeholder` — engine test / rough guess. Shows the ⚠ banner. (Default.)
- `authored` — you traced it from real class video and it looks right. Still
  shows the banner until an instructor signs off.
- `reviewed` — an instructor at San's Martial Arts has confirmed it. **Only
  this removes the warning banner.**

Never set `reviewed` yourself unless an instructor has actually verified the
motion against how San's Martial Arts performs it.

---

### Note on the offline data mirror

The viewer loads data from `data/techniques.js` (an auto-generated copy of
`data/techniques.json`) so the tool works from `file://` without a server.
After you replace `techniques.json`, regenerate the mirror so the viewer picks
up your changes. Both files ship together; keep them in sync.
