# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.19.5] - 2026-12-14

## [0.19.4] - 2026-12-13

### Updated package READMEs

**Documentation only.** The icon catalog, public API, and runtime behavior are unchanged. If you use v0.19.3, you can follow the updated examples without upgrading.

- The six component READMEs now include framework-specific quick starts, import and prop tables, a VS Code hover preview, and guidance on tree shaking and hot reload.
- The corrected import examples show when to use `HomeFill` from `/w500` and when to use `HomeFillW500` from `/icons/home`.
- The metadata examples show how to load `@material-symbols-svg/metadata/paths/home` and read paths such as `home.rounded.fill.w700`.

[Pull request #88](https://github.com/k-s-h-r/material-symbols-svg/pull/88) · [Full changelog](https://github.com/k-s-h-r/material-symbols-svg/compare/v0.19.3...v0.19.4)

## [0.19.3] - 2026-12-13

### Warnings for removed icons

Astro, React, React Native, Solid, Svelte, and Vue now help you find icons that Material Symbols has removed. Existing imports still work and render an empty SVG for compatibility.

- **In your editor**, removed icons are marked `@deprecated`. The message includes the upstream version that removed the icon when available.
- **In development** (`NODE_ENV=development`), the first render logs a warning. For example, rendering `Backup` and then `BackupFillW700` produces one warning for `Backup`. Each loaded package shares the warning across styles, weights, and fills.

Imports alone and production builds stay silent. If you see a warning, replace the removed icon with one from the current catalog.

[Pull request #87](https://github.com/k-s-h-r/material-symbols-svg/pull/87) · [Full changelog](https://github.com/k-s-h-r/material-symbols-svg/compare/v0.19.2...v0.19.3)

## [0.19.2] - 2026-12-12

### Smaller bundles and downloads

You can keep your existing imports. This release improves tree shaking and reduces package downloads for Astro, React, React Native, Solid, Svelte, and Vue.

- **Application bundles** ([#85](https://github.com/k-s-h-r/material-symbols-svg/pull/85)). Bundlers can now drop unused weights and fills from an icon module. In our esbuild test, importing `Home` and `SearchFillW700` retained just the two requested SVG paths, down from 21. Savings depend on your bundler and imports.
- **Package downloads** ([#86](https://github.com/k-s-h-r/material-symbols-svg/pull/86)). Type declarations now embed SVG previews as compact data URLs. VS Code still shows each weight and fill offline. In full React builds, the two changes together reduced the compressed npm package from 55.64 MB to 40.12 MB (28%) with the same 23,865 files.

The default weight remains 400. No migration or configuration changes are required.

[Full changelog](https://github.com/k-s-h-r/material-symbols-svg/compare/v0.19.0...v0.19.2)

## [0.19.0] - 2026-12-12

<!-- weekly-icon-update:start -->
### Changed
- Sync upstream Material Symbols from `0.49.0` to `0.51.0`.

### Added
- Icons: `ai_glasses`, `ai_glasses_sound`, `beam_high`, `beam_low`, `beam_mid`, `chess_queen_off`, `mail_gear`

### Removed
- Icons: `backup`, `eyeglasses_2`, `eyeglasses_2_sound`

<!-- weekly-icon-update:end -->

## [0.18.0] - 2026-11-16

<!-- weekly-icon-update:start -->
### Changed
- Sync upstream Material Symbols from `0.48.2` to `0.49.0`.

### Added
- Icons: `devices_2`, `document_share_off`, `frame_person_2`, `mirror_stack`, `print_landscape_long`, `print_landscape_short`, `print_portrait_long`, `print_portrait_short`, `pull_request`, `touch_double_2_hold`

### Changed
- Updated icons: `eyeglasses_2`, `looks_0`, `looks_7`, `looks_8`, `looks_9`, `payment_card`

### Removed
- Icons: `crop_landscape`, `mode_standby`

<!-- weekly-icon-update:end -->

## [0.17.0] - 2026-11-02

<!-- weekly-icon-update:start -->
### Changed
- Sync upstream Material Symbols from `0.48.0` to `0.48.2`.

### Added
- Icons: `contrast_auto`, `contrast_inverse`, `contrast_inverse_auto`, `document_share_stack`, `input_search`, `mail_person`, `person_eye`, `speed_4_progress`

### Changed
- Updated icons: `award_star`, `brightness_4`, `brightness_6`, `brightness_7`, `brightness_alert`, `brightness_auto`, `brightness_empty`, `brightness_medium`, `explosion`

<!-- weekly-icon-update:end -->

## [0.16.0] - 2026-10-12

<!-- weekly-icon-update:start -->
### Changed
- Sync upstream Material Symbols from `0.47.5` to `0.48.0`.

### Added
- Icons: `looks_0`, `looks_7`, `looks_8`, `looks_9`

### Changed
- Updated icons: `circle_circle`, `counter_0`, `square_circle`, `subway`, `triangle_circle`

### Removed
- Icons: `import_spark`, `markdown_spark`

<!-- weekly-icon-update:end -->

## [0.15.0] - 2026-09-28

<!-- weekly-icon-update:start -->
### Changed
- Sync upstream Material Symbols from `0.47.0` to `0.47.5`.

### Added
- Icons: `apps_plus`, `car_seat_off`, `chat_display`, `closed_caption_display`, `device_swoosh_star`, `display_group`, `document_share`, `edit_line`, `filter_cancel`, `filter_plus`, `function_search`, `group_eye`, `import_spark`, `markdown_convert`, `markdown_document`, `markdown_spark`, `mobile_tap`, `people_size_decrease`, `people_size_increase`, `sheets_column_swap`
- Icons (cont.): `spatial_gallery`, `speaker_3`, `steering_wheel_cool`, `target_check`

### Changed
- Updated icons: `battery_android_0`, `car_defrost_left`, `car_defrost_low_left`, `car_defrost_low_right`, `car_defrost_mid_left`, `car_defrost_mid_low_left`, `car_defrost_mid_low_right`, `car_defrost_mid_right`, `car_defrost_right`, `eyebrow`, `forward_to_inbox`, `grocery`, `hvac_max_defrost`, `windshield_defrost_auto`, `windshield_heat_front`

<!-- weekly-icon-update:end -->

## [0.14.0] - 2026-08-31

<!-- weekly-icon-update:start -->
### Changed
- Sync upstream Material Symbols from `0.45.8` to `0.47.0`.

### Added
- Icons: `bullet_chart`, `display_add`, `domain_disabled_check`, `globe_clock`, `high_quality_off`, `list_2`, `sim_card_lock`, `single_arrow`, `speech_to_text_2`, `terminal_add`

### Changed
- Updated icons: `forms_add_on`, `forms_apps_script`

### Removed
- Icons: `file_map`

<!-- weekly-icon-update:end -->

## [0.13.0] - 2026-07-20

<!-- weekly-icon-update:start -->
### Changed
- Sync upstream Material Symbols from `0.45.5` to `0.45.8`.

### Added
- Icons: `jewelry`, `seat_read`

### Changed
- Updated icons: `add_task`, `android`, `settings_cinematic_blur`, `settings_screen`, `task_alt`

<!-- weekly-icon-update:end -->

## [0.12.0] - 2026-07-06

<!-- weekly-icon-update:start -->
### Changed
- Sync upstream Material Symbols from `0.45.2` to `0.45.5`.

### Added
- Icons: `dropdown_menu`, `eyeglasses_3`, `reset_colors`, `seat_window`, `settings_screen`, `snail`

### Changed
- Updated icons: `extension`, `extension_off`

<!-- weekly-icon-update:end -->

## [0.11.0] - 2026-06-22

<!-- weekly-icon-update:start -->
### Changed
- Sync upstream Material Symbols from `0.45.1` to `0.45.2`.

### Added
- Icons: `sign_language_off`

<!-- weekly-icon-update:end -->

## [0.10.0] - 2026-06-16

## [0.9.0] - 2026-06-07

<!-- weekly-icon-update:start -->
### Changed
- Sync upstream Material Symbols from `0.44.9` to `0.44.12`.

### Added
- Icons: `audio_capture`, `car_spark`, `credit_card_spark`, `flight_spark`, `light_mode_auto`, `local_shipping_spark`, `mail_spark`, `passport_spark`, `screen_spark_pause`, `split_scene_2`, `walk_bike`, `workspace_studio`

<!-- weekly-icon-update:end -->

## [0.8.0] - 2026-05-25

<!-- weekly-icon-update:start -->
### Changed
- Sync upstream Material Symbols from `0.44.8` to `0.44.9`.

### Changed
- Updated icons: `add_task`, `add_to_drive`, `docs`, `drive_export`, `forms_add_on`, `forms_apps_script`, `task_alt`

<!-- weekly-icon-update:end -->

## [0.7.0] - 2026-05-18

<!-- weekly-icon-update:start -->
### Changed
- Sync upstream Material Symbols from `0.44.4` to `0.44.8`.

### Added
- Icons: `2d_2`, `3d_2`, `bitbucket`, `crop_21_9`, `crop_2_3`, `gitlab`, `ink_highlighter_off`, `tilt_arrow_down`, `tilt_arrow_up`, `video_frame_copy`, `video_frame_save`, `watch_button`, `wb_twilight_2`

<!-- weekly-icon-update:end -->

## [0.6.0] - 2026-04-27

<!-- weekly-icon-update:start -->
### Changed
- Sync upstream Material Symbols from `0.44.2` to `0.44.4`.

### Added
- Icons: `pin_history`, `pin_road`, `shield_card`, `shield_radar`, `speed_2`, `speed_3`, `speed_4`, `touch_double_2`

### Changed
- Updated icons: `add_location`, `add_location_alt`, `bus_map_pin`, `distance`, `edit_location`, `edit_location_alt`, `emergency_share`, `emergency_share_off`, `explore_nearby`, `file_map`, `file_map_stack`, `fmd_bad`, `globe_location_pin`, `home_pin`, `local_see`, `location_chip`, `location_off`, `location_on`, `map_pin_heart`, `map_pin_review`
- Updated icons (cont.): `mode_of_travel`, `move_location`, `moved_location`, `multiple_airports`, `not_listed_location`, `person_pin_circle`, `pin_drop`, `share_location`, `universal_local`, `where_to_vote`, `wrong_location`

<!-- weekly-icon-update:end -->

## [0.5.0] - 2026-04-16

### Changed
- Remove redundant `@material-symbols/svg-*` dependencies from the published workspace packages and stop syncing them into package manifests
- Simplify package build and weekly update flows by removing the package dependency sync step and updating the related release documentation

<!-- weekly-icon-update:start -->
### Changed
- Sync upstream Material Symbols from `0.44.0` to `0.44.2`.

### Added
- Icons: `battery_charging_20_2`, `battery_charging_30_2`, `battery_charging_50_2`, `battery_charging_60_2`, `battery_charging_80_2`, `battery_charging_full_2`, `bolt_boost`, `car_fan_recirculate_2`, `list_arrow`, `wifi_device`

### Changed
- Updated icons: `car_fan_recirculate`

<!-- weekly-icon-update:end -->

## [0.4.0] - 2026-04-03

<!-- weekly-icon-update:start -->
### Changed
- Sync upstream Material Symbols from `0.43.0` to `0.44.0`.

### Added
- Icons: `blinds_2`, `blinds_2_closed`, `garage_door_open`, `light_group_2`, `lightstrip`, `shades`, `shades_closed`, `soundbar`, `speaker_2`, `subwoofer`, `switch_off`, `vacuum_2`, `vacuum_2_on`

### Changed
- Updated icons: `garage_door`, `switch`

### Removed
- Icons: `fitbit_raquetball`

<!-- weekly-icon-update:end -->

## [0.3.4] - 2026-04-03

### Added
- Add `Home` / `HomeFill` named aliases to deep icon import modules across React, Vue, Svelte, Astro, and React Native so `icons/*` can expose the default W400 variants alongside explicit weight exports

### Changed
- Update framework package READMEs and test fixtures to document and verify the named deep-import alias pattern

## [0.3.3] - 2026-04-01

### Changed
- Update framework package READMEs with measured import guidance, including deep-import recommendations for React, Vue, Svelte, and Astro
- Clarify Astro-specific import performance guidance with separate observations for Astro 5 and Astro 6

### Fixed
- Emit Astro runtime helper output alongside `icon.astro` so Astro package consumers can resolve `./icon-helpers` correctly

## [0.3.2] - 2026-04-01

### Changed
- Simplify generated icon exports across React, Vue, Astro, and Svelte by relying on the factory return type instead of repeating per-export type annotations
- Normalize Astro and React Native declaration output to keep `MaterialSymbolsComponent` as the published component type alias

### Fixed
- Return Svelte 5-native components from `@material-symbols-svg/svelte` so icons work with standard `<Home />` usage without legacy class-component wrappers

## [0.3.1] - 2026-03-31

### Added
- Add `@material-symbols-svg/astro`, `@material-symbols-svg/svelte`, and `@material-symbols-svg/react-native` packages
- Add PR CI for `pnpm test` and `pnpm lint`

### Changed
- Align icon exports, accessibility defaults, and style handling across the web framework packages
- Upgrade Vitest and expand component-level render coverage across framework packages

### Fixed
- Stabilize React and React Native tests so they pass in CI without depending on generated files from a prior build
- Align Astro publish metadata and package author metadata with the other published packages

## [0.3.0] - 2026-03-27

## [0.2.0] - 2026-03-23

## [0.1.22] - 2026-02-15

## [0.1.19] - 2025-12-13

### Fixed
- Filter missing upstream icons before metadata generation to prevent build errors

## [0.1.18] - 2025-12-13

### Changed
- Update icon metadata

## [0.1.17] - 2025-12-13

### Fixed
- Improve tree-shaking for weight-specific imports by adding `/*#__PURE__*/` annotations to generated icon exports (#8)

### Changed
- Clarify that bundle size optimization is bundler-dependent and document tree-shaking limitations (#8)
- Add Next.js `experimental.optimizePackageImports` configuration guidance to reduce dev-time memory usage (#8)

## [0.1.16] - 2025-12-13

### Fixed
- Include metadata build in main build script to ensure icon-index.json is generated before package builds
- Update icon metadata after full build to include newly detected icons

## [0.1.15] - 2025-12-13

### Changed
- Update to Material Symbols v0.40.2 (from v0.35.0)

## [0.1.14] - 2025-09-07

### Fixed
- Fix Material Symbols v0.35.0 implementation

### Documentation
- Update README.md

## [0.1.13] - 2025-09-07

### Changed
- Update to Material Symbols v0.35.0 (from v0.34.1)

## [0.1.12] - 2025-08-15

### Changed
- Update to Material Symbols v0.34.1 (from v0.33.0)

### Internal
- Set packages to unreleased state for proper version management

## [0.1.11] - 2025-07-20

### Added
- Add ESLint configuration with proper TypeScript support (.eslintrc.js)

### Changed
- Update all package lint scripts to run from root directory for shared dependencies
- Configure lint commands to use relative path approach (cd ../..)

### Fixed
- Fix ESLint configuration to handle TypeScript files properly
- Fix lint script execution issues across all packages

### Internal
- Update icon metadata with AI-generated categories (119 icons processed automatically)

## [0.1.10] - 2025-07-19

### Added
- Add dependency synchronization script (scripts/sync-dependencies.cjs)
- Add AI-powered icon categorization using OpenAI GPT-4o-mini
- Add automatic search term generation with category classification
- Add unreleased version management system for better release workflow
- Add comprehensive version tracking (package_version + material_symbols_version)
- Add upstream version monitoring with metadata/source/upstream-version.json
- Add support for Material Symbols v0.33.0 (3,657 icons)

### Changed
- Modify dependency sync to add @material-symbols/svg-* packages to 'dependencies' instead of 'devDependencies'
- Update all package build scripts to include dependency synchronization step
- Enhance update-history.json format with version tracking information
- Integrate search term generation to automatically run categorization
- Rename metadata/icon-index.json to metadata/icon-catalog.json for clarity
- Update bump-version.cjs to handle unreleased → released version transitions properly
- Use actual published package versions instead of root package.json version for tracking

### Fixed
- Fix JSON parsing for OpenAI API responses with markdown code blocks
- Fix package version detection in metadata tracking
- Fix unreleased version bump logic (0.1.10-unreleased → 0.1.10, not 0.1.11)

### Removed
- Remove unused metadata/source/current_versions.json
- Remove setPackagesUnreleased function per workflow optimization

## [0.1.9] - 2025-07-19

### Changed
- Update documentation URLs to custom domain
  - Replace Vercel deployment URLs (material-symbols-svg.vercel.app) with custom domain (material-symbols-svg.com)
  - Updated across all package.json files and README files

## [0.1.8] - 2025-07-10

### Fixed
- Fix metadata icon naming to match component naming convention
  - Icons starting with numbers now correctly use 'Icon' prefix in metadata
  - Example: '3d_rotation' → 'Icon3dRotation'
  - Ensures consistency between actual React/Vue component names and metadata

## [0.1.7] - 2025-07-06

### Changed
- Update all 7 packages to version 0.1.7
- Maintain version synchronization across React, Vue, and metadata packages
- Prepare for potential package publication

### Documentation
- Update sync:upstream command and remove unnecessary backup creation
- Update documentation to reflect current project state

### Internal
- Add automatic version management system

[Unreleased]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.19.5...HEAD
[0.19.5]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.19.4...v0.19.5
[0.19.4]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.19.3...v0.19.4
[0.19.3]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.19.2...v0.19.3
[0.19.2]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.19.0...v0.19.2
[0.19.0]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.18.0...v0.19.0
[0.18.0]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.17.0...v0.18.0
[0.17.0]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.16.0...v0.17.0
[0.16.0]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.15.0...v0.16.0
[0.15.0]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.14.0...v0.15.0
[0.14.0]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.13.0...v0.14.0
[0.13.0]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.12.0...v0.13.0
[0.12.0]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.11.0...v0.12.0
[0.11.0]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.10.1...v0.11.0
[0.10.0]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.4.1...v0.5.0
[0.4.0]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.3.4...v0.4.0
[0.3.4]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.3.3...v0.3.4
[0.3.3]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.3.2...v0.3.3
[0.3.2]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.3.1...v0.3.2
[0.3.1]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.2.1...v0.3.0
[0.2.0]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.1.23...v0.2.0
[0.1.22]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.1.19...v0.1.22
[0.1.19]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.1.18...v0.1.19
[0.1.18]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.1.17...v0.1.18
[0.1.17]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.1.16...v0.1.17
[0.1.16]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.1.15...v0.1.16
[0.1.15]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.1.14...v0.1.15
[0.1.14]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.1.13...v0.1.14
[0.1.13]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.1.12...v0.1.13
[0.1.12]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.1.11...v0.1.12
[0.1.11]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.1.10...v0.1.11
[0.1.10]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.1.9...v0.1.10
[0.1.9]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.1.8...v0.1.9
[0.1.8]: https://github.com/k-s-h-r/material-symbols-svg/compare/v0.1.7...v0.1.8
[0.1.7]: https://github.com/k-s-h-r/material-symbols-svg/releases/tag/v0.1.7
