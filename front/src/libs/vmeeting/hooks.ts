import { useCallback, useEffect, useMemo, useState } from "react";
import { useVmeeting } from "../../providers/Vmeeting";
import { VmeetingConference, VmeetingConferenceEventListener } from "./room";
import { VmeetingUser } from "./user";

const vmConf = new VmeetingConference();

export const useVmeetingSpace = () => {
  const app = useVmeeting();
  const [spaceName, setSpaceName] = useState<string>();
  const [roomName, setRoomName] = useState<string>();

  const [participants, setParticipants] = useState<Map<string, VmeetingUser>>(new Map());
  const [presenters, setPresenters] = useState<string[]>([]);
  const [rooms, setRooms] = useState<Map<string, string[]>>(new Map());

  const nowRoomParticipants = useMemo<Map<string, VmeetingUser>>(() => {
    const ps = new Map();
    if (roomName) {
      rooms.get(roomName)?.forEach((pId) => {
        const p = participants.get(pId);
        if (p) {
          ps.set(pId, p)
        }
      });
    }
    return ps;
  }, [rooms, roomName, participants]);

  const nowPresenters = useMemo<Map<string, VmeetingUser>>(() => {
    const ps = new Map();
    presenters.forEach((pId) => {
      const p = participants.get(pId);
      if (p) {
        ps.set(pId, p)
      }
    });
    return ps;
  }, [presenters, participants]);

  useEffect(() => {
    if (spaceName) {
      if (!app?.me) {
        setSpaceName(undefined);
        return;
      }

      const onParticipantsChanged: VmeetingConferenceEventListener['ON_PARTICIPANTS_CHANGED'] = (participants) => setParticipants(participants);
      const onPresentersChanged: VmeetingConferenceEventListener['ON_PRESENTERS_CHANGED'] = (presenters) => setPresenters(presenters);
      const onRoomsChanged: VmeetingConferenceEventListener['ON_ROOMS_CHANGED'] = (rooms) => setRooms(rooms);

      vmConf.subscribe('ON_PARTICIPANTS_CHANGED',onParticipantsChanged);
      vmConf.subscribe('ON_PRESENTERS_CHANGED', onPresentersChanged);
      vmConf.subscribe('ON_ROOMS_CHANGED', onRoomsChanged);
      vmConf.enter({ name: spaceName, me: app.me });
      app.conference = vmConf;
      return () => {
        vmConf.unsubscribe('ON_PARTICIPANTS_CHANGED',onParticipantsChanged);
        vmConf.unsubscribe('ON_PRESENTERS_CHANGED', onPresentersChanged);
        vmConf.unsubscribe('ON_ROOMS_CHANGED', onRoomsChanged);
        vmConf.exit();
        app.conference = undefined;
      };
    }
  }, [spaceName, app]);

  const enterSpace = useCallback(
    (name: string) => {
      if (!app?.me) return new Error('player is needed');
      if (spaceName) return new Error('already in space');
      if (name === '') return new Error('Name is needed');
      setSpaceName(name);
    },
    [spaceName, app],
  );

  const exitSpace = useCallback(() => {
    setSpaceName(undefined);
  }, []);

  return {
    participants,
    nowPresenters,
    nowRoomParticipants,
    enterSpace,
    exitSpace,
  };
};
