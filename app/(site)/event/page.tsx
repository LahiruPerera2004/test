import { EventsScreen } from '../../../components/EventsScreen';
import { getEvents } from '../../../lib/content';

export const metadata = {
  title: 'Events | Royal College Union',
  description: 'Upcoming and past Royal College Union events.',
};

export const dynamic = 'force-dynamic';

export default async function EventPage() {
  return <EventsScreen events={await getEvents()} />;
}
