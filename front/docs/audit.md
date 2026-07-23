# Audit Report

## `src/api/users.service.ts` (2)

- `getFilteredUsers` and `getAdminUsers` call the same endpoint but use different response types, which are almost identical. Unify `PaginatedUsersResponseDto` and `PaginatedUserFilterResponse`, and `UserProfile` and `UserFilterResponse`.
- `createUser` is a redundant wrapper around `register` from `auth.service.ts`. The `register` function should be used directly.

## `src/api/dashboard.service.ts` (1)

- `getMentorAlerts`, `getUserParticipation`, and `getTeamProgress` swallow errors by returning an empty array in a `catch` block. This makes debugging difficult. Errors should be propagated.

## `src/pages/DashboardPage.tsx` (3)

- Duplicated data fetching logic in `useEffect` hooks. `getUserParticipation` and `getTeamProgress` are called in both hooks. This can be simplified by using a single data fetching logic.
- Helper functions (`getStepIndex`, `getProgress`, `upcomingMilestones`) can be extracted to a separate utility file.
- Sub-components (`EditionProgress`, `MilestonesSection`, `MilestoneBar`) can be extracted to their own files.

## `src/components/shared/StatusChip.tsx` (1)

- The logic to determine `finalStatus` is convoluted. It should be simplified by passing a single, unambiguous status from the parent component.
