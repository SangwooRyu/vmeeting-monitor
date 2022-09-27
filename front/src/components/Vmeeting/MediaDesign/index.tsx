/*
 * This Componenet make a Vmeeting Media View.
 * You must wrap this component with ConnectionProvider.
 */

import {
  CSSProperties,
  forwardRef,
  MouseEventHandler,
  useImperativeHandle,
  useRef,
} from "react";
import { defaultUserImage } from "../../../libs/constants";
import "./media.css";

interface Props {
  isVideoMuted: boolean;
  isAudioMuted: boolean;
  defaultImageSrc?: string;
  style?: CSSProperties;
  isLocal: boolean;
  onClick?: MouseEventHandler<HTMLDivElement>;
  useIcon?: boolean;
}

export interface Refs {
  audio: HTMLAudioElement | null;
  video: HTMLVideoElement | null;
}

const MediaDesign = forwardRef<Refs, Props>(
  (
    {
      isVideoMuted,
      isAudioMuted,
      defaultImageSrc = defaultUserImage,
      style,
      isLocal = false,
      onClick,
      useIcon = true,
    },
    ref
  ): JSX.Element => {
    const audioRef = useRef<HTMLAudioElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);

    useImperativeHandle(ref, () => ({
      audio: audioRef.current,
      video: videoRef.current,
    }));

    return (
      <div className="vmeeting_media__wrapper" style={style} onClick={onClick}>
        <audio ref={audioRef} autoPlay hidden={isAudioMuted} muted={isLocal} />
        <video
          className="vmeeting_media__image"
          ref={videoRef}
          autoPlay
          hidden={isVideoMuted}
        />
        <img
          src={defaultImageSrc}
          className="vmeeting_media__image"
          alt="default image"
          hidden={!isVideoMuted}
        />
      </div>
    );
  }
);

export default MediaDesign;
