const test = require('node:test');
const assert = require('node:assert/strict');

// Minimal browser-like global shim for shared-core.js
global.window = {
    location: { pathname: '/course/view.php' },
    CONFIG: {},
    REMOTE_RULES: null
};

const core = require('../src/shared-core.js');

function setConfig(overrides) {
    global.window.CONFIG = {
        hasSeenWelcome: true,
        enabled: true,
        ghostMode: true,
        hideSubmissions: false,
        campus: 'malabe',
        batchType: 'weekday',
        batchTypeShort: 'wd',
        groupId: '',
        customWhitelist: '',
        customBlacklist: '',
        ...overrides
    };
}

function blocks(text, configOverrides = {}, context = {}) {
    setConfig(configOverrides);
    return core.shouldBlock(text, text.toLowerCase(), context);
}

test('Exclusion clauses: "All centres excluding Kandy Uni"', () => {
    const title = 'Y1S2 _Jul Dec 2026_Final Examination_All centres excluding Kandy Uni_Version_02_19.11.2026';
    assert.deepEqual(core.getExcludedCampuses(title.toLowerCase()), ['kandy']);
    assert.equal(blocks(title, { campus: 'kandy', batchType: 'weekday' }), true);
    assert.equal(blocks(title, { campus: 'malabe', batchType: 'weekday' }), false);
    assert.equal(blocks(title, { campus: 'metro', batchType: 'weekend', batchTypeShort: 'we' }), false);
});

test('Campus isolation: Kandy-only notice', () => {
    const title = 'Y1S2 _2026_Final Examination_Only Kandy Uni_Version_02_19.11.2026';
    assert.equal(blocks(title, { campus: 'kandy', batchType: 'weekday' }), false);
    assert.equal(blocks(title, { campus: 'malabe', batchType: 'weekday' }), true);
});

test('Academic group parser supports "WD Group 12.1 - Malabe"', () => {
    const title = 'NOTICE (WD Group 12.1 - Malabe) Lab session rescheduled';
    const groups = core.extractAcademicGroups(title.toLowerCase());
    assert.equal(groups.length, 1);
    assert.equal(groups[0].batchShort, 'wd');
    assert.equal(groups[0].groupCanonical, '12.1');

    assert.equal(blocks(title, { campus: 'malabe', batchType: 'weekday', groupId: '12.01' }), false);
    assert.equal(blocks(title, { campus: 'malabe', batchType: 'weekday', groupId: '01.02' }), true);
    assert.equal(blocks(title, { campus: 'malabe', batchType: 'weekend', batchTypeShort: 'we' }), true);
});

test('Dual-schedule Northern Uni / Jaffna supports both Weekday and Weekend', () => {
    const weQuiz = 'Northern Uni Workshop Quiz 1 - Weekend';
    const wdQuiz = 'Northern Uni Workshop Quiz 2 - Weekday';
    const ctx = { sectionHasRegionalCampusItems: true, sectionHasMyCampusBothBatches: true, sectionHasWeekendItems: true };

    assert.equal(core.DUAL_SCHEDULE_CAMPUSES.has('jaffna'), true);
    assert.equal(blocks(weQuiz, { campus: 'jaffna', batchType: 'weekend', batchTypeShort: 'we' }, ctx), false);
    assert.equal(blocks(weQuiz, { campus: 'jaffna', batchType: 'weekday', batchTypeShort: 'wd' }, ctx), true);
    assert.equal(blocks(wdQuiz, { campus: 'jaffna', batchType: 'weekday', batchTypeShort: 'wd' }, ctx), false);
    assert.equal(blocks(weQuiz, { campus: 'malabe', batchType: 'weekday', batchTypeShort: 'wd' }, ctx), true);
});

test('Foreign university collaborative programmes (Deakin, Curtin, LJMU, Global Pathways)', () => {
    const deakinRes = 'Deakin AI - MID Result';
    const ljmuNotice = 'LJMU Final Year Project Guidelines';
    const globalPathways = "Dean's List Eligibility List of Malabe Metro and Global Pathways Unit";
    const localLab = 'Lab 03 Submission - Malabe Weekday Batch 01';
    const coreSlides = 'Lecture 04 - Neural Networks Slides';

    assert.equal(blocks(deakinRes, { campus: 'deakin' }), false);
    assert.equal(blocks(deakinRes, { campus: 'malabe' }), true);
    assert.equal(blocks(deakinRes, { campus: 'curtin' }), true);

    assert.equal(blocks(ljmuNotice, { campus: 'ljmu' }), false);
    assert.equal(blocks(ljmuNotice, { campus: 'malabe' }), true);

    assert.equal(blocks(globalPathways, { campus: 'global_pathways' }), false);
    assert.equal(blocks(globalPathways, { campus: 'malabe' }), false);
    assert.equal(blocks(globalPathways, { campus: 'kandy' }), true);

    // Foreign-uni student should NOT see local SLIIT batch labs, but SHOULD see universal slides
    assert.equal(blocks(localLab, { campus: 'deakin' }), true);
    assert.equal(blocks(coreSlides, { campus: 'deakin' }), false);
    assert.equal(blocks(coreSlides, { campus: 'curtin' }), false);
});

test('Malabe numbered batch and Business sub-group filtering', () => {
    const b1 = 'Lab 03 Submission - Malabe Weekday Batch 01';
    const b2 = 'Lab 03 Submission - Malabe Weekday Batch 02';
    const we1 = 'Lab 03 Submission - Malabe Weekend Batch 1';
    const bmSub = 'Tutorial Allocation - Batch 2 Group 3';

    assert.equal(blocks(b1, { campus: 'malabe', batchType: 'weekday', groupId: '1' }), false);
    assert.equal(blocks(b2, { campus: 'malabe', batchType: 'weekday', groupId: '1' }), true);
    assert.equal(blocks(we1, { campus: 'malabe', batchType: 'weekday' }), true);
    assert.equal(blocks(we1, { campus: 'malabe', batchType: 'weekend' }), false);
    assert.equal(blocks(we1, { campus: 'malabe', batchType: 'weekday', groupId: '1' }), true);
    assert.equal(blocks(bmSub, { campus: 'malabe', batchType: 'weekday', groupId: 'Batch 2 Group 3' }), false);
    assert.equal(blocks(bmSub, { campus: 'malabe', batchType: 'weekday', groupId: 'Batch 2 Group 4' }), true);
});

test('Custom blacklist and whitelist precedence', () => {
    assert.equal(blocks('Lecture Slides - Old Syllabus', { customBlacklist: 'old syllabus' }), true);
    assert.equal(blocks('Deakin Special Revision', { campus: 'malabe', customWhitelist: 'revision' }), false);
});
