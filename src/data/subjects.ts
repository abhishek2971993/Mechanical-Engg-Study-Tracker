import { Subject } from '../types/mechprep';

export const MECHANICAL_SUBJECTS: Subject[] = [
  { id: 'eng-math', order: 1, name: 'Engineering Mathematics', shortName: 'Eng. Math', category: 'Foundation & General' },
  { id: 'eng-mech', order: 2, name: 'Engineering Mechanics', shortName: 'Mechanics', category: 'Core Mechanical' },
  { id: 'som', order: 3, name: 'Strength of Materials', shortName: 'SOM', category: 'Core Mechanical' },
  { id: 'tom', order: 4, name: 'Theory of Machines', shortName: 'TOM', category: 'Core Mechanical' },
  { id: 'machine-design', order: 5, name: 'Machine Design', shortName: 'Machine Design', category: 'Core Mechanical' },
  { id: 'manufacturing', order: 6, name: 'Manufacturing Engineering', shortName: 'Manufacturing', category: 'Manufacturing & Industrial' },
  { id: 'thermo', order: 7, name: 'Thermodynamics', shortName: 'Thermo', category: 'Thermal & Fluids' },
  { id: 'fluid-mech', order: 8, name: 'Fluid Mechanics', shortName: 'Fluid Mech', category: 'Thermal & Fluids' },
  { id: 'heat-transfer', order: 9, name: 'Heat Transfer', shortName: 'Heat Transfer', category: 'Thermal & Fluids' },
  { id: 'ic-engines', order: 10, name: 'IC Engines', shortName: 'IC Engines', category: 'Thermal & Fluids' },
  { id: 'rac', order: 11, name: 'Refrigeration and Air Conditioning', shortName: 'RAC', category: 'Thermal & Fluids' },
  { id: 'power-plant', order: 12, name: 'Power Plant Engineering', shortName: 'Power Plant', category: 'Thermal & Fluids' },
  { id: 'industrial-eng', order: 13, name: 'Industrial Engineering', shortName: 'Industrial', category: 'Manufacturing & Industrial' },
  { id: 'materials', order: 14, name: 'Materials Science and Metallurgy', shortName: 'Materials', category: 'Manufacturing & Industrial' },
  { id: 'eng-dynamics', order: 15, name: 'Engineering Dynamics', shortName: 'Dynamics', category: 'Core Mechanical' },
  { id: 'aptitude', order: 16, name: 'General Aptitude', shortName: 'Aptitude', category: 'Foundation & General' },
  { id: 'basic-electrical', order: 17, name: 'Basic Electrical Engineering', shortName: 'Basic Electrical', category: 'Foundation & General' },
];

export const SUBJECT_MAP: Record<string, Subject> = Object.fromEntries(
  MECHANICAL_SUBJECTS.map((s) => [s.id, s])
);
