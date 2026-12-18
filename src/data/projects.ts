/**
 * The projects shown on the homepage, in display order.
 * To add one, append an entry; the card and the footer link appear automatically.
 */
export interface ProjectTag {
  label: string;
  tone: 'neutral' | 'brand' | 'success' | 'warning' | 'error' | 'code';
}

export interface Project {
  name: string;
  /** Path of the project's own site on soliscode.com, e.g. '/sunbeam'. */
  href: string;
  summary: string;
  tags: ProjectTag[];
  /** Optional icon, imported from src/assets. */
  icon?: ImageMetadata;
}

import sunbeamIcon from '../assets/sunbeam-icon.svg';

export const projects: Project[] = [
  {
    name: 'Sunbeam',
    href: '/sunbeam',
    summary:
      'Supervise many AI coding sessions inside VS Code. See what each agent is doing, what it changed and when it needs you, with Claude Agent, Codex, Antigravity or any ACP agent.',
    tags: [
      { label: 'VS Code extension', tone: 'brand' },
      { label: 'Open source · MIT', tone: 'neutral' },
    ],
    icon: sunbeamIcon,
  },
  // Example for a Java library:
  // {
  //   name: 'Library name',
  //   href: '/library-name',
  //   summary: 'One or two sentences on what the library does.',
  //   tags: [
  //     { label: 'Java library', tone: 'brand' },
  //     { label: 'Maven Central', tone: 'code' },
  //   ],
  // },
];
