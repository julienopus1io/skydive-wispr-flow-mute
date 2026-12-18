# Skydive Wispr Flow mute

## Problem
When Skydive is listening, it can hear Wispr Flow dictation as voice instructions.

## Solution
This Hammerspoon 2 configuration mutes Skydive while Ctrl or fn (the Wispr Flow push-to-talk keys) is held. When both are released, it restores the previous mute state, so Skydive does not respond to the same dictation.

## Setup
Run Hammerspoon 2 with Accessibility permission, use this init.js as ~/.config/Hammerspoon2/init.js, and reload the configuration. Hammerspoon 2 must remain running.

## Limitations
Ctrl and fn are watched globally, so unrelated uses also mute Skydive. Wispr Flow's double-tap hands-free mode is not covered.
