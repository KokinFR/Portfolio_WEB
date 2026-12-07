import { portfolioCopy } from '@/lib/portfolio-copy';
import { currentStudies, getUpcomingEvents, interests, plannedStudies, upcomingEvents } from '@/lib/portfolio-journey';
import type { Locale } from '@/lib/seasons';

export function Biography({ locale }: { locale: Locale }) {
  const { paragraphs, goal } = portfolioCopy[locale].biography;

  return <div className="biography">
    {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    <div className="biography-goal">
      <h3>{goal.title}</h3>
      <p>{goal.description}</p>
    </div>
  </div>;
}

export function BeyondCode({ locale }: { locale: Locale }) {
  return <div className="interest-grid">
    {interests.map(({ id, content, activities }) => {
      const { title, subtitle, description } = content[locale];

      return <article className="interest-card" key={id}>
        <header className="interest-heading">
          <h3>{title}</h3>
          <p className="interest-subtitle">{subtitle}</p>
        </header>
        <p>{description}</p>
        <ul className="interest-activities" role="list">
          {activities.map(({ icon, label }) => {
            const name = typeof label === 'string' ? label : label[locale];

            return <li key={icon}>
              <span className="interest-icon-frame" role="img" aria-label={name}>
                <span className="interest-icon" style={{ maskImage: `url(/interests/${icon}.svg)` }} />
              </span>
            </li>;
          })}
        </ul>
      </article>;
    })}
  </div>;
}

export function StudiesAndEvents({ locale, day }: { locale: Locale; day: string }) {
  const en = locale === 'en';
  const agenda = getUpcomingEvents(upcomingEvents, day);
  const formatDate = new Intl.DateTimeFormat(en ? 'en-US' : 'pt-BR', { dateStyle: 'long', timeZone: 'UTC' });
  const groups = [
    { id: 'current-studies', title: en ? 'What I’m studying now' : 'O que estou estudando agora', data: currentStudies },
    { id: 'planned-studies', title: en ? 'What I plan to study' : 'Próximos estudos', data: plannedStudies },
  ];

  return <div className="study-grid">
    {groups.map(({ id, title, data }) => <section className="study-card" aria-labelledby={id} key={id}>
      <h3 id={id}>{title}</h3>
      <ul>{data.map(({ id: studyId, content }) => {
        const { title: study, goal, practice } = content[locale];
        return <li key={studyId}>
          <h4>{study}</h4><p>{goal}</p>
          {practice && <p><strong>{en ? 'In practice' : 'Na prática'}</strong> · {practice}</p>}
        </li>;
      })}</ul>
    </section>)}
    <section className="study-card" aria-labelledby="upcoming-events">
      <h3 id="upcoming-events">{en ? 'Upcoming events' : 'Próximos eventos'}</h3>
      {agenda.length ? <ul>{agenda.map(({ id, date, content, officialUrl }) => <li key={id}>
        <h4>{content[locale].name}</h4>
        <p><time dateTime={date}>{formatDate.format(new Date(`${date}T12:00:00Z`))}</time> · {content[locale].location}</p>
        {officialUrl && <a className="button soft" href={officialUrl}>{en ? 'Official event page' : 'Página oficial do evento'}</a>}
      </li>)}</ul> : <p>{en ? 'No events confirmed at the moment.' : 'Nenhum evento confirmado no momento.'}</p>}
    </section>
  </div>;
}
