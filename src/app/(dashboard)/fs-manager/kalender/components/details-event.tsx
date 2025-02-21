import { CalendarEvent } from '@/types';
import { PiMapPin, PiUserDuotone, PiXBold } from 'react-icons/pi';
import { ActionIcon, Button, Text, Title } from 'rizzui';
import { MdOutlineCalendarMonth } from 'react-icons/md';
import cn from '@/utils/class-names';
import useEventCalendar from '@/hooks/use-event-calendar';
import EventForm from '@/app/shared/event-calendar/event-form';
import { format } from 'date-fns';
import de from 'date-fns/locale/de';
import { IoCarSportOutline } from 'react-icons/io5';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';
import { AiOutlineUser } from 'react-icons/ai';
import { useAlertDialog } from '@/hooks/use-alert-dialog';

function DetailsEvents({
  event,
  ...props
}: {
  event: CalendarEvent;
  closeModal: () => void;
}) {
  const { deleteEvent } = useEventCalendar();
  const { openModal } = useCustomModal();
  const { showDialog } = useAlertDialog();

  function handleEditModal() {
    props.closeModal(),
      openModal({
        view: <EventForm event={event} />,
        size: '2xl',
      });
  }

  function handleDelete(eventID: string) {
    showDialog({
      title: 'Bist du dir sicher?',
      description: `Diese Aktion kann nicht rückgängig gemacht werden. Bist du sicher, dass du diesen Termin löschen möchtest?`,
      action: {
        text: 'Löschen',
        onClick: async () => {
          deleteEvent(eventID);
        },
        variant: 'destructive',
      },
      cancel: {
        text: 'Abbrechen',
      },
    });
    props.closeModal();
  }

  return (
    <div className="m-auto h-full w-full ">
      <div className="mb-6 flex items-center justify-between">
        <Title as="h3" className="text-xl xl:text-2xl">
          Termin Details
        </Title>
        <ActionIcon
          size="sm"
          variant="text"
          onClick={() => props.closeModal()}
          className="p-0 text-gray-500 hover:!text-gray-900"
        >
          <PiXBold className="h-[18px] w-[18px]" />
        </ActionIcon>
      </div>

      <div>
        <Title as="h4" className="text-lg font-medium xl:text-xl xl:leading-7">
          {event.title}
        </Title>
        {event.description && (
          <Text className="mt-3 xl:leading-6">{event.description}</Text>
        )}

        <ul className="mt-7 flex flex-col gap-[18px] text-gray-600">
          <li className="flex gap-2">
            <MdOutlineCalendarMonth className="h-5 w-5" />
            <span>Termin Start:</span>
            <span className="font-medium text-gray-1000">
              {format(event.start, "d. MMMM yyyy 'um' HH:mm 'Uhr'", {
                locale: de,
              })}
            </span>
          </li>
          <li className="flex gap-2">
            <MdOutlineCalendarMonth className="h-5 w-5" />
            <span>Termin Ende:</span>
            <span className="font-medium text-gray-1000">
              {format(event.end, "d. MMMM yyyy 'um' HH:mm 'Uhr'", {
                locale: de,
              })}
            </span>
          </li>
          {event.location && (
            <li className="flex gap-2">
              <PiMapPin className="h-5 w-5" />
              <span>Adresse:</span>
              <span className="font-medium text-gray-1000">
                {event.location}
              </span>
            </li>
          )}
          {event.vehicles && (
            <li className="flex gap-2">
              <IoCarSportOutline className="h-5 w-5" />
              <span>Fahrzeug:</span>
              <span className="font-medium text-gray-1000">
                {event.vehicles.join(', ')}
              </span>
            </li>
          )}
          {event.student && (
            <li className="flex gap-2">
              <AiOutlineUser className="h-5 w-5" />
              <span>Fahrschüler:</span>
              <span className="font-medium text-gray-1000">
                {event.student}
              </span>
            </li>
          )}
          {event.instructor && (
            <li className="flex gap-2">
              <PiUserDuotone className="h-5 w-5" />
              <span>Fahrlehrer:</span>
              <span className="font-medium text-gray-1000">
                {event.instructor}
              </span>
            </li>
          )}
        </ul>
        <div className={cn('mt-5 grid grid-cols-2 gap-4 pt-5 ')}>
          <Button
            variant="outline"
            onClick={() => handleDelete(event.id as string)}
            className="border-danger text-danger hover:!border-danger hover:!bg-danger hover:!text-white"
          >
            Löschen
          </Button>
          <Button
            className="bg-primary text-white hover:bg-primary-dark "
            onClick={handleEditModal}
          >
            Bearbeiten
          </Button>
        </div>
      </div>
    </div>
  );
}

export default DetailsEvents;
