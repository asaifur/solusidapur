'use client';
/**
 * MaterialGrades — stainless grade comparison (201 / 304 / 316).
 * Client Component: GSAP ScrollTrigger stagger animation on the card grid.
 */
import { useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { ScrollTrigger, track } from '../../lib/gsap';
import styles from './MaterialGrades.module.css';

type GradeAccent = 'action' | 'cat-cyan' | 'cat-purple';

interface Grade {
  grade: '201' | '304' | '316';
  accent: GradeAccent;
  featured?: boolean;
  cr: string;
  ni: string;
  mo?: string;
  finish: string;
  labelKey: string;
  useKey: string;
  noteKey: string;
}

const GRADES: Grade[] = [
  { grade: '201', accent: 'cat-cyan',   cr: '16–18%', ni: '3.5–5.5%',            finish: 'Brushed #4',              labelKey: 'label201', useKey: 'use201', noteKey: 'note201' },
  { grade: '304', accent: 'action',     cr: '18–20%', ni: '8–10.5%',              finish: 'Brushed #4 / Mirror',     labelKey: 'label304', useKey: 'use304', noteKey: 'note304', featured: true },
  { grade: '316', accent: 'cat-purple', cr: '16–18%', ni: '10–14%',  mo: '2–3%', finish: 'Brushed / Electropolish', labelKey: 'label316', useKey: 'use316', noteKey: 'note316' },
];

export interface Props {
  /** Optional override — parent can substitute translated grade labels/notes if needed. */
  className?: string;
}

export function MaterialGrades({ className }: Props) {
  const t = useTranslations('grades');
  const colsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const group = colsRef.current;
    if (!group) return;
    track(
      ScrollTrigger.create({
        trigger: group,
        start: 'top 80%',
        once: true,
        onEnter: () => group.classList.add(styles.isVisible),
      }),
    );
  }, []);

  return (
    <section
      className={[styles.grades, className].filter(Boolean).join(' ')}
      id="material"
      data-reveal
    >
      <div className="shell shell--wide">
        <header className={styles.gradesHead}>
          <span className="type-label type-label--soft">{t('eyebrow')}</span>
          <h2 className={styles.gradesTitle}>{t('title')}</h2>
          <p className={styles.gradesLead}>{t('lead')}</p>
        </header>

        <div className={styles.gradesCols} ref={colsRef} data-animate="stagger">
          {GRADES.map((g) => (
            <article
              key={g.grade}
              className={[styles.grade, g.featured ? styles.isFeatured : ''].filter(Boolean).join(' ')}
              data-animate="stagger-item"
            >
              <div className={styles.gradeHero}>
                <span className={`${styles.gradeBig} ${styles[`gradeBig--${g.accent}`]}`}>
                  {g.grade}
                </span>
                {g.featured && (
                  <span className={styles.gradeBadge}>{t('recommended')}</span>
                )}
              </div>
              <p className={styles.gradeLabel}>{t(g.labelKey as 'label201')}</p>
              <dl className={styles.gradeRows}>
                <div className={styles.gradeRow}>
                  <dt>{t('rowCr')}</dt><dd>{g.cr}</dd>
                </div>
                <div className={styles.gradeRow}>
                  <dt>{t('rowNi')}</dt><dd>{g.ni}</dd>
                </div>
                {g.mo && (
                  <div className={styles.gradeRow}>
                    <dt>{t('rowMo')}</dt><dd>{g.mo}</dd>
                  </div>
                )}
                <div className={styles.gradeRow}>
                  <dt>{t('rowFinish')}</dt><dd>{g.finish}</dd>
                </div>
                <div className={styles.gradeRow}>
                  <dt>{t('rowUse')}</dt><dd>{t(g.useKey as 'use201')}</dd>
                </div>
              </dl>
              <p className={styles.gradeNote}>{t(g.noteKey as 'note201')}</p>
            </article>
          ))}
        </div>

        <p className={styles.gradesFoot}>{t('foot')}</p>
      </div>
    </section>
  );
}
