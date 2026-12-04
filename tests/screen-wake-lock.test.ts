import {test} from 'node:test';
import assert from 'node:assert/strict';
import {keepScreenAwake} from '../src/screenWakeLock.ts';

class PageDocument extends EventTarget { visibilityState: DocumentVisibilityState = 'visible'; }
class Lock extends EventTarget {
    released = false;
    async release() { this.released = true; this.dispatchEvent(new Event('release')); }
}
const settle = () => new Promise(resolve => setImmediate(resolve));
function fixture(request: () => Promise<Lock>) {
    const doc = new PageDocument(), page = new EventTarget();
    const stop = keepScreenAwake(doc, page, {request} as unknown as WakeLock);
    return {doc, page, stop};
}

test('screen stays awake while visible, reacquires after return, and releases on cleanup', async () => {
    const locks: Lock[] = [];
    const {doc, page, stop} = fixture(async () => { const lock = new Lock(); locks.push(lock); return lock; });
    await settle();
    assert.equal(locks.length, 1);
    doc.dispatchEvent(new Event('pointerdown')); await settle();
    assert.equal(locks.length, 1);
    doc.visibilityState = 'hidden'; doc.dispatchEvent(new Event('visibilitychange'));
    assert.equal(locks[0].released, true);
    doc.visibilityState = 'visible'; doc.dispatchEvent(new Event('visibilitychange')); await settle();
    assert.equal(locks.length, 2);
    page.dispatchEvent(new Event('pagehide')); assert.equal(locks[1].released, true);
    page.dispatchEvent(new Event('pageshow')); await settle();
    assert.equal(locks.length, 3);
    stop(); assert.equal(locks[2].released, true);
    doc.dispatchEvent(new Event('pointerdown')); page.dispatchEvent(new Event('pageshow')); await settle();
    assert.equal(locks.length, 3);
});

test('denials are nonfatal and a later tap retries; system releases do not cause retry loops', async () => {
    let attempts = 0;
    const lock = new Lock();
    const {doc, stop} = fixture(async () => { if (++attempts === 1) throw Error('NotAllowedError'); return lock; });
    await settle(); assert.equal(attempts, 1);
    doc.dispatchEvent(new Event('pointerdown')); await settle(); assert.equal(attempts, 2);
    await lock.release(); await settle(); assert.equal(attempts, 2);
    doc.dispatchEvent(new Event('pointerdown')); await settle(); assert.equal(attempts, 3);
    stop();
});

test('a pending request is deduplicated and a late lock is released after unmount', async () => {
    let resolve!: (lock: Lock) => void, attempts = 0;
    const {doc, stop} = fixture(() => { attempts++; return new Promise(done => { resolve = done; }); });
    doc.dispatchEvent(new Event('pointerdown')); assert.equal(attempts, 1);
    stop(); const lock = new Lock(); resolve(lock); await settle();
    assert.equal(lock.released, true);
});

test('unsupported browsers and hidden pages never request a lock', async () => {
    const doc = new PageDocument(), page = new EventTarget();
    keepScreenAwake(doc, page, undefined)();
    doc.visibilityState = 'hidden'; let attempts = 0;
    const stop = keepScreenAwake(doc, page, {request: async () => { attempts++; return new Lock(); }} as unknown as WakeLock);
    doc.dispatchEvent(new Event('pointerdown')); await settle(); assert.equal(attempts, 0); stop();
});
