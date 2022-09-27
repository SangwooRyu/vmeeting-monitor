import React, { useEffect, useState } from 'react';

import Media from './components/Vmeeting/Media';
import { VmeetingTrackLocalVideo } from './libs/vmeeting/track';
import { JitsiMediaDevices } from './libs/vmeeting/types';
import { useVmeeting } from './providers/Vmeeting';

import './App.css';

function App() {
  const app = useVmeeting();
  const [video, setVideo] = useState<VmeetingTrackLocalVideo>();
  const [devices, setDevices] = useState<JitsiMediaDevices[]>();

  const [roomName, setRoomName] = useState('');
  const onChangeRoomName = (e: any) => {
    setRoomName(e.target.value);
  };

  useEffect(() => {
    if (app?.me) {
      const onVideoChange = (
        _: VmeetingTrackLocalVideo,
        video: VmeetingTrackLocalVideo
      ) => setVideo(video);
      const init = async () => {
        setDevices(await app.me.getMediaDevices());
        app.me.subscribe("ON_VIDEO_CHANGED", onVideoChange);
        if (!app.me.video) {
          const newVideo = await app.createVideo();
          if (newVideo) {
            app.me.setVideo(newVideo);
          }
        }
      };
      init();
      return () => {
        app.me.unsubscribe("ON_VIDEO_CHANGED", onVideoChange);

      };
    }
  }, [app]);

  useEffect(() => {
    document.getElementById('root')?.setAttribute('style', 'overflow-y: auto');
  }, []);

  return (
    <div className="App" style={{ width: '100%', height: '100%', display: 'flex' }}>
      <div className='ui'>
        <div className='title'> Vmeeting Monitor </div>
        <div className="setting">
          <Media videoTrack={video} isLocal={true} />
          <div className="device_setting">
            <div style={{ display: 'flex', flexDirection: 'row' }}>
              <div className="info_title"> Camera </div>
              <select
                onChange={async (e) => {
                if (devices && app) {
                  // app.me.changeVideoInputDevice(e.currentTarget.value);
                  const newVideo = await app.createVideo(e.currentTarget.value);
                  await app.me.setVideo(newVideo);
                }
              }}
            >
              {devices
                ?.filter((e) => e.kind === 'videoinput')
                .map((e) => (
                  <option key={e.deviceId} value={e.deviceId}>
                    {e.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="button_default"
              onClick={() => {
                if (video?.isMuted()) {
                  video.unmute();
                } else {
                  video?.mute();
                }
              }}>
              Camera On/Off
            </div>
          </div>
        </div>
        <div className="room_info">
          <div className="info_title"> Room Name </div>
          <input className="room_name_input" type="text" onChange={onChangeRoomName} />
          <div className='button_join'>
            Join
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
