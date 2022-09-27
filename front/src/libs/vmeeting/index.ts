import { vmeetingAPI } from './api';
import { VmeetingConference } from './room';
import { VmeetingTrackLocalAudio, VmeetingTrackLocalVideo } from './track';
import { JitsiTrack } from './types';
import { VmeetingMe } from './user';

export class Vmeeting {
  conference?: VmeetingConference;
  me: VmeetingMe;
  constructor({ me }: { me: VmeetingMe; }) {
    this.me = me;
  }

  async init() {
    return vmeetingAPI.init();
  }

  deconstructor() {
    vmeetingAPI.deconstructor();
  }

  // * return new audio track
  createAudio(deviceId?: string): Promise<VmeetingTrackLocalAudio> {
    return new Promise((resolve, reject) => {
      const onCreateLocalTrackSuccess = (tracks: JitsiTrack[]) => {
        const newAudio = new VmeetingTrackLocalAudio({ track: tracks[0] });
        resolve(newAudio);
      };
      vmeetingAPI._jitsi
        .createLocalTracks({ devices: ['audio'], micDeviceId: deviceId })
        .then(onCreateLocalTrackSuccess)
        .catch(() => {
          reject('Failed Create Local Track');
        });
    });
  }

  // * return new video track
  createVideo(deviceId?: string): Promise<VmeetingTrackLocalVideo> {
    return new Promise((resolve, reject) => {
      const onCreateLocalTrackSuccess = (tracks: JitsiTrack[]) => {
        const newVideo = new VmeetingTrackLocalVideo({ track: tracks[0], mode: 'camera' });
        resolve(newVideo);
      };
      vmeetingAPI._jitsi
        .createLocalTracks({ devices: ['video'], cameraDeviceId: deviceId })
        .then(onCreateLocalTrackSuccess)
        .catch(() => {
          reject('Failed Create Local Track');
        });
    });
  }
}
