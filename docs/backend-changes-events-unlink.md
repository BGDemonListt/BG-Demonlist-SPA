# Backend Changes Required: User-Player Unlinking & Featured Community Events

This document specifies the exact Spring Boot (`BG-Demonlist-API`) and Flyway migration changes required so the frontend can:
1. **Unlink a user from their player profile** (both by admins in `/admin/users` and self-service in `/settings`).
2. **Create and display the three featured community events** — including ongoing events with no end date (`endsAt = null`) and custom banner/badge images:
   - **Extended Demon of the Month**: *Lucid Nightmares*
   - **Beginner (Noob) Demon of the Month**: *Cataclysm*
   - **Race to the Top (Hardest Demon)**: *Subterminal Point* (ongoing, no end date)

---

## 1. Flyway Migration (`V15__Events_enhancements_and_seed_events.sql`)

Create `src/main/resources/db/migration/V15__Events_enhancements_and_seed_events.sql`:

```sql
-- 1. Allow ongoing events without an end date + add banner/badge image fields
ALTER TABLE community_events
    ALTER COLUMN ends_at DROP NOT NULL;

ALTER TABLE community_events
    DROP CONSTRAINT chk_event_dates;

ALTER TABLE community_events
    ADD CONSTRAINT chk_event_dates CHECK (ends_at IS NULL OR ends_at > started_at);

ALTER TABLE community_events
    ADD COLUMN IF NOT EXISTS banner_image VARCHAR(2048),
    ADD COLUMN IF NOT EXISTS badge_image VARCHAR(255);

-- 2. Add missing manual badges for the monthly events
INSERT INTO badges (id, created_at, updated_at, code, name, description, icon_path, color, rule)
VALUES
    ('bd000000-0000-0000-0000-000000000004', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP,
     'EXTENDED_OF_THE_MONTH', 'Extended of the Month',
     'First player to beat the featured Extended Demon of the Month.',
     '/events/badge-extended.png', '#9B59B6', 'MANUAL'),
    ('bd000000-0000-0000-0000-000000000005', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP,
     'NOVICE_OF_THE_MONTH', 'Novice of the Month',
     'First player under 500 leaderboard points to beat the featured Beginner Demon of the Month.',
     '/events/badge-novice.png', '#F9133E', 'MANUAL')
ON CONFLICT DO NOTHING;

-- Optional: attach icon_path to existing TOP_DEMON badge if empty
UPDATE badges
SET icon_path = '/events/badge-hardest.png'
WHERE code = 'TOP_DEMON' AND (icon_path IS NULL OR BTRIM(icon_path) = '');

-- 3. Seed the three featured community events (matching demons by title)
INSERT INTO community_events (
    id, created_at, updated_at,
    title_bg, title_en, description_bg, description_en,
    demon_id, badge_id, banner_image, badge_image,
    started_at, ends_at, active
)
VALUES
    (
        'ev000000-0000-0000-0000-000000000001',
        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP,
        'Extended Demon на месеца: Lucid Nightmares',
        'Extended Demon of the Month: Lucid Nightmares',
        'Първият играч, който мине нивото през месеца, печели специалния бадж „Extended of the Month“.',
        'The first player to beat Lucid Nightmares during the month earns the special "Extended of the Month" badge.',
        (SELECT id FROM demons WHERE deleted_at IS NULL AND LOWER(level_title) = 'lucid nightmares' LIMIT 1),
        (SELECT id FROM badges WHERE deleted_at IS NULL AND code = 'EXTENDED_OF_THE_MONTH' LIMIT 1),
        '/events/event-lucid.png',
        '/events/badge-extended.png',
        DATE_TRUNC('month', CURRENT_TIMESTAMP),
        DATE_TRUNC('month', CURRENT_TIMESTAMP) + INTERVAL '1 month',
        TRUE
    ),
    (
        'ev000000-0000-0000-0000-000000000002',
        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP,
        'Beginner Demon на месеца: Cataclysm',
        'Beginner Demon of the Month: Cataclysm',
        'Първият играч, който мине нивото през месеца, печели специалния бадж „Novice of the Month“. (За да участваш трябва да си под 500 точки на ранглистата)',
        'The first player to beat Cataclysm during the month earns the special "Novice of the Month" badge. (Must be under 500 leaderboard points to participate)',
        (SELECT id FROM demons WHERE deleted_at IS NULL AND LOWER(level_title) = 'cataclysm' LIMIT 1),
        (SELECT id FROM badges WHERE deleted_at IS NULL AND code = 'NOVICE_OF_THE_MONTH' LIMIT 1),
        '/events/event-cataclysm.png',
        '/events/badge-novice.png',
        DATE_TRUNC('month', CURRENT_TIMESTAMP),
        DATE_TRUNC('month', CURRENT_TIMESTAMP) + INTERVAL '1 month',
        TRUE
    ),
    (
        'ev000000-0000-0000-0000-000000000003',
        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP,
        'Race to the Top - Кой ще детронира Subterminal Point?',
        'Race to the Top - Who will dethrone Subterminal Point?',
        'Играчът, който успее да детронира текущия #1 демон - Subterminal Point, получава баджа Hardest Level.',
        'The player who dethrones the current #1 demon - Subterminal Point - claims the Hardest Level badge.',
        (SELECT id FROM demons WHERE deleted_at IS NULL AND LOWER(level_title) = 'subterminal point' LIMIT 1),
        (SELECT id FROM badges WHERE deleted_at IS NULL AND code = 'TOP_DEMON' LIMIT 1),
        '/events/event-subterminal.png',
        '/events/badge-hardest.png',
        CURRENT_TIMESTAMP,
        NULL,
        TRUE
    )
ON CONFLICT (id) DO NOTHING;
```

> **Static files**: Copy `public/events/*.png` from the SPA (`event-lucid.png`, `event-cataclysm.png`, `event-subterminal.png`, `badge-extended.png`, `badge-novice.png`, `badge-hardest.png`) into the API's served `/files/events/` directory (or replace with full `https://` CDN URLs).

---

## 2. Events Entity, DTOs & Service Changes

### `CommunityEvent.java`
Make `endsAt` nullable and add `bannerImage` & `badgeImage`:

```java
@Column(length = 2048)
private String bannerImage;

@Column(length = 255)
private String badgeImage;

@Column(nullable = false)
private LocalDateTime startedAt;

@Column(nullable = true)
private LocalDateTime endsAt;
```

### `EventRequest.java`
Remove `@NotNull` from `endsAt` and add `bannerImage` & `badgeImage`:

```java
public record EventRequest(
        @NotBlank @Size(max = 200) String titleBg,
        @NotBlank @Size(max = 200) String titleEn,
        @Size(max = 20000) String descriptionBg,
        @Size(max = 20000) String descriptionEn,
        UUID demonId,
        UUID badgeId,
        @Size(max = 2048) String bannerImage,
        @Size(max = 255) String badgeImage,
        @NotNull LocalDateTime startedAt,
        LocalDateTime endsAt,
        boolean active
) {
}
```

### `EventResponse.java`
Include `bannerImage` & `badgeImage`:

```java
public record EventResponse(
        UUID id,
        String titleBg,
        String titleEn,
        String descriptionBg,
        String descriptionEn,
        UUID demonId,
        UUID badgeId,
        String bannerImage,
        String badgeImage,
        LocalDateTime startedAt,
        LocalDateTime endsAt,
        boolean active
) {
}
```

### `EventServiceImpl.java`
Update date validation, field mapping, and `toResponse(...)`:

```java
if (request.startedAt() == null) {
    throw new BadRequestException("Event start date is required.");
}
if (request.endsAt() != null && !request.endsAt().isAfter(request.startedAt())) {
    throw new BadRequestException("Event end must be after its start.");
}
// ...
event.setBannerImage(normalizeBlank(request.bannerImage()));
event.setBadgeImage(normalizeBlank(request.badgeImage()));
event.setStartedAt(request.startedAt());
event.setEndsAt(request.endsAt());
```

*(Where `normalizeBlank(String s)` returns `s == null || s.isBlank() ? null : s.trim()`, and `toResponse` passes `event.getBannerImage()` and `event.getBadgeImage()`.)*

---

## 3. User-Player Unlinking Endpoints

### `UserController.java`
Add both the admin endpoint and the authenticated self-service endpoint:

```java
@DeleteMapping("/{id}/player")
@PreAuthorize("hasRole('ADMIN')")
public ResponseEntity<Void> unlinkPlayer(@PathVariable UUID id) {
    userService.unlinkPlayerFromUser(id);
    return ResponseEntity.noContent().build();
}

@DeleteMapping("/me/player")
@PreAuthorize("hasRole('ADMIN') or hasRole('USER')")
@RateLimiter(name = "general_api_rate_limiter")
public ResponseEntity<Void> unlinkMyPlayer(HttpServletRequest httpServletRequest) {
    PublicUserResponse currentUser =
            (PublicUserResponse) httpServletRequest.getAttribute(JwtAuthenticationFilter.USER_KEY);
    userService.unlinkPlayerFromUser(currentUser.getId());
    return ResponseEntity.noContent().build();
}
```

### `UserService.java`
```java
void unlinkPlayerFromUser(UUID userId);
```

### `UserServiceImpl.java`
Implement `unlinkPlayerFromUser` and fix `canRequestPlayerClaim` so unlinked users can submit a new player claim:

```java
@Override
@Transactional
public void unlinkPlayerFromUser(UUID userId) {
    User user = userRepository.findActiveByIdForUpdate(userId)
            .orElseThrow(UserNotFoundException::new);
    if (user.getPlayer() == null) {
        return;
    }
    user.setPlayer(null);
    userRepository.save(user);
}

@Override
@Transactional(readOnly = true)
public boolean canRequestPlayerClaim(User user) {
    return user.getPlayer() == null
            || recordSubmissionRepository.countByDeletedAtIsNullAndHolder_Id(user.getPlayer().getId()) == 0;
}
```

> **Important**: Also verify `PlayerClaimServiceImpl.createClaim(...)` allows a user with `user.getPlayer() == null` to create a claim without throwing a `NullPointerException` when checking `user.getPlayer()`.

---

## 4. Creating the 3 Events via Admin UI or `POST /api/v1/events`

Once the migration and controller updates are deployed, you can also create/edit them anytime from `/admin/events` or directly via `POST /api/v1/events`:

1. **Extended List — Lucid Nightmares**: `endsAt` set to end of month, `demonId` = Lucid Nightmares UUID, `badgeId` = `EXTENDED_OF_THE_MONTH` UUID, `bannerImage` = `/events/event-lucid.png`, `badgeImage` = `/events/badge-extended.png`, `active = true`.
2. **Beginner (Noob) List — Cataclysm**: `endsAt` set to end of month, `demonId` = Cataclysm UUID, `badgeId` = `NOVICE_OF_THE_MONTH` UUID, `bannerImage` = `/events/event-cataclysm.png`, `badgeImage` = `/events/badge-novice.png`, `active = true`.
3. **Hardest Demon — Subterminal Point**: **Ongoing** checked (`endsAt = null`), `demonId` = Subterminal Point UUID, `badgeId` = `TOP_DEMON` UUID, `bannerImage` = `/events/event-subterminal.png`, `badgeImage` = `/events/badge-hardest.png`, `active = true`.
