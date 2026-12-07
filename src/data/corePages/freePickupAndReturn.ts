import { LAB_PHOTOS } from '@/data/labPhotos';
import type { CorePage } from './types';

// Part B, B1.1 (SEO OPS brief, 7 Dec 2026; tasks 439/457): client-confirmed terms (work_log 399): free pickup and
// free return in Maryland, Northern Virginia and Washington, DC, whether or not the customer goes ahead. No price
// range anywhere. Copy exactly as supplied.
export const freePickupAndReturn: CorePage = {
  id: 'free-pickup-and-return',
  path: '/free-pickup-and-return',
  navLabel: 'Free pickup & return',
  listTitle: 'Free pickup & return',
  listDescription: 'We collect your drive and bring it back, free',
  seoTitle: 'Free Pickup & Return for Data Recovery | Disk Doctors',
  seoDescription:
    'We pick up your failed hard drive, SSD or RAID free across Maryland, Northern Virginia and DC, and bring it back free. Free evaluation. No data, no charge.',
  h1: 'Free pickup and return for data recovery',
  heroEyebrow: 'Maryland · Northern Virginia · Washington, DC',
  heroIntro:
    'Can’t get to us? We’ll come to you. We collect your failed hard drive, SSD, RAID or NAS from your home or office anywhere in Maryland, Northern Virginia and Washington, DC, and bring it back free, whether or not you go ahead with the recovery. The evaluation is free, and if we can’t recover the data you need, you don’t pay the recovery fee.',
  heroImage: LAB_PHOTOS.P12.src,
  sections: [
    {
      heading: 'How free pickup works',
      bullets: [
        'Schedule a pickup. Fill in the form below or call (410) 937-7332. We call you back to arrange a time.',
        'We collect your drive from your home or office.',
        'Free evaluation and a fixed quote. We diagnose the drive at no charge and send you a fixed quote before any paid work. You decide.',
        'We bring it back, free. Your drive comes back to you either way, with your recovered data if you go ahead.',
      ],
    },
    {
      heading: 'Where we pick up',
      paragraphs: [
        'Anywhere in Maryland, Northern Virginia and Washington, DC, from homes and offices.',
        'Outside these areas? Ship your drive to us instead.',
      ],
      link: { href: '/mail-in-data-recovery', label: 'Ship your drive' },
    },
    {
      heading: 'How to get the drive ready',
      bullets: [
        'Power it down and leave it off. Don’t restart it to check it again.',
        'Don’t run repair or recovery software, and don’t open the drive.',
        'For an external drive, keep its cable and power adapter with it.',
        'For a RAID or NAS, label each disk with its slot number, in order.',
        'Have a note ready with what happened and which files matter most.',
      ],
      image: {
        src: '/images/topics/free-pickup-and-return/drive-packed-for-shipping.webp',
        alt: 'Hard drive in an anti-static bag packed in a box with foam padding',
      },
    },
  ],
  labPhoto: 'P11',
  faqs: [
    {
      question: 'Is pickup really free?',
      answer:
        'Yes. Pickup and return are free anywhere in Maryland, Northern Virginia and Washington, DC, whether or not you go ahead with the recovery.',
    },
    {
      question: 'What if I decide not to go ahead?',
      answer: 'We bring your drive back free of charge. The evaluation is free too.',
    },
    {
      question: 'Which areas do you cover?',
      answer: 'Maryland, Northern Virginia and Washington, DC. Anywhere else, you can ship your drive to us instead.',
      link: { href: '/mail-in-data-recovery', label: 'Ship your drive' },
    },
    {
      question: 'Can I drop the drive off instead?',
      answer:
        'Yes. Walk in to our Columbia, MD lab Monday to Friday, 8:30 a.m. to 5:00 p.m., or our Tysons, VA office Monday to Friday, 9 a.m. to 5 p.m.',
    },
  ],
  relatedLinks: [
    { href: '/mail-in-data-recovery', label: 'Ship your drive' },
    { href: '/services/hard-drive-recovery', label: 'Hard drive recovery' },
    { href: '/services/raid-recovery', label: 'RAID recovery' },
    { href: '/data-recovery-cost', label: 'Data recovery cost' },
  ],
  // B1.2 overrides (the other core pages keep the defaults).
  heroPrimary: { label: 'Schedule a free pickup', href: '#schedule' },
  formHeading: 'Schedule your free pickup',
  formIntro:
    'Tell us what failed and where you are. We call you back to arrange a time. Pickup, return and the evaluation are free. No data, no charge.',
  formTitle: 'Schedule your free pickup',
  formSubmitLabel: 'Schedule my free pickup',
};
