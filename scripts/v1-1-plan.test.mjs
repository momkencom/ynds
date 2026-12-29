import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const plan = JSON.parse(await readFile(new URL('../roadmap/v1.1-plan.json', import.meta.url), 'utf8'));

test('v1.1 plan preserves the approved sequential hybrid release model', () => {
  assert.equal(plan.release, 'YNDS v1.1');
  assert.equal(plan.status, 'approved-in-progress');
  assert.equal(plan.delivery, 'sequential');
  assert.equal(plan.hosting, 'hybrid');
  assert.deepEqual(plan.phases.map(({ id }) => id), [
    'phase-0', 'phase-1', 'phase-2', 'phase-3', 'phase-4', 'phase-5', 'phase-6'
  ]);
  assert.equal(plan.phases[0].status, 'completed');
  assert.equal(plan.phases[1].status, 'completed');
  assert.equal(plan.phases[2].status, 'completed');
  assert.equal(plan.phases[3].status, 'in-progress');
});

test('v1.1 plan retains non-authoritative governance and security constraints', () => {
  assert.equal(plan.authorityModel, 'non-authoritative-technical-stewardship');
  assert.equal(plan.constraints.momkenRole, 'technical-steward');
  assert.equal(plan.constraints.officialEndorsementClaimed, false);
  assert.equal(plan.constraints.governmentalAuthorityClaimed, false);
  assert.equal(plan.constraints.productionCitizenDataAllowedInPilot, false);
  assert.equal(plan.constraints.githubPagesHostsSecrets, false);
  assert.equal(plan.constraints.externalApprovalEnabled, false);
  assert.equal(plan.constraints.tenantIsolationRequired, true);
  assert.equal(plan.constraints.authorizationDefault, 'deny');
});

test('external approval and pilot phases remain gated by written authorization', () => {
  const approval = plan.phases.find(({ id }) => id === 'phase-4');
  const pilot = plan.phases.find(({ id }) => id === 'phase-6');
  assert.equal(approval.requiresWrittenAuthorization, true);
  assert.equal(pilot.requiresWrittenAuthorization, true);
  assert.equal(pilot.status, 'blocked-pending-written-institutional-approval');
});
