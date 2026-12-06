'use client';

import { useSyncExternalStore } from 'react';
import { PHONE_TEL } from '@/lib/site';

// R2.8 (task 432): after a lead from a Virginia page, /thank-you shows the Tysons number in its "answered 24/7" line.
// SiteLeadForm sets sessionStorage dd_va = '1' for a Virginia-page submit (and removes it otherwise). The server HTML
// keeps (410); this only switches it in the browser.
const subscribe = () => () => {};
const readVa = () => {
  try {
    return sessionStorage.getItem('dd_va') === '1';
  } catch {
    return false;
  }
};

export default function ThankYouPhone() {
  const va = useSyncExternalStore(subscribe, readVa, () => false);
  return va ? <a href="tel:+15712028529">(571) 202-8529</a> : <a href={PHONE_TEL}>(410) 937-7332</a>;
}
