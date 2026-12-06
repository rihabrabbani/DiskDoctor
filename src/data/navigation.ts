export interface ServiceRoute {
  label: string;
  href: string;
  category: string;
}

// Header Services menu (R1.5): every indexed service page (guardrail 4). Everything else is on /services.
export const headerServiceNav: { label: string; href: string }[] = [
  { label: 'Hard drive recovery', href: '/services/hard-drive-recovery' },
  { label: 'SSD & NVMe recovery', href: '/services/ssd-recovery' },
  { label: 'RAID recovery', href: '/services/raid-recovery' },
  { label: 'NAS recovery', href: '/services/nas-recovery' },
  { label: 'Server recovery', href: '/services/server-recovery' },
  { label: 'Virtual machine recovery', href: '/services/virtual-recovery' },
  { label: 'Mac recovery', href: '/services/mac-recovery' },
  { label: 'Windows recovery', href: '/services/windows-recovery' },
  { label: 'File recovery', href: '/services/file-recovery' },
  { label: 'Data cloning', href: '/services/data-cloning' },
];

// Full list, used by the footer.
export const serviceRoutes: ServiceRoute[] = [
  { label: 'Hard Drive Recovery', href: '/services/hard-drive-recovery', category: 'Drives & Storage' },
  // R2.2: new service pages, after their parent.
  { label: 'Hard Drive Repair', href: '/services/hard-drive-repair', category: 'Drives & Storage' },
  { label: 'External Hard Drive Recovery', href: '/services/external-hard-drive-recovery', category: 'Drives & Storage' },
  { label: 'External Hard Drive Repair', href: '/services/external-hard-drive-repair', category: 'Drives & Storage' },
  { label: 'SSD & NVMe Recovery', href: '/services/ssd-recovery', category: 'Drives & Storage' },
  { label: 'NAS Recovery', href: '/services/nas-recovery', category: 'Drives & Storage' },
  { label: 'Server Recovery', href: '/services/server-recovery', category: 'Enterprise' },
  { label: 'Windows Recovery', href: '/services/windows-recovery', category: 'Operating Systems' },
  { label: 'Mac Recovery', href: '/services/mac-recovery', category: 'Operating Systems' },
  { label: 'Laptop Data Recovery', href: '/services/laptop-data-recovery', category: 'Operating Systems' },
  { label: 'Linux Recovery', href: '/services/linux-recovery', category: 'Operating Systems' },
  { label: 'UNIX Recovery', href: '/services/unix-recovery', category: 'Operating Systems' },
  { label: 'File Recovery', href: '/services/file-recovery', category: 'Media & Devices' },
  { label: 'RAID Recovery', href: '/services/raid-recovery', category: 'Enterprise' },
  { label: 'Virtual Recovery', href: '/services/virtual-recovery', category: 'Enterprise' },
  { label: 'Remote Recovery', href: '/services/remote-recovery', category: 'Enterprise' },
  { label: 'Data Security', href: '/services/data-security', category: 'Security & Backup' },
  { label: 'Email Security', href: '/services/email-security', category: 'Security & Backup' },
  { label: 'Data Backup', href: '/services/data-backup', category: 'Security & Backup' },
  { label: 'Email Recovery', href: '/services/email-recovery', category: 'Specialized' },
  { label: 'Data Cloning', href: '/services/data-cloning', category: 'Specialized' },
  { label: 'Data Duplication', href: '/services/data-duplication', category: 'Specialized' }
];
