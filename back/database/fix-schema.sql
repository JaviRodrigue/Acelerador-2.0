-- Fix: Remove migration records that init.sql inserted but whose schema
-- changes were never actually applied. After running this, execute
-- `pnpm migration:run` from the back/ directory to apply them for real.

DELETE FROM migrations
WHERE name IN (
  'CreateTeamMessages1783900000000',
  'RefactorFollowup1784000000000',
  'AddEditionOrganization1785000000000',
  'AddTitleToFollowups1785000000001',
  'UpdateEditionStatus1785295780268',
  'AddTeamMilestones1785809296692',
  'AddMetricsToEditionParticipant1786000000000',
  'CreateAppSettings1787000000000'
);
