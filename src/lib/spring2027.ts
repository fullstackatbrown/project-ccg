import projects from '../data/spring2027.json';

// Keep the next semester isolated from published Contentful content until approved.
export const spring2027Preview = (import.meta.env.SPRING_2027_PREVIEW === 'true' || process.env.SPRING_2027_PREVIEW === 'true');
export const spring2027Projects = projects;

export function previewMembers(entries: any[]) {
 if (!spring2027Preview) return entries;
 const leaders = new Set(projects.flatMap(project => project.leaders));
 const existingLeadership = entries.filter(entry => !/^Consultant$/i.test(entry.fields.position || ''));
 let nextOrder = Math.max(...existingLeadership.map(entry => Number(entry.fields.displayOrder) || 0)) + 1;
 // New leaders follow the project order in the supplied roster.
 const promotedOrder = new Map([...leaders].filter(name => entries.some(entry => entry.fields.memberName === name && /^Consultant$/i.test(entry.fields.position))).map(name => [name, nextOrder++]));
 return entries.map(entry => {
  const fields = {...entry.fields};
  const name = fields.memberName;
  fields.position = String(fields.position || '').replace(/\bHead Of\b/gi, 'Head of');
  if (name === 'Rebecca Elitzur') {
   fields.position = fields.position.replace('Case Conference Lead', 'Head of Case Competition');
   fields.bibliography = fields.bibliography?.replace('Case Conference Lead', 'Head of Case Competition');
  }
  if (name === 'Tae-Jin Shah') fields.position = 'Senior Advisor';
  if (leaders.has(name) && !/Project Leader/i.test(fields.position)) {
   fields.position = fields.position === 'Consultant' ? 'Project Leader' : `${fields.position}, Project Leader`;
  }
  if (promotedOrder.has(name)) fields.displayOrder = promotedOrder.get(name);
  return {...entry, fields};
 });
}

export function previewAssignments(assignments: any[], members: any[]) {
 if (!spring2027Preview) return assignments;
 const added = projects.flatMap(project => project.leaders.map((name, order) => {
  const member = members.find(entry => entry.fields.memberName === name);
  if (!member) throw new Error(`Spring 2027 leader is missing from the members page: ${name}`);
  return {id: `${project.id}-${member.sys.id}`, memberId: member.sys.id, projectId: project.id,
   companyName: project.companyName, semester: project.semester, name, role: 'Project Leader', order,
   colorFamily: project.pillColorFamily};
 }));
 return [...added, ...assignments];
}

export function previewPortfolio(portfolio: any, assignments: any[]) {
 if (!spring2027Preview) return portfolio;
 const added = projects.map(project => ({...project, leadership: assignments.filter(assignment => assignment.projectId === project.id)}));
 return {...portfolio, projects: [...added, ...portfolio.projects]};
}
