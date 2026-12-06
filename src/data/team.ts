// The team (SEO change list v6). Copy is exactly as supplied; photos are the supplied 800×800 WebP files
// in /public/team, used as they are. /about shows everything; the homepage strip shows names and titles
// only. Not for location pages: the Virginia pages must not show the Maryland lines in the bios.

export type TeamMember = {
  id: string;
  name: string;
  title: string;
  photo: string;
  alt: string;
  bio: string[];
  quote?: string;
};

export const TEAM: TeamMember[] = [
  {
    id: 'shahid-khan',
    name: 'Shahid Khan',
    title: 'Chief Engineer',
    photo: '/team/shahid-khan.webp',
    alt: 'Shahid Khan, Chief Engineer at Disk Doctors',
    bio: [
      'Shahid has been with Disk Doctors for more than 25 years. He started as a hardware engineer and rose to Chief Engineer. He specialises in complex RAID architectures, enterprise storage systems, hard drive failures and digital forensics, with deep knowledge of storage hardware, firmware, file systems and data structures. He oversees complex recovery cases and holds the lab to its standards of accuracy, confidentiality and professional integrity.',
      'Maryland has been home for more than 30 years. Away from the lab he follows professional tennis and UFC, and likes to travel.',
    ],
    quote: 'Behind every failed storage device lies potentially irreplaceable information.',
  },
  {
    id: 'shahzeb-khan',
    name: 'Shahzeb Khan',
    title: 'Strategy & Growth',
    // Part B, B4.1: corrected photo, new file name so no cached copy of the old one is served.
    photo: '/team/shahzeb-khan-2026.webp',
    alt: 'Shahzeb Khan, Strategy and Growth at Disk Doctors',
    bio: [
      "Shahzeb graduated summa cum laude from UMBC and did graduate studies in Health Care Management at Johns Hopkins University. His background spans technology, healthcare, finance and strategic consulting. At Disk Doctors he leads growth, business development and the company's technology, with a focus on client satisfaction, transparency, responsiveness and trust.",
    ],
  },
  {
    id: 'gracie-hunt',
    name: 'Gracie Hunt',
    title: 'Director of Operations',
    photo: '/team/gracie-hunt.webp',
    alt: 'Gracie Hunt, Director of Operations at Disk Doctors',
    bio: [
      'Gracie runs daily operations at Disk Doctors: team coordination, workflows, internal processes and customer communications, so every client gets timely, professional service. Born and raised in Maryland, she is a graduate of Lincoln Tech and John Carroll High School, and also a professional baker. Her goal is to build Disk Doctors into a trusted, nationally recognised data recovery company with a customer-first experience.',
    ],
  },
  // Part B, B4.1 (task 438): client's wording, unchanged.
  {
    id: 'moeez-ahmed',
    name: 'Moeez Ahmed',
    title: 'Senior Hardware Engineer',
    photo: '/team/moeez-ahmed.webp',
    alt: 'Moeez Ahmed, Senior Hardware Engineer at Disk Doctors',
    bio: [
      "Moeez Ahmed joins Disk Doctors as Senior Hardware Engineer ahead of its 2027 expansion efforts. He earned his degree in Computer Engineering from the University of Maryland, Baltimore County (UMBC) in 2020 and holds a master's degree from Johns Hopkins University. His professional experience includes engineering positions at Motorola and major healthcare systems.",
      "Moeez specializes in Head Disk Assembly (HDA), hard drive recovery, and complex RAID systems. As storage technologies evolve, he continues to expand his expertise in helium-filled hard drives and next-generation data recovery techniques, strengthening Disk Doctors' technical capabilities.",
      'Born and raised in Maryland, Moeez currently resides in Pittsburgh, Pennsylvania, with his wife.',
    ],
  },
  {
    id: 'maha-khan',
    name: 'Maha Khan',
    title: 'Head of Human Resources & Administration',
    photo: '/team/maha-khan.webp',
    alt: 'Maha Khan, Head of Human Resources and Administration at Disk Doctors',
    bio: [
      'Maha graduated from the University of Maryland, Baltimore County (UMBC) in 2018 with a degree in Psychology. As Head of Human Resources and Administration at Disk Doctors, she oversees administrative operations, client relations, and human resources.',
      'She serves as a key point of contact for clients throughout the data recovery process, coordinating with technical specialists, providing timely recovery updates, and ensuring a seamless customer experience from initial consultation to final data delivery.',
      'With her background in psychology, Maha brings a people-focused approach to client communication, understanding the challenges associated with data loss and ensuring every client receives personalized attention, transparency, and professional support.',
    ],
  },
];

// T2: Person schema for /about only, exactly as supplied. worksFor points at the Organization @id.
export const teamPersonSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': 'https://www.diskdoctorsamerica.com/about#shahid-khan',
      name: 'Shahid Khan',
      jobTitle: 'Chief Engineer',
      image: 'https://www.diskdoctorsamerica.com/team/shahid-khan.webp',
      url: 'https://www.diskdoctorsamerica.com/about',
      worksFor: { '@id': 'https://www.diskdoctorsamerica.com/#organization' },
      knowsAbout: [
        'RAID data recovery',
        'Enterprise storage systems',
        'Hard drive failure',
        'Digital forensics',
        'Storage firmware',
        'File systems',
      ],
    },
    {
      '@type': 'Person',
      '@id': 'https://www.diskdoctorsamerica.com/about#shahzeb-khan',
      name: 'Shahzeb Khan',
      jobTitle: 'Strategy & Growth',
      image: 'https://www.diskdoctorsamerica.com/team/shahzeb-khan-2026.webp',
      url: 'https://www.diskdoctorsamerica.com/about',
      worksFor: { '@id': 'https://www.diskdoctorsamerica.com/#organization' },
      alumniOf: { '@type': 'CollegeOrUniversity', name: 'University of Maryland, Baltimore County' },
    },
    {
      '@type': 'Person',
      '@id': 'https://www.diskdoctorsamerica.com/about#gracie-hunt',
      name: 'Gracie Hunt',
      jobTitle: 'Director of Operations',
      image: 'https://www.diskdoctorsamerica.com/team/gracie-hunt.webp',
      url: 'https://www.diskdoctorsamerica.com/about',
      worksFor: { '@id': 'https://www.diskdoctorsamerica.com/#organization' },
    },
    // Part B, B4.2.
    {
      '@type': 'Person',
      '@id': 'https://www.diskdoctorsamerica.com/about#moeez-ahmed',
      name: 'Moeez Ahmed',
      jobTitle: 'Senior Hardware Engineer',
      image: 'https://www.diskdoctorsamerica.com/team/moeez-ahmed.webp',
      url: 'https://www.diskdoctorsamerica.com/about',
      worksFor: { '@id': 'https://www.diskdoctorsamerica.com/#organization' },
      alumniOf: [
        { '@type': 'CollegeOrUniversity', name: 'University of Maryland, Baltimore County' },
        { '@type': 'CollegeOrUniversity', name: 'Johns Hopkins University' },
      ],
      knowsAbout: ['Head disk assembly (HDA) repair', 'Hard drive recovery', 'RAID data recovery', 'Helium-filled hard drives'],
    },
    {
      '@type': 'Person',
      '@id': 'https://www.diskdoctorsamerica.com/about#maha-khan',
      name: 'Maha Khan',
      jobTitle: 'Head of Human Resources & Administration',
      image: 'https://www.diskdoctorsamerica.com/team/maha-khan.webp',
      url: 'https://www.diskdoctorsamerica.com/about',
      worksFor: { '@id': 'https://www.diskdoctorsamerica.com/#organization' },
      alumniOf: { '@type': 'CollegeOrUniversity', name: 'University of Maryland, Baltimore County' },
    },
  ],
};
