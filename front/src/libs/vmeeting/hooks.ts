import { useCallback, useEffect, useMemo, useState } from "react";
import { useVmeeting } from "../../providers/Vmeeting";
import { VmeetingConference, VmeetingConferenceEventListener } from "./room";
import { VmeetingUser } from "./user";

const vmConf = new VmeetingConference();

export const useVmeetingSpace = () => {
  const app = useVmeeting();
  const [spaceName, setSpaceName] = useState<string>();

  const [participants, setParticipants] = useState<Map<string, VmeetingUser>>(new Map());
  const [localStats, setLocalStats] = useState<any>({});
  const [remoteStats, setRemoteStats] = useState<Map<string, any>>(new Map());

  useEffect(() => {
    if (spaceName) {
      if (!app?.me) {
        setSpaceName(undefined);
        return;
      }

      const onParticipantsChanged: VmeetingConferenceEventListener['ON_PARTICIPANTS_CHANGED'] = (participants) => setParticipants(participants);
      const onLocalStatsChanged: VmeetingConferenceEventListener['ON_LOCAL_STATS_CHANGED'] = (stats) => setLocalStats(stats);
      const onRemoteStatsChanged: VmeetingConferenceEventListener['ON_REMOTE_STATS_CHANGED'] = (stats) => setRemoteStats(stats);

      vmConf.subscribe('ON_PARTICIPANTS_CHANGED',onParticipantsChanged);
      vmConf.subscribe('ON_LOCAL_STATS_CHANGED', onLocalStatsChanged);
      vmConf.subscribe('ON_REMOTE_STATS_CHANGED', onRemoteStatsChanged);

      vmConf.enter({ name: spaceName, me: app.me });
      app.conference = vmConf;
      return () => {
        vmConf.unsubscribe('ON_PARTICIPANTS_CHANGED',onParticipantsChanged);
        vmConf.unsubscribe('ON_LOCAL_STATS_CHANGED', onLocalStatsChanged);
        vmConf.unsubscribe('ON_REMOTE_STATS_CHANGED', onRemoteStatsChanged);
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
    localStats,
    remoteStats,
    enterSpace,
    exitSpace,
  };
};
