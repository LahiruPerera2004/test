import { ProjectsDirectory } from '../../../components/ProjectsDirectory';
import { getBatches, getProjects } from '../../../lib/content';

export const metadata = { title: 'Projects | Royal College Union', description: 'Batch-led projects across the Royal College community.' };
export const dynamic = 'force-dynamic';

export default async function ProjectsPage() {
  const [projects, batches] = await Promise.all([getProjects(), getBatches()]);
  return <ProjectsDirectory projects={projects} batches={batches} />;
}
