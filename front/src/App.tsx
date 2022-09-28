import React, { useEffect, useState } from 'react';

import Media from './components/Vmeeting/Media';
import { VmeetingTrackLocalVideo } from './libs/vmeeting/track';
import { JitsiMediaDevices } from './libs/vmeeting/types';
import { VmeetingUser } from './libs/vmeeting/user';
import { useVmeeting } from './providers/Vmeeting';
import { useVmeetingSpace } from './libs/vmeeting/hooks';

import './App.css';

function App() {
  const app = useVmeeting();
  const [video, setVideo] = useState<VmeetingTrackLocalVideo>();
  const [devices, setDevices] = useState<JitsiMediaDevices[]>();

  const [displayName, setDisplayName] = useState('');
  const onChangeDisplayName = (e: any) => {
    setDisplayName(e.target.value);
  };
  const [roomName, setRoomName] = useState('');
  const onChangeRoomName = (e: any) => {
    setRoomName(e.target.value);
  };
  const [showLocal, setShowLocal] = useState(false);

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

  const { enterSpace, exitSpace, participants, localStats, remoteStats } = useVmeetingSpace();
  const onClickJoin = () => {
    if(!app?.me){
      alert('Vmeeting not set!');
      return;
    }
    if (roomName === '') {
      alert('Room Name cannot be empty!');
      return;
    }
    if(!video){
      alert('No Video!');
      return;
    }
    console.log(`Display Name is ${displayName}`);
    console.log(`Entering ${roomName}..`);
    app?.me.setMyName(displayName);
    enterSpace(roomName);
    setShowLocal(true);
  }
  const onClickLeave = () => {
    exitSpace();
    setShowLocal(false);
  }

  const renderMe = (localStats: any) => {
    const view: JSX.Element[] = [];
    const id = app?.conference?._conference? app.conference._conference.myUserId() : '-';

    let framerate: any = '-', resolution: any = '-', packetLoss: any = '-';
    if (id && localStats && localStats?.framerate && localStats.framerate[id])
      framerate = Object.values(localStats.framerate[id])[0];
    if (id && localStats && localStats.resolution && localStats.resolution[id])
      resolution = Object.values(localStats.resolution[id])[0];
    if (id && localStats && localStats.packetLoss)
      packetLoss = localStats.packetLoss.total;
    view.push(
      <div className="video_container">
        <Media videoTrack={video} isLocal={true} />
        <table>
          <tr>
            <td align="center" width="30%"> Name </td>
            <td align="center"> {app?.me.name} </td>
          </tr>
          <tr>
            <td align="center" width="30%"> id </td>
            <td align="center"> {id} </td>
          </tr>
          <tr>
            <td align="center" width="30%"> Resolution </td>
            <td align="center"> {resolution.width? `${resolution.width}×${resolution.height}` : '-'} </td>
          </tr>
          <tr>
            <td align="center" width="30%"> Framerate </td>
            <td align="center"> {framerate} </td>
          </tr>
          <tr>
            <td align="center" width="30%"> Packet Loss </td>
            <td align="center"> {packetLoss} </td>
          </tr>
        </table>
      </div>
    );
    return view;
  };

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
            <div style={{ display: 'flex', flexDirection: 'row' }}>
              <div className="info_title"> Display Name </div>
              <input className="room_name_input" type="text" onChange={onChangeDisplayName} />
            </div>
          </div>
        </div>
        <div className="room_info">
          <div className="info_title"> Room Name </div>
          <input className="room_name_input" type="text" onChange={onChangeRoomName} />
          <div className='button_join' onClick={onClickJoin}>
            Join
          </div>
          <div className='button_stop' onClick={onClickLeave}>
            Leave
          </div>
        </div>
        <div className="rooms">
        {showLocal?
          renderMe(localStats) : null
        }
        {renderParticipants(participants, localStats, remoteStats)}
        </div>
      </div>
    </div>
  );
}

export default App;

const renderParticipants = (participants: Map<string, VmeetingUser>, localStats: any, remoteStats: any) => {
  const view: JSX.Element[] = [];
  participants.forEach((participant, id) => {
    if (participant.isMe) return;
    let framerate: any = '-', resolution: any = '-', packetLoss: any = '-';
    if (localStats && localStats?.framerate && localStats.framerate[id])
      framerate = Object.values(localStats.framerate[id])[0];
    if (localStats && localStats.resolution && localStats.resolution[id]){
      resolution = Object.values(localStats.resolution[id])[0];
    }
    if (remoteStats && remoteStats.get(id) && remoteStats.get(id).packetLoss){
      packetLoss = remoteStats.get(id).packetLoss.total;
    }
    view.push(
      <div className="video_container">
        <Media key={id} audioTrack={participant.audio} videoTrack={participant.video} isLocal={false} />
        <table>
          <tr>
            <td align="center" width="30%"> Name </td>
            <td align="center"> {participant.name} </td>
          </tr>
          <tr>
            <td align="center" width="30%"> id </td>
            <td align="center"> {id} </td>
          </tr>
          <tr>
            <td align="center" width="30%"> Resolution </td>
            <td align="center"> {resolution.width? `${resolution.width}×${resolution.height}` : '-'} </td>
          </tr>
          <tr>
            <td align="center" width="30%"> Framerate </td>
            <td align="center"> {framerate} </td>
          </tr>
          <tr>
            <td align="center" width="30%"> Packet Loss </td>
            <td align="center"> {packetLoss} </td>
          </tr>
        </table>
      </div>
    );
  });
  return view;
};