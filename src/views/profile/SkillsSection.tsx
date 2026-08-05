import { useProfile } from '../../context/ProfileContext';
import { Skills } from '../../types/profile';
import { SectionHeader, TagInput } from '../../components/ui';

type SkillField = keyof Omit<Skills, 'categories'>;

const SKILL_GROUPS: { key: SkillField; label: string; placeholder: string }[] = [
  { key: 'languages',  label: 'Programming Languages',   placeholder: 'Python, JavaScript, Go…' },
  { key: 'frameworks', label: 'Frameworks & Libraries',  placeholder: 'React, FastAPI, TensorFlow…' },
  { key: 'tools',      label: 'Developer Tools',         placeholder: 'Git, Docker, Kubernetes…' },
  { key: 'databases',  label: 'Databases',               placeholder: 'PostgreSQL, MongoDB, Redis…' },
  { key: 'cloud',      label: 'Cloud & DevOps',          placeholder: 'AWS, GCP, Azure…' },
  { key: 'soft',       label: 'Soft Skills',             placeholder: 'Leadership, Communication…' },
  { key: 'other',      label: 'Other / Miscellaneous',   placeholder: 'SEO, Agile, REST APIs…' },
];

export function SkillsSection() {
  const { profile, updateProfile } = useProfile();
  const skills = profile.skills;
  const update = (field: SkillField, tags: string[]) => updateProfile({ skills: { ...skills, [field]: tags } });
  const total = Object.values(skills).flat().filter(v => typeof v === 'string').length;

  return (
    <div>
      <SectionHeader
        title="Skills"
        description="Organize your technical and professional skills."
        action={<span className="text-xs font-bold text-primary bg-surface-highest border border-primary/30 px-3 py-1 rounded-sm">{total} skills</span>}
      />
      <div className="bg-surface-high rounded-bento border border-outline shadow-bento p-6 space-y-5">
        {SKILL_GROUPS.map(group => (
          <TagInput
            key={group.key}
            label={group.label}
            tags={skills[group.key]}
            onAdd={t => update(group.key, [...skills[group.key], t])}
            onRemove={t => update(group.key, skills[group.key].filter(x => x !== t))}
            placeholder={group.placeholder}
          />
        ))}
        <div className="p-4 bg-surface-highest rounded-bento border border-primary/30">
          <p className="text-xs text-primary font-semibold mb-0.5">Tip: Use comma or Enter to add multiple skills</p>
          <p className="text-xs text-primary/70">Be specific — "React.js" is better than "JavaScript frameworks".</p>
        </div>
      </div>
    </div>
  );
}
