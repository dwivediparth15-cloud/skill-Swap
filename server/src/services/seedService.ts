import { collection, doc, getDoc, getDocs, limit, query, writeBatch } from 'firebase/firestore/lite';
import { db } from '../config/database.ts';
import { addMinutes } from '../utils/dateUtils.ts';
import type { Member, SkillCategory, DifficultyLevel, SkillOffer, TimeSlot, Wallet } from '../types.ts';

let seedPromise: Promise<void> | null = null;

interface SeedOfferTemplate {
  id: string;
  title: string;
  description: string;
  mentorId: string;
  category: SkillCategory;
  difficulty: DifficultyLevel;
  durationMinutes: 30 | 60;
  creditCost: number;
  slotOffsetsMinutes: number[];
}

const SEED_MEMBERS: Omit<Member, 'createdAt'>[] = [
  {
    id: 'mem_aarav',
    name: 'Aarav Sharma',
    major: 'Computer Science',
    year: 'Senior',
    avatarUrl: 'monogram:indigo',
    bio: 'Systems teaching assistant focused on TypeScript, algorithms, and clean full-stack architecture.',
    initialCredits: 10,
  },
  {
    id: 'mem_maya',
    name: 'Maya Lin',
    major: 'Interaction Design',
    year: 'Junior',
    avatarUrl: 'monogram:violet',
    bio: 'Product designer mentoring peer students in Figma component systems, typography, and usability testing.',
    initialCredits: 10,
  },
  {
    id: 'mem_liam',
    name: "Liam O'Connor",
    major: 'Music & Media Production',
    year: 'Senior',
    avatarUrl: 'monogram:emerald',
    bio: 'Studio guitarist and documentary video editor helping classmates master acoustic rhythm and DaVinci Resolve.',
    initialCredits: 10,
  },
  {
    id: 'mem_sofia',
    name: 'Sofia Martinez',
    major: 'Applied Linguistics',
    year: 'Junior',
    avatarUrl: 'monogram:blue',
    bio: 'Bilingual peer tutor offering conversational Spanish workshops and technical writing clinics.',
    initialCredits: 10,
  },
  {
    id: 'mem_noah',
    name: 'Noah Bennett',
    major: 'Electrical Engineering',
    year: 'Sophomore',
    avatarUrl: 'monogram:slate',
    bio: 'Robotics club lead tutoring Python data science, linear algebra, and React state patterns.',
    initialCredits: 10,
  },
];

const SEED_OFFERS: SeedOfferTemplate[] = [
  {
    id: 'off_python_dsa',
    title: 'Python Data Structures & Interview Drills',
    description: 'Walk through trees, graphs, and dynamic programming patterns with live whiteboard problem solving and complexity breakdowns.',
    mentorId: 'mem_aarav',
    category: 'Programming',
    difficulty: 'Intermediate',
    durationMinutes: 60,
    creditCost: 3,
    slotOffsetsMinutes: [50, 320, 1440, 2880, 5760],
  },
  {
    id: 'off_react_hooks',
    title: 'Modern React & TypeScript State Architecture',
    description: 'Build predictable client interfaces with custom hooks, strict TypeScript generics, and clean async error boundaries.',
    mentorId: 'mem_aarav',
    category: 'Web Development',
    difficulty: 'Intermediate',
    durationMinutes: 60,
    creditCost: 4,
    slotOffsetsMinutes: [90, 420, 1800, 4320],
  },
  {
    id: 'off_sql_queries',
    title: 'Relational Database Modeling & Query Tuning',
    description: 'Master schema normalization, foreign-key constraints, transaction isolation, and indexing strategies for web backends.',
    mentorId: 'mem_aarav',
    category: 'Programming',
    difficulty: 'Advanced',
    durationMinutes: 60,
    creditCost: 5,
    slotOffsetsMinutes: [360, 1920, 3600, 7200],
  },
  {
    id: 'off_figma_systems',
    title: 'Figma Auto-Layout & Design Token Systems',
    description: 'Structure scalable UI component libraries, responsive frames, and accessible color scales from scratch.',
    mentorId: 'mem_maya',
    category: 'Design',
    difficulty: 'Intermediate',
    durationMinutes: 60,
    creditCost: 3,
    slotOffsetsMinutes: [55, 310, 1560, 3120, 6480],
  },
  {
    id: 'off_ux_critique',
    title: 'Portfolio Case Study & UX Critique',
    description: 'Get structured 1-on-1 feedback on your project storytelling, information hierarchy, and interactive prototype flows.',
    mentorId: 'mem_maya',
    category: 'Design',
    difficulty: 'Beginner',
    durationMinutes: 30,
    creditCost: 2,
    slotOffsetsMinutes: [70, 480, 2160, 5040],
  },
  {
    id: 'off_tailwind_layout',
    title: 'Responsive CSS Grid & Tailwind Precision',
    description: 'Translate editorial wireframes into crisp, zero-overflow layouts across mobile, tablet, and desktop breakpoints.',
    mentorId: 'mem_maya',
    category: 'Web Development',
    difficulty: 'Beginner',
    durationMinutes: 30,
    creditCost: 2,
    slotOffsetsMinutes: [180, 1380, 2760, 5400],
  },
  {
    id: 'off_davinci_color',
    title: 'DaVinci Resolve Editing & Color Grading',
    description: 'Learn timeline pacing, J/L audio cuts, node-based color correction, and export presets for student short films.',
    mentorId: 'mem_liam',
    category: 'Video Editing',
    difficulty: 'Intermediate',
    durationMinutes: 60,
    creditCost: 4,
    slotOffsetsMinutes: [65, 390, 1680, 4080],
  },
  {
    id: 'off_acoustic_guitar',
    title: 'Acoustic Guitar Fingerpicking Fundamentals',
    description: 'Build clean right-hand thumb independence, barre chord transitions, and chord-melody phrasing in a relaxed session.',
    mentorId: 'mem_liam',
    category: 'Music',
    difficulty: 'Beginner',
    durationMinutes: 30,
    creditCost: 1,
    slotOffsetsMinutes: [45, 300, 1320, 2640, 6000],
  },
  {
    id: 'off_music_mixing',
    title: 'Vocal & Acoustic Track Mixing in Logic Pro',
    description: 'Dial in EQ carving, gentle compression, reverb sends, and loudness targets for clean bedroom demos.',
    mentorId: 'mem_liam',
    category: 'Music',
    difficulty: 'Advanced',
    durationMinutes: 60,
    creditCost: 5,
    slotOffsetsMinutes: [450, 2280, 4680, 7920],
  },
  {
    id: 'off_spanish_conv',
    title: 'Conversational Spanish Fluency Lab',
    description: 'Practice natural everyday dialogue, pronunciation rhythm, and idiomatic expressions tailored to your current level.',
    mentorId: 'mem_sofia',
    category: 'Languages',
    difficulty: 'Beginner',
    durationMinutes: 30,
    creditCost: 2,
    slotOffsetsMinutes: [60, 340, 1500, 3000, 5880],
  },
  {
    id: 'off_academic_writing',
    title: 'Research Paper Structure & Argument Clarity',
    description: 'Strengthen thesis framing, literature synthesis, and concise academic prose before your next seminar deadline.',
    mentorId: 'mem_sofia',
    category: 'Academics',
    difficulty: 'Intermediate',
    durationMinutes: 60,
    creditCost: 3,
    slotOffsetsMinutes: [120, 480, 2040, 4560],
  },
  {
    id: 'off_french_pronun',
    title: 'French Phonetics & Reading Comprehension',
    description: 'Decode nasal vowels, liaisons, and short contemporary essays with guided reading exercises.',
    mentorId: 'mem_sofia',
    category: 'Languages',
    difficulty: 'Intermediate',
    durationMinutes: 30,
    creditCost: 2,
    slotOffsetsMinutes: [300, 1740, 3480, 6960],
  },
  {
    id: 'off_linear_algebra',
    title: 'Linear Algebra: Eigenvalues & Vector Spaces',
    description: 'Intuitive geometric walkthroughs of matrix decompositions, orthogonality, and exam-style proof techniques.',
    mentorId: 'mem_noah',
    category: 'Academics',
    difficulty: 'Advanced',
    durationMinutes: 60,
    creditCost: 4,
    slotOffsetsMinutes: [80, 380, 1620, 3720],
  },
  {
    id: 'off_arduino_prototyping',
    title: 'Microcontroller Sensors & Breadboard Prototyping',
    description: 'Wire I2C sensors safely, debug serial telemetry, and write non-blocking C++ firmware loops for hardware projects.',
    mentorId: 'mem_noah',
    category: 'Programming',
    difficulty: 'Beginner',
    durationMinutes: 60,
    creditCost: 3,
    slotOffsetsMinutes: [55, 330, 1400, 3300, 6600],
  },
];

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) {
    return seedPromise;
  }

  seedPromise = (async () => {
    try {
      const sentinelRef = doc(db, 'system', 'seed_v1');
      const sentinelSnap = await getDoc(sentinelRef);
      if (sentinelSnap.exists()) {
        return;
      }

      const existingMembers = await getDocs(query(collection(db, 'members'), limit(1)));
      if (!existingMembers.empty) {
        return;
      }

      const now = new Date();
      const nowIso = now.toISOString();

      const batch1 = writeBatch(db);
      const memberMap = new Map<string, Member>();

      for (const m of SEED_MEMBERS) {
        const memberDoc: Member = { ...m, createdAt: nowIso };
        memberMap.set(m.id, memberDoc);
        batch1.set(doc(db, 'members', m.id), memberDoc);

        const walletDoc: Wallet = {
          memberId: m.id,
          balance: 10,
          totalEarned: 0,
          totalSpent: 0,
          updatedAt: nowIso,
        };
        batch1.set(doc(db, 'wallets', m.id), walletDoc);
      }

      await batch1.commit();

      const batch2 = writeBatch(db);

      for (const template of SEED_OFFERS) {
        const mentor = memberMap.get(template.mentorId)!;
        const offerDoc: SkillOffer = {
          id: template.id,
          title: template.title,
          description: template.description,
          mentorId: mentor.id,
          mentorName: mentor.name,
          mentorAvatarUrl: mentor.avatarUrl,
          category: template.category,
          difficulty: template.difficulty,
          durationMinutes: template.durationMinutes,
          creditCost: template.creditCost,
          averageRating: 0,
          ratingCount: 0,
          createdAt: nowIso,
        };
        batch2.set(doc(db, 'offers', offerDoc.id), offerDoc);

        template.slotOffsetsMinutes.forEach((offsetMin, idx) => {
          const startDate = addMinutes(now, offsetMin);
          startDate.setSeconds(0, 0);
          const endDate = addMinutes(startDate, template.durationMinutes);
          const slotId = `slot_${template.id}_${idx + 1}`;
          const slotDoc: TimeSlot = {
            id: slotId,
            offerId: template.id,
            mentorId: mentor.id,
            startTime: startDate.toISOString(),
            endTime: endDate.toISOString(),
            isBooked: false,
            bookingId: '',
          };
          batch2.set(doc(db, 'slots', slotId), slotDoc);
        });
      }

      batch2.set(sentinelRef, {
        seeded: true,
        seededAt: nowIso,
      });

      await batch2.commit();
    } catch (err) {
      seedPromise = null;
      throw err;
    }
  })();

  return seedPromise;
}
