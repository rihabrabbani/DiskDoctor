'use client';

import { useEffect } from 'react';
import { saveFirstTouch } from '@/lib/leadSource';

// Saves this session's first touch (UTMs, click IDs, landing path, referrer host) in sessionStorage
// `dd_fb`, once. Read by SiteLeadForm (R1.12) for the contact form's dd_ fields. Site code on purpose, not GTM.
export default function FirstTouch() {
  useEffect(() => {
    saveFirstTouch();
  }, []);
  return null;
}
