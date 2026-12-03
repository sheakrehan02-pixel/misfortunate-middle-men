import { useCallback, useEffect, useState } from 'react';
import { isRoomId, type RoomId } from '../house/rooms';

function read(): RoomId | null {
  const id = window.location.hash.replace(/^#\/?/, '');
  return isRoomId(id) ? id : null;
}

/**
 * Which room the visitor is in, kept in the URL hash (#/study) so rooms are
 * linkable and the browser's Back button walks you out of the room.
 */
export function useHashRoom() {
  const [room, setRoom] = useState<RoomId | null>(read);

  useEffect(() => {
    const onChange = () => setRoom(read());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  const go = useCallback((id: RoomId | null) => {
    window.location.hash = id ? `/${id}` : '/';
  }, []);

  return [room, go] as const;
}
